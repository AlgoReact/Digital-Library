import { Link } from "react-router-dom";

const ExploreHighlightCard = ({ item }) => {
  const readerId = item?.readerId || item?.id || 1;

  return (
    <article className="group relative overflow-hidden rounded-[28px] border border-slate-200/70 bg-white/80 p-5 shadow-[0_10px_35px_rgba(15,23,42,0.06)] backdrop-blur-xl transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_20px_50px_rgba(15,23,42,0.12)] dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)] dark:hover:shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
      <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-indigo-500/[0.04] opacity-0 transition-opacity duration-500 group-hover:opacity-100 dark:to-indigo-400/[0.05]" />

      <div className="relative">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white dark:bg-indigo-600">
            {item.category}
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-white/[0.06] dark:text-slate-300">
            {item.language}
          </span>
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
            {item.mood}
          </span>
        </div>

        <Link to={`/reader/${readerId}`}>
          <h3 className="mt-4 text-xl font-semibold leading-8 text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400">
            {item.title}
          </h3>
        </Link>

        <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">
          {item.preview}
        </p>

        <div className="mt-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {item.author}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {item.readTime} min read • {item.saves} saves
            </p>
          </div>

          <Link
            to={`/reader/${readerId}`}
            className="rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-medium text-white shadow-[0_8px_25px_rgba(99,102,241,0.35)] transition hover:scale-[1.02]"
          >
            Read now
          </Link>
        </div>
      </div>
    </article>
  );
};

export default ExploreHighlightCard;