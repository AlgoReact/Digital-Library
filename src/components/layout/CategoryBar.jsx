const ChevronDownIcon = () => (
  <svg
    className="h-4 w-4"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="m6 9 6 6 6-6"
    />
  </svg>
);

const CategoryBar = ({
  categories,
  selectedCategory,
  onSelectCategory,
  selectedLanguage,
  onSelectLanguage,
  sortBy,
  onSortChange,
}) => {
  return (
    <div className="sticky top-16 z-40 border-b border-slate-200/60 bg-white/65 backdrop-blur-2xl transition-all duration-500 dark:border-white/10 dark:bg-slate-950/55">
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/70 bg-white/70 p-3 shadow-[0_8px_30px_rgba(15,23,42,0.04)] backdrop-blur-xl transition-all duration-500 dark:border-white/10 dark:bg-white/[0.03] dark:shadow-[0_10px_40px_rgba(0,0,0,0.35)] lg:flex-row lg:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto">
            {categories.map((category) => {
              const isActive = selectedCategory === category;

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => onSelectCategory(category)}
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ${
                    isActive
                      ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-[0_8px_20px_rgba(99,102,241,0.35)]"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:bg-white/[0.08]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="rounded-full bg-slate-100 p-1 dark:bg-white/[0.05]">
              <div className="flex items-center gap-1">
                {["English", "Hindi"].map((language) => {
                  const isActive = selectedLanguage === language;

                  return (
                    <button
                      key={language}
                      type="button"
                      onClick={() => onSelectLanguage(language)}
                      className={`rounded-full px-3 py-2 text-sm font-medium transition-all duration-300 ${
                        isActive
                          ? "bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white"
                          : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                      }`}
                    >
                      {language}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value)}
                className="appearance-none rounded-full border border-slate-200 bg-white py-2.5 pl-4 pr-12 text-sm font-medium text-slate-700 outline-none transition-all duration-300 hover:border-slate-300 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.06] dark:focus:border-indigo-500 dark:focus:ring-indigo-500/10"
              >
                <option>Trending</option>
                <option>Latest</option>
                <option>Most Saved</option>
              </select>

              <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-slate-400 dark:text-slate-500">
                <ChevronDownIcon />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoryBar;