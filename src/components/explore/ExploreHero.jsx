const CompassIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="m14.5 9.5-4 4m1.5-6.5c4.4 0 8 3.6 8 8s-3.6 8-8 8-8-3.6-8-8 3.6-8 8-8Zm0 0L20 4"
    />
  </svg>
);

const ExploreHero = ({ totalPosts, activeLanguage, activeMood }) => {
  return (
    <section className="relative overflow-hidden rounded-[32px] border border-slate-200/70 bg-white/80 p-6 shadow-[0_15px_40px_rgba(15,23,42,0.06)] backdrop-blur-2xl transition-all duration-500 dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_15px_60px_rgba(0,0,0,0.35)]">
      <div className="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-indigo-500/15 blur-3xl dark:bg-indigo-500/20" />
      <div className="absolute -bottom-16 -left-16 h-44 w-44 rounded-full bg-violet-500/15 blur-3xl dark:bg-violet-500/20" />

      <div className="relative">
        <div className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white dark:bg-indigo-600">
          <CompassIcon />
          Explore library
        </div>

        <div className="mt-5 max-w-3xl">
          <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
            Curated discovery
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Discover your next favorite read
          </h1>
          <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-400 sm:text-base">
            Explore thoughtful notes, shayari, stories, and books with mood-based
            discovery, language filters, and handpicked sections designed for a calm,
            premium reading experience.
          </p>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
            <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Results
            </p>
            <p className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">
              {totalPosts} posts
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
            <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Language
            </p>
            <p className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">
              {activeLanguage}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
            <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Mood
            </p>
            <p className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">
              {activeMood}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ExploreHero;