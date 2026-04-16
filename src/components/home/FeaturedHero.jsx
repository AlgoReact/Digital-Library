import { Link } from "react-router-dom";

const FireIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12.6 2.4c.4 2.3-.2 3.8-1.2 5.1-.9 1.2-1.9 2.2-2.3 3.8-.2.8-.2 1.6 0 2.4-1.8-1.1-2.9-3-2.9-5.2 0-3.6 2.6-5.5 6.4-6.1ZM14.1 8.2c2.3 1.4 4 3.8 4 6.9 0 4-2.9 6.9-7.1 6.9S4 19.1 4 15.1c0-2.7 1.5-4.9 3.8-6.4 0 .2 0 .4.1.7.5 2 2.2 3.3 4.2 3.3 2.5 0 4.2-1.8 4.2-4.5 0 0 0-.1-.1 0Z" />
  </svg>
);

const BookIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="M6 5.5A2.5 2.5 0 0 1 8.5 3H19v16H8.5A2.5 2.5 0 0 0 6 21m0-15.5A2.5 2.5 0 0 0 3.5 8V18A3 3 0 0 0 6 21m0-15.5V21"
    />
  </svg>
);

const SparkleIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8L12 2Zm7 12l.9 2.6L22.5 18l-2.6.9L19 21.5l-.9-2.6-2.6-.9 2.6-.9.9-2.6ZM5 13l1.1 3.1L9.2 17 6.1 18.1 5 21.2l-1.1-3.1L.8 17l3.1-.9L5 13Z" />
  </svg>
);

const FeaturedHero = ({ featuredPost, resumeItem, quote }) => {
  const readerId = featuredPost?.readerId || featuredPost?.id || 1;

  return (
    <section className="grid gap-6 lg:grid-cols-[1.6fr_0.95fr]">
      <article className="relative overflow-hidden rounded-[32px] border border-slate-200/70 bg-white/80 p-6 shadow-[0_15px_40px_rgba(15,23,42,0.06)] backdrop-blur-2xl transition-all duration-500 dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_15px_60px_rgba(0,0,0,0.35)]">
        <div className="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-indigo-500/15 blur-3xl dark:bg-indigo-500/20" />
        <div className="absolute -bottom-16 -left-16 h-44 w-44 rounded-full bg-violet-500/15 blur-3xl dark:bg-violet-500/20" />

        <div className="relative">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white dark:bg-indigo-600">
              <FireIcon />
              Featured today
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-white/[0.06] dark:text-slate-300">
              {featuredPost.category}
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-white/[0.06] dark:text-slate-300">
              {featuredPost.language}
            </span>
          </div>

          <div className="mt-5 max-w-3xl">
            <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
              Curated reading feed
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              {featuredPost.title}
            </h1>
            <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-400 sm:text-base">
              {featuredPost.preview}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to={`/reader/${readerId}`}
              className="rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-medium text-white shadow-[0_8px_25px_rgba(99,102,241,0.35)] transition hover:scale-[1.02]"
            >
              Start Reading
            </Link>

            <button className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]">
              Save for later
            </button>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Reader time
              </p>
              <p className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">
                {featuredPost.readTime} min read
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Writer
              </p>
              <p className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">
                {featuredPost.author}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Engagement
              </p>
              <p className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">
                {featuredPost.likes + featuredPost.comments} interactions
              </p>
            </div>
          </div>
        </div>
      </article>

      <div className="grid gap-4">
        <div className="rounded-[28px] border border-slate-200/70 bg-white/80 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)]">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-900 dark:text-white">
            <BookIcon />
            Continue reading
          </div>

          <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
            {resumeItem.title}
          </h3>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {resumeItem.chapter}
          </p>

          <div className="mt-4">
            <div className="h-2 rounded-full bg-slate-100 dark:bg-white/[0.06]">
              <div
                className="h-2 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600"
                style={{ width: `${resumeItem.progress}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {resumeItem.progress}% completed
            </p>
          </div>

          <Link
            to="/reader/1"
            className="mt-4 inline-flex rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 dark:bg-white dark:text-slate-900"
          >
            Resume
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <div className="rounded-[28px] border border-slate-200/70 bg-white/80 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)]">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-900 dark:text-white">
              <SparkleIcon />
              Reading streak
            </div>
            <p className="mt-4 text-3xl font-bold text-slate-900 dark:text-white">
              18 days
            </p>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              You read 126 minutes this week.
            </p>
          </div>

          <div className="rounded-[28px] border border-slate-200/70 bg-gradient-to-br from-amber-50 to-orange-50 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] dark:border-white/10 dark:from-amber-500/10 dark:to-orange-500/10 dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)]">
            <p className="text-sm font-medium text-amber-700 dark:text-amber-300">
              Quote of the day
            </p>
            <p className="mt-3 text-sm leading-7 text-slate-700 dark:text-slate-200">
              “{quote.text}”
            </p>
            <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
              — {quote.author}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturedHero;