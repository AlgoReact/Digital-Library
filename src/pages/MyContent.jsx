import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import usePageTitle from "../hooks/usePageTitle";
import {
  deleteMyContentItem,
  duplicateContentItem,
  fetchMyContentLibrary,
} from "../lib/content";

const TABS = ["All", "Published", "Drafts"];
const SORT_OPTIONS = ["Latest", "Oldest", "A-Z", "Most liked"];

const formatDate = (value) => {
  if (!value) return "Recently";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently";

  return date.toLocaleDateString([], {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const isImageFile = (file) => {
  const name = String(file?.name || "").toLowerCase();
  const type = String(file?.type || "").toLowerCase();

  return (
    type.startsWith("image/") ||
    name.endsWith(".png") ||
    name.endsWith(".jpg") ||
    name.endsWith(".jpeg") ||
    name.endsWith(".webp") ||
    name.endsWith(".gif")
  );
};

const getDisplayImage = (item) => {
  const imageAsset = item.files?.find(isImageFile);
  return (
    item.coverImageUrl ||
    item.coverImage?.previewUrl ||
    imageAsset?.previewUrl ||
    ""
  );
};

const getStatusLabel = (status) => {
  if (status === "published") return "Published";
  if (status === "draft") return "Draft";
  return "Content";
};

const StatCard = ({ label, value, subtle = false }) => (
  <div
    className={`rounded-[24px] border p-4 ${
      subtle
        ? "border-slate-200/70 bg-white/80 dark:border-slate-700 dark:bg-slate-900/70"
        : "border-slate-200/70 bg-white/85 shadow-[0_10px_24px_rgba(15,23,42,0.04)] dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_12px_32px_rgba(0,0,0,0.26)]"
    }`}
  >
    <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
      {label}
    </p>
    <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
      {value}
    </p>
  </div>
);

const TabButton = ({ active, children, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`rounded-full px-4 py-2 text-sm font-medium transition ${
      active
        ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-[0_8px_20px_rgba(99,102,241,0.35)]"
        : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:bg-white/[0.08]"
    }`}
  >
    {children}
  </button>
);

const StudioCard = ({
  item,
  onOpen,
  onContinueEditing,
  onDuplicate,
  onDelete,
  duplicateBusy,
  deleteBusy,
}) => {
  const mediaUrl = getDisplayImage(item);
  const likesCount = item.social?.likesCount || 0;
  const statusLabel = getStatusLabel(item.status);
  const isDraft = item.status === "draft";

  return (
    <article className="group overflow-hidden rounded-[28px] border border-slate-200/70 bg-white/90 shadow-[0_12px_28px_rgba(15,23,42,0.05)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_38px_rgba(15,23,42,0.10)] dark:border-white/10 dark:bg-white/[0.04] dark:hover:shadow-[0_18px_44px_rgba(0,0,0,0.38)]">
      <div className="relative aspect-[1.02] overflow-hidden bg-slate-100 dark:bg-slate-900">
        {mediaUrl ? (
          <>
            <img
              src={mediaUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full scale-110 object-cover blur-3xl opacity-65"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-black/18 dark:from-white/[0.04] dark:to-black/35" />
            <div className="relative z-10 flex h-full w-full items-center justify-center p-4">
              <div className="flex h-full w-full items-center justify-center rounded-[22px] border border-white/25 bg-white/12 p-3 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.05]">
                <img
                  src={mediaUrl}
                  alt={item.title}
                  className="max-h-full max-w-full object-contain transition duration-500 group-hover:scale-[1.03]"
                />
              </div>
            </div>
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 via-white to-slate-200 dark:from-slate-900 dark:via-slate-950 dark:to-slate-800">
            <div className="flex h-16 w-14 items-center justify-center rounded-[18px] bg-white text-2xl font-bold text-slate-700 shadow-[0_12px_24px_rgba(15,23,42,0.10)] dark:bg-white/10 dark:text-white">
              {(item.title || "R").slice(0, 1).toUpperCase()}
            </div>
          </div>
        )}

        <div className="absolute left-3 top-3 z-20 flex flex-wrap gap-2">
          <span
            className={`rounded-full px-3 py-1 text-[11px] font-medium ${
              isDraft
                ? "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"
                : "bg-slate-900 text-white dark:bg-indigo-600"
            }`}
          >
            {statusLabel}
          </span>

          <span className="rounded-full border border-white/20 bg-black/25 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-xl">
            {item.displayType || "Content"}
          </span>
        </div>
      </div>

      <div className="space-y-3 p-4">
        <div>
          <h3 className="line-clamp-2 text-base font-semibold tracking-tight text-slate-900 dark:text-white">
            {item.title || "Untitled content"}
          </h3>
          <p className="mt-2 line-clamp-2 text-sm leading-7 text-slate-600 dark:text-slate-400">
            {item.subtitle || item.snippet || "No preview added yet."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700 dark:bg-white/10 dark:text-slate-300">
            {item.language || "English"}
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700 dark:bg-white/10 dark:text-slate-300">
            {likesCount} likes
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700 dark:bg-white/10 dark:text-slate-300">
            {formatDate(item.updatedAt || item.createdAt)}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          {isDraft ? (
            <button
              type="button"
              onClick={() => onContinueEditing(item)}
              className="rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-medium text-white shadow-[0_8px_20px_rgba(99,102,241,0.30)] transition hover:scale-[1.02]"
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpen(item)}
              className="rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-medium text-white shadow-[0_8px_20px_rgba(99,102,241,0.30)] transition hover:scale-[1.02]"
            >
              Open
            </button>
          )}

          <button
            type="button"
            onClick={() => onDuplicate(item)}
            disabled={duplicateBusy}
            className="rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-70 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]"
          >
            {duplicateBusy ? "Duplicating..." : "Duplicate"}
          </button>

          <button
            type="button"
            onClick={() => onDelete(item)}
            disabled={deleteBusy}
            className="rounded-full border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-70 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
          >
            {deleteBusy ? "Deleting..." : "Delete"}
          </button>

          <button
            type="button"
            onClick={() => onContinueEditing(item)}
            className="rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]"
          >
            Edit
          </button>
        </div>
      </div>
    </article>
  );
};

const MyContent = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  usePageTitle("Creator Studio");

  const [items, setItems] = useState([]);
  const [activeTab, setActiveTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("Latest");
  const [loadingItems, setLoadingItems] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [message, setMessage] = useState("");
  const [duplicateBusyId, setDuplicateBusyId] = useState("");
  const [deleteBusyId, setDeleteBusyId] = useState("");

  const loadLibrary = useCallback(async ({ silent = false } = {}) => {
    if (!user?.id) return;

    if (silent) {
      setRefreshing(true);
    } else {
      setLoadingItems(true);
    }

    try {
      const library = await fetchMyContentLibrary(user.id, user);
      setItems(library || []);
    } catch (error) {
      console.error("MyContent load failed:", error);
      setMessage("Creator Studio load nahi ho paaya.");
    } finally {
      setLoadingItems(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user?.id) return;
    void loadLibrary();
  }, [user?.id, loadLibrary]);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 2200);
    return () => clearTimeout(timer);
  }, [message]);

  const stats = useMemo(() => {
    const published = items.filter((item) => item.status === "published").length;
    const drafts = items.filter((item) => item.status === "draft").length;
    const totalLikes = items.reduce(
      (sum, item) => sum + (item.social?.likesCount || 0),
      0
    );

    return {
      total: items.length,
      published,
      drafts,
      totalLikes,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    const query = String(searchQuery || "").toLowerCase().trim();

    let nextItems = [...items];

    if (activeTab === "Published") {
      nextItems = nextItems.filter((item) => item.status === "published");
    } else if (activeTab === "Drafts") {
      nextItems = nextItems.filter((item) => item.status === "draft");
    }

    if (query) {
      nextItems = nextItems.filter((item) => {
        const haystack = [
          item.title,
          item.subtitle,
          item.snippet,
          item.displayType,
          item.language,
          ...(item.tags || []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return haystack.includes(query);
      });
    }

    if (sortBy === "Oldest") {
      nextItems.sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
    } else if (sortBy === "A-Z") {
      nextItems.sort((a, b) => String(a.title).localeCompare(String(b.title)));
    } else if (sortBy === "Most liked") {
      nextItems.sort(
        (a, b) => (b.social?.likesCount || 0) - (a.social?.likesCount || 0)
      );
    } else {
      nextItems.sort(
        (a, b) =>
          new Date(b.updatedAt || b.createdAt).getTime() -
          new Date(a.updatedAt || a.createdAt).getTime()
      );
    }

    return nextItems;
  }, [items, activeTab, searchQuery, sortBy]);

  const handleOpen = (item) => {
    navigate(`/reader/${item.id}`, {
      state: {
        publishedItem: item,
        source: "creator-studio",
      },
    });
  };

  const handleContinueEditing = (item) => {
    navigate(`/upload?edit=${item.id}`);
  };

  const handleDuplicate = async (item) => {
    if (!user?.id || duplicateBusyId) return;

    setDuplicateBusyId(item.id);

    try {
      const duplicated = await duplicateContentItem({
        contentId: item.id,
        authorId: user.id,
        currentUser: user,
      });

      if (duplicated) {
        setItems((prev) => [duplicated, ...prev]);
      }

      setMessage("Content duplicated.");
    } catch (error) {
      console.error("Duplicate failed:", error);
      setMessage("Duplicate failed.");
    } finally {
      setDuplicateBusyId("");
    }
  };

  const handleDelete = async (item) => {
    if (!item?.id || deleteBusyId) return;

    const confirmed = window.confirm(
      `Delete "${item.title || "this content"}"?`
    );

    if (!confirmed) return;

    setDeleteBusyId(item.id);

    try {
      await deleteMyContentItem(item.id);
      setItems((prev) => prev.filter((entry) => entry.id !== item.id));
      setMessage("Content deleted.");
    } catch (error) {
      console.error("Delete failed:", error);
      setMessage("Delete failed.");
    } finally {
      setDeleteBusyId("");
    }
  };

  if (loading || !user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-[28px] border border-slate-200/70 bg-white/85 p-8 text-center shadow-[0_15px_40px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_15px_60px_rgba(0,0,0,0.35)]">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600 dark:border-white/10 dark:border-t-indigo-400" />
          <p className="mt-5 text-sm font-medium text-slate-700 dark:text-slate-200">
            Creator Studio load ho raha hai...
          </p>
        </div>
      </div>
    );
  }

  if (loadingItems) {
    return (
      <div className="space-y-6">
        <section className="rounded-[32px] border border-slate-200/70 bg-white/88 p-6 shadow-[0_15px_40px_rgba(15,23,42,0.06)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
          <div className="h-5 w-28 animate-pulse rounded-full bg-slate-200 dark:bg-white/10" />
          <div className="mt-4 h-10 w-72 animate-pulse rounded-2xl bg-slate-200 dark:bg-white/10" />
          <div className="mt-3 h-4 w-full max-w-2xl animate-pulse rounded bg-slate-200 dark:bg-white/10" />
        </section>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-[24px] border border-slate-200/70 bg-slate-100 dark:border-slate-700 dark:bg-slate-900"
            />
          ))}
        </section>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="aspect-[0.95] animate-pulse rounded-[28px] border border-slate-200/70 bg-slate-100 dark:border-slate-700 dark:bg-slate-900"
            />
          ))}
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-[34px] border border-slate-200/70 bg-white/90 shadow-[0_16px_42px_rgba(15,23,42,0.06)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_18px_60px_rgba(0,0,0,0.38)]">
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-br from-slate-100 via-white to-slate-200 dark:from-slate-950 dark:via-[#09111a] dark:to-[#071019]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.55),transparent_34%),radial-gradient(circle_at_bottom,rgba(99,102,241,0.14),transparent_40%)] dark:bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_28%),radial-gradient(circle_at_bottom,rgba(99,102,241,0.18),transparent_40%)]" />

          <div className="relative z-10 p-6 lg:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400">
              Creator Studio
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Manage your work beautifully
            </h1>

            <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-400 sm:text-base">
              Drafts, published posts, quick actions, and performance snapshot — all in one clean control center.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate("/upload")}
                className="rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-medium text-white shadow-[0_10px_26px_rgba(99,102,241,0.35)] transition hover:scale-[1.02]"
              >
                Create new post
              </button>

              <button
                type="button"
                onClick={() => void loadLibrary({ silent: true })}
                className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]"
              >
                {refreshing ? "Refreshing..." : "Refresh studio"}
              </button>
            </div>

            {message ? (
              <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
                {message}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total works" value={stats.total} />
        <StatCard label="Published" value={stats.published} />
        <StatCard label="Drafts" value={stats.drafts} />
        <StatCard label="Total likes" value={stats.totalLikes} />
      </section>

      <section className="rounded-[30px] border border-slate-200/70 bg-white/88 p-5 shadow-[0_12px_32px_rgba(15,23,42,0.05)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_14px_44px_rgba(0,0,0,0.35)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {TABS.map((tab) => (
              <TabButton
                key={tab}
                active={activeTab === tab}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </TabButton>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your content..."
              className="w-full min-w-[220px] rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:focus:border-indigo-500 dark:focus:ring-indigo-500/10"
            />

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:focus:border-indigo-500 dark:focus:ring-indigo-500/10"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {filteredItems.length > 0 ? (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredItems.map((item) => (
            <StudioCard
              key={item.id}
              item={item}
              onOpen={handleOpen}
              onContinueEditing={handleContinueEditing}
              onDuplicate={handleDuplicate}
              onDelete={handleDelete}
              duplicateBusy={duplicateBusyId === item.id}
              deleteBusy={deleteBusyId === item.id}
            />
          ))}
        </section>
      ) : (
        <section className="rounded-[28px] border border-dashed border-slate-300 bg-slate-50/80 p-8 text-center dark:border-slate-700 dark:bg-slate-950/60">
          <p className="text-lg font-semibold text-slate-900 dark:text-white">
            No matching content found
          </p>
          <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">
            Try changing the tab, search, or sort. If you are starting fresh, create a new post from the studio.
          </p>
          <button
            type="button"
            onClick={() => navigate("/upload")}
            className="mt-6 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-medium text-white shadow-[0_8px_25px_rgba(99,102,241,0.35)] transition hover:scale-[1.02]"
          >
            Create new post
          </button>
        </section>
      )}
    </div>
  );
};

export default MyContent;
