import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  getMyNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  subscribeToMyNotificationsRealtime,
} from "../lib/notifications";

const BellIcon = () => (
  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="M14.5 18.5h-5m9-1.5H5.5l1.6-1.8a2 2 0 0 0 .5-1.32V10a4.4 4.4 0 1 1 8.8 0v3.88c0 .49.18.96.5 1.32l1.6 1.8ZM14 18.5a2 2 0 1 1-4 0"
    />
  </svg>
);

const SparkIcon = () => (
  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"
    />
  </svg>
);

const CheckIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="m5 13 4 4L19 7"
    />
  </svg>
);

const LikeIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="m12 20-1.45-1.32C5.4 14.02 2 10.93 2 7.15 2 4.2 4.42 2 7.23 2c1.62 0 3.17.78 4.14 2.02A5.3 5.3 0 0 1 15.5 2C18.58 2 21 4.2 21 7.15c0 3.78-3.4 6.87-8.55 11.54L12 20Z"
    />
  </svg>
);

const FollowIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="M15 19a6 6 0 0 0-12 0m6-8a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm10 2v6m3-3h-6"
    />
  </svg>
);

function timeAgo(dateString) {
  if (!dateString) return "Recently";

  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;

  const minutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(diffMs / 3600000);
  const days = Math.floor(diffMs / 86400000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (hours < 24) return `${hours} hr ago`;
  if (days < 7) return `${days} day${days > 1 ? "s" : ""} ago`;

  return date.toLocaleDateString();
}

function getNotificationMessage(item) {
  const actorName =
    item?.actorProfile?.full_name ||
    item?.actorProfile?.name ||
    item?.actorProfile?.username ||
    "Someone";

  if (item.type === "like") {
    const title = item?.content?.title;
    if (title) {
      return `${actorName} liked "${title}"`;
    }
    return `${actorName} liked your content`;
  }

  if (item.type === "follow") {
    return `${actorName} followed you`;
  }

  return `${actorName} interacted with you`;
}

function getNotificationMeta(item) {
  if (item.type === "like") {
    return "New appreciation on your work";
  }

  if (item.type === "follow") {
    return "A new reader joined your creator circle";
  }

  return "New activity on your profile";
}

function getNotificationActionPath(item) {
  if (item.type === "like" && item?.content?.id) {
    return `/reader/${item.content.id}`;
  }

  if (item.type === "follow" && item?.actorProfile?.username) {
    return `/creator/${item.actorProfile.username}`;
  }

  return null;
}

function getAvatarLabel(item) {
  const actorName =
    item?.actorProfile?.full_name ||
    item?.actorProfile?.name ||
    item?.actorProfile?.username ||
    "U";

  return actorName.charAt(0).toUpperCase();
}

function NotificationSkeleton() {
  return (
    <div className="rounded-[28px] border border-slate-200/70 bg-white/80 p-5 shadow-[0_10px_35px_rgba(15,23,42,0.05)] dark:border-white/10 dark:bg-white/[0.03]">
      <div className="flex items-start gap-4">
        <div className="h-12 w-12 animate-pulse rounded-2xl bg-slate-200 dark:bg-white/10" />
        <div className="min-w-0 flex-1">
          <div className="h-4 w-2/3 animate-pulse rounded-full bg-slate-200 dark:bg-white/10" />
          <div className="mt-3 h-3 w-1/2 animate-pulse rounded-full bg-slate-200 dark:bg-white/10" />
          <div className="mt-4 h-9 w-28 animate-pulse rounded-full bg-slate-200 dark:bg-white/10" />
        </div>
      </div>
    </div>
  );
}

export default function Notifications() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);

  async function loadNotifications() {
    try {
      setLoading(true);
      const data = await getMyNotifications();
      setNotifications(data || []);
    } catch (error) {
      console.error("Failed to load notifications:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotifications();
  }, []);

  useEffect(() => {
    if (!user?.id) {
      return undefined;
    }

    const unsubscribe = subscribeToMyNotificationsRealtime({
      userId: user.id,
      onChange: async () => {
        try {
          const data = await getMyNotifications();
          setNotifications(data || []);
        } catch (error) {
          console.error("Realtime notifications page refresh failed:", error);
        }
      },
    });

    return unsubscribe;
  }, [user?.id]);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.is_read).length,
    [notifications]
  );

  const totalCount = notifications.length;

  async function handleMarkRead(notificationId, targetPath = null) {
    try {
      await markNotificationRead(notificationId);

      setNotifications((prev) =>
        prev.map((item) =>
          item.id === notificationId ? { ...item, is_read: true } : item
        )
      );

      if (targetPath) {
        navigate(targetPath);
      }
    } catch (error) {
      console.error("Failed to mark notification read:", error);

      if (targetPath) {
        navigate(targetPath);
      }
    }
  }

  async function handleMarkAllRead() {
    try {
      setMarkingAll(true);
      await markAllNotificationsRead();
      setNotifications((prev) =>
        prev.map((item) => ({ ...item, is_read: true }))
      );
    } catch (error) {
      console.error("Failed to mark all as read:", error);
    } finally {
      setMarkingAll(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-5xl">
        <section className="relative overflow-hidden rounded-[32px] border border-slate-200/70 bg-white/85 p-6 shadow-[0_16px_50px_rgba(15,23,42,0.08)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_16px_60px_rgba(0,0,0,0.28)] sm:p-8">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.16),transparent_30%),radial-gradient(circle_at_left,rgba(168,85,247,0.12),transparent_28%)] dark:bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.22),transparent_28%),radial-gradient(circle_at_left,rgba(168,85,247,0.14),transparent_24%)]" />

          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-200/70 bg-indigo-50/80 px-3 py-1 text-xs font-medium text-indigo-700 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300">
                <BellIcon />
                Activity Center
              </div>

              <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                Notifications
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                Stay in sync with follows and likes across your creator presence,
                with a clean premium activity view built for fast scanning.
              </p>
            </div>

            <button
              type="button"
              onClick={handleMarkAllRead}
              disabled={markingAll || unreadCount === 0}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-slate-50 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-45 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-white/[0.08]"
            >
              <CheckIcon />
              <span>{markingAll ? "Updating..." : "Mark all as read"}</span>
            </button>
          </div>
        </section>

        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-[28px] border border-slate-200/70 bg-white/80 p-5 shadow-[0_10px_35px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.03]">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Total
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-white/[0.06] dark:text-slate-200">
                {totalCount}
              </span>
            </div>
            <p className="mt-4 text-2xl font-semibold text-slate-900 dark:text-white">
              {totalCount}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              All activity collected in one place
            </p>
          </div>

          <div className="rounded-[28px] border border-slate-200/70 bg-white/80 p-5 shadow-[0_10px_35px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.03]">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Unread
              </span>
              <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
                New
              </span>
            </div>
            <p className="mt-4 text-2xl font-semibold text-slate-900 dark:text-white">
              {unreadCount}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Fresh updates waiting for you
            </p>
          </div>

          <div className="rounded-[28px] border border-slate-200/70 bg-white/80 p-5 shadow-[0_10px_35px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.03]">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Focus
              </span>
              <span className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700 dark:bg-violet-500/10 dark:text-violet-300">
                Premium
              </span>
            </div>
            <p className="mt-4 text-2xl font-semibold text-slate-900 dark:text-white">
              Clean
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              No clutter, only meaningful activity
            </p>
          </div>
        </section>

        <section className="mt-8">
          {loading ? (
            <div className="space-y-4">
              <NotificationSkeleton />
              <NotificationSkeleton />
              <NotificationSkeleton />
            </div>
          ) : notifications.length === 0 ? (
            <div className="overflow-hidden rounded-[32px] border border-slate-200/70 bg-white/85 p-8 text-center shadow-[0_16px_50px_rgba(15,23,42,0.08)] dark:border-white/10 dark:bg-white/[0.04]">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-[0_12px_32px_rgba(99,102,241,0.32)]">
                <SparkIcon />
              </div>

              <h2 className="mt-5 text-xl font-semibold text-slate-900 dark:text-white">
                No notifications yet
              </h2>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
                When someone follows you or appreciates your work, it will appear
                here in a clean premium activity stream.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {notifications.map((item) => {
                const targetPath = getNotificationActionPath(item);
                const isUnread = !item.is_read;
                const isLike = item.type === "like";

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleMarkRead(item.id, targetPath)}
                    className={`group relative w-full overflow-hidden rounded-[30px] border p-5 text-left shadow-[0_10px_35px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(15,23,42,0.08)] dark:shadow-[0_12px_30px_rgba(0,0,0,0.2)] ${
                      isUnread
                        ? "border-indigo-200/80 bg-gradient-to-br from-white to-indigo-50/60 dark:border-indigo-500/20 dark:from-white/[0.05] dark:to-indigo-500/[0.05]"
                        : "border-slate-200/70 bg-white/85 dark:border-white/10 dark:bg-white/[0.03]"
                    }`}
                  >
                    <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-indigo-500 via-violet-500 to-blue-500 opacity-90" />

                    <div className="flex items-start gap-4 pl-2">
                      <div className="relative shrink-0">
                        <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(99,102,241,0.28)]">
                          {item?.actorProfile?.avatar_url ? (
                            <img
                              src={item.actorProfile.avatar_url}
                              alt={getNotificationMessage(item)}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            getAvatarLabel(item)
                          )}
                        </div>

                        {isUnread ? (
                          <span className="absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-indigo-500 dark:border-slate-950" />
                        ) : null}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                          <div className="min-w-0">
                            <div className="mb-2 flex flex-wrap items-center gap-2">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                                  isLike
                                    ? "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"
                                    : "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300"
                                }`}
                              >
                                {isLike ? <LikeIcon /> : <FollowIcon />}
                                {isLike ? "Like" : "Follow"}
                              </span>

                              <span className="text-xs text-slate-400 dark:text-slate-500">
                                {timeAgo(item.created_at)}
                              </span>
                            </div>

                            <h3 className="text-base font-semibold leading-7 text-slate-900 dark:text-white">
                              {getNotificationMessage(item)}
                            </h3>

                            <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
                              {getNotificationMeta(item)}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            {isUnread ? (
                              <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300">
                                Unread
                              </span>
                            ) : (
                              <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400">
                                Read
                              </span>
                            )}

                            {targetPath ? (
                              <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 transition group-hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:group-hover:bg-white/[0.07]">
                                Open
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}