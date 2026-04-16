const RightSidebar = ({ writers, editorsPicks, collections }) => {
  return (
    <aside className="space-y-5">
      <div className="rounded-[28px] border border-slate-200/70 bg-white/80 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)]">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
          Trending writers
        </h3>

        <div className="mt-4 space-y-4">
          {writers.map((writer) => (
            <div key={writer.id} className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-sm font-semibold text-white">
                  {writer.initials}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {writer.name}
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {writer.speciality}
                  </p>
                </div>
              </div>

              <button className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/[0.06]">
                Follow
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-[28px] border border-slate-200/70 bg-white/80 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)]">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
          Editor’s picks
        </h3>

        <div className="mt-4 space-y-4">
          {editorsPicks.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 dark:border-white/10 dark:bg-white/[0.03]"
            >
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {item.category} • {item.language}
              </p>
              <h4 className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
                {item.title}
              </h4>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                by {item.author}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-[28px] border border-slate-200/70 bg-white/80 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)]">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
          Saved collections
        </h3>

        <div className="mt-4 flex flex-wrap gap-2">
          {collections.map((collection) => (
            <span
              key={collection}
              className="rounded-full bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600 dark:bg-white/[0.06] dark:text-slate-300"
            >
              {collection}
            </span>
          ))}
        </div>
      </div>
    </aside>
  );
};

export default RightSidebar;