import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import usePageTitle from "../hooks/usePageTitle";
import { fetchSavedItems, unsaveContentItem } from "../lib/content";

const formatDateTime = (value) => {
  if (!value) return "Just now";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Just now";

  return date.toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const StatCard = ({ label, value }) => (
  <div className="rounded-2xl border border-slate-200/70 bg-white/80 p-4 dark:border-slate-700 dark:bg-slate-900/70">
    <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
      {label}
    </p>
    <p className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">
      {value}
    </p>
  </div>
);

const Saved = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  usePageTitle("Saved");

  const [items, setItems] = useState([]);
  const [loadingItems, setLoadingItems] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    const loadSaved = async () => {
      if (authLoading) return;

      if (!user?.id) {
        setItems([]);
        setLoadingItems(false);
        return;
      }

      setLoadingItems(true);

      try {
        const data = await fetchSavedItems(user.id, user);
        if (active) {
          setItems(data);
        }
      } catch (error) {
        console.error("Saved page load failed:", error);
        if (active) {
          setMessage("Saved items load nahi ho paaye.");
        }
      } finally {
        if (active) {
          setLoadingItems(false);
        }
      }
    };

    void loadSaved();

    return () => {
      active = false;
    };
  }, [authLoading, user?.id]);

  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      setMessage("");
    }, 1800);

    return () => clearTimeout(timer);
  }, [message]);

  const handleOpen = (item) => {
    navigate(`/reader/${item.id}`, {
      state: {
        publishedItem: item,
        source: "saved-items",
      },
    });
  };

  const handleRemove = async (contentId) => {
    if (!user?.id) return;

    try {
      await unsaveContentItem(user.id, contentId);
      setItems((prev) => prev.filter((item) => item.id !== contentId));
      setMessage("Removed from saved.");
    } catch (error) {
      console.error("Unsave failed:", error);
      setMessage("Remove action failed.");
    }
  };

  const stats = useMemo(() => {
    const writeCount = items.filter((item) => item.mode === "write").length;
    const uploadCount = items.filter((item) => item.mode === "upload").length;

    return {
      total: items.length,
      writeCount,
      uploadCount,
    };
  }, [items]);

  if (loadingItems) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-[28px] border border-slate-200/70 bg-white/85 p-8 text-center shadow-[0_15px_40px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_15px_60px_rgba(0,0,0,0.35)]">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600 dark:border-white/10 dark:border-t-indigo-400" />
          <p className="mt-5 text-sm font-medium text-slate-700 dark:text-slate-200">
            Saved library load ho rahi hai...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="rounded-[32px] border border-slate-200/70 bg-white/85 p-6 shadow-[0_15px_40px_rgba(15,23,42,0.06)] backdrop-blur-2xl dark:border-slate-700 dark:bg-slate-950/90 dark:shadow-[0_15px_60px_rgba(0,0,0,0.45)]">
        <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
          Personal library
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          Saved content
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-400 sm:text-base">
          Yeh page ab real Supabase saved items se filled hai. Jo content tum
          reader me save karoge, woh yahan dikhega.
        </p>

        {message ? (
          <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
            {message}
          </div>
        ) : null}
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total saved" value={stats.total} />
        <StatCard label="Write items" value={stats.writeCount} />
        <StatCard label="Upload items" value={stats.uploadCount} />
      </section>

      {items.length > 0 ? (
        <section className="grid gap-4 lg:grid-cols-2">
          {items.map((item) => (
            <article
              key={item.id}
              className="rounded-[24px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-slate-700 dark:bg-slate-950/85 dark:shadow-[0_10px_45px_rgba(0,0,0,0.4)]"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white dark:bg-indigo-600">
                  {item.displayType}
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                  {item.mode === "write" ? "Write" : "Upload"}
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                  {item.language}
                </span>
              </div>

              <h2 className="mt-4 text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
                {item.title || "Untitled content"}
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                {item.snippet || item.subtitle || "No preview text available."}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                <span>{formatDateTime(item.createdAt)}</span>
                <span>•</span>
                <span>{item.author?.name || "Reader User"}</span>
                <span>•</span>
                <span>{item.visibility}</span>
                <span>•</span>
                <span>
                  {item.mode === "write"
                    ? `${item.stats?.wordCount || 0} words`
                    : `${item.stats?.fileCount || 0} file(s)`}
                </span>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleOpen(item)}
                  className="rounded-full bg-slate-900 px-4 py-2 text-xs font-medium text-white transition hover:opacity-90 dark:bg-white dark:text-slate-900"
                >
                  Open reader
                </button>

                <button
                  type="button"
                  onClick={() => handleRemove(item.id)}
                  className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-medium text-red-700 transition hover:bg-red-100 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
                >
                  Remove from saved
                </button>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <section className="rounded-[28px] border border-dashed border-slate-300 bg-slate-50/80 p-8 text-center dark:border-slate-700 dark:bg-slate-950/60">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            No saved content yet
          </h2>
          <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">
            Reader page par jaake content save karo, phir woh yahan aa jayega.
          </p>
          <button
            type="button"
            onClick={() => navigate("/explore")}
            className="mt-6 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-medium text-white shadow-[0_8px_25px_rgba(99,102,241,0.35)] transition hover:scale-[1.02]"
          >
            Explore content
          </button>
        </section>
      )}
    </div>
  );
};

export default Saved;