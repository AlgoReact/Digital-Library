import { Link } from "react-router-dom";

const LikeIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="M12 20s-7-4.35-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 5.65-7 10-7 10Z"
    />
  </svg>
);

const CommentIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v6A2.5 2.5 0 0 1 16.5 15H10l-4 4V6.5Z"
    />
  </svg>
);

const BookmarkIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="M7 4.5A1.5 1.5 0 0 1 8.5 3h7A1.5 1.5 0 0 1 17 4.5V20l-5-3-5 3V4.5Z"
    />
  </svg>
);

const ActionButton = ({ icon, text }) => {
  return (
    <button
      type="button"
      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-white/10 dark:bg-white/[0.02] dark:text-slate-300 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-300 sm:text-sm"
    >
      {icon}
      <span>{text}</span>
    </button>
  );
};

const ContentCard = ({ item }) => {
  const readerId = item?.readerId || item?.id || 1;

  const initials = item.author
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[28px] border border-slate-200/70 bg-white/80 p-5 shadow-[0_10px_35px_rgba(15,23,42,0.06)] backdrop-blur-xl transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_20px_50px_rgba(15,23,42,0.12)] dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)] dark:hover:shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
      <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-indigo-500/[0.03] opacity-0 transition-opacity duration-500 group-hover:opacity-100 dark:to-indigo-400/[0.04]" />

      <div className="relative flex items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white dark:bg-indigo-600">
            {item.category}
          </span>

          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-white/[0.06] dark:text-slate-300">
            {item.language}
          </span>
        </div>

        {item.trending && (
          <span className="rounded-full bg-gradient-to-r from-amber-100 to-orange-100 px-3 py-1 text-xs font-medium text-amber-700 dark:from-amber-500/10 dark:to-orange-500/10 dark:text-amber-300">
            Trending
          </span>
        )}
      </div>

      <div className="relative mt-4 flex-1">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>{item.readTime} min read</span>
          <span>•</span>
          <span>{item.saves} saves</span>
        </div>

        <Link to={`/reader/${readerId}`}>
          <h3 className="mt-2 text-lg font-semibold leading-7 text-slate-900 transition-colors duration-300 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400">
            {item.title}
          </h3>
        </Link>

        <p
          className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400"
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 4,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {item.preview}
        </p>

        <Link
          to={`/reader/${readerId}`}
          className="mt-4 inline-flex rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-medium text-white shadow-[0_8px_25px_rgba(99,102,241,0.35)] transition hover:scale-[1.02]"
        >
          Read now
        </Link>
      </div>

      <div className="relative mt-5 flex items-center gap-3 border-t border-slate-100 pt-4 dark:border-white/10">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(99,102,241,0.35)]">
          {initials}
        </div>

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-200">
            {item.author}
          </p>
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
            @{item.username}
          </p>
        </div>
      </div>

      <div className="relative mt-4 flex items-center gap-2">
        <ActionButton icon={<LikeIcon />} text={`Like • ${item.likes}`} />
        <ActionButton icon={<CommentIcon />} text={`Comment • ${item.comments}`} />
        <ActionButton icon={<BookmarkIcon />} text="Save" />
      </div>
    </article>
  );
};

export default ContentCard;