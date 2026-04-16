const FilterChips = ({ title, items, activeItem, onChange }) => {
  return (
    <div className="rounded-[28px] border border-slate-200/70 bg-white/80 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)]">
      <p className="text-sm font-semibold text-slate-900 dark:text-white">{title}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {items.map((item) => {
          const isActive = activeItem === item;

          return (
            <button
              key={item}
              type="button"
              onClick={() => onChange(item)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ${
                isActive
                  ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-[0_8px_20px_rgba(99,102,241,0.35)]"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:bg-white/[0.08]"
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default FilterChips;