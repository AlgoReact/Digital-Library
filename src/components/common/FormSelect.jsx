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

const FormSelect = ({ value, onChange, options = [], className = "" }) => {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={onChange}
        style={{ colorScheme: "light" }}
        className={`w-full appearance-none rounded-2xl border border-slate-200 bg-white py-3 pl-4 pr-12 text-sm text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-white/10 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-indigo-500 dark:focus:ring-indigo-500/10 ${className}`}
      >
        {options.map((option) => (
          <option
            key={option}
            value={option}
            className="bg-white text-slate-900"
          >
            {option}
          </option>
        ))}
      </select>

      <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-slate-400 dark:text-slate-500">
        <ChevronDownIcon />
      </span>
    </div>
  );
};

export default FormSelect;