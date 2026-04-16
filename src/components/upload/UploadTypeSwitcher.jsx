const MODES = [
  { key: "write", label: "Write on platform" },
  { key: "upload", label: "Upload existing content" },
];

const UploadTypeSwitcher = ({
  mode,
  setMode,
  contentTypes,
  contentType,
  setContentType,
  uploadTypes,
  uploadType,
  setUploadType,
}) => {
  return (
    <div className="space-y-5">
      <div className="rounded-[28px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)]">
        <p className="text-sm font-semibold text-slate-900 dark:text-white">
          Choose how you want to create
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {MODES.map((item) => {
            const isActive = mode === item.key;

            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setMode(item.key)}
                className={`rounded-[24px] border px-5 py-4 text-left transition-all duration-300 ${
                  isActive
                    ? "border-transparent bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-[0_10px_28px_rgba(99,102,241,0.35)]"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-200 dark:hover:bg-white/[0.06]"
                }`}
              >
                <p className="text-sm font-semibold">{item.label}</p>
                <p
                  className={`mt-1 text-xs ${
                    isActive
                      ? "text-white/80"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {item.key === "write"
                    ? "Best for stories, shayari, thoughts, and typed notes."
                    : "Best for handwritten notes, PDFs, and ready-made files."}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {mode === "write" ? (
        <div className="rounded-[28px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)]">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            Content type
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {contentTypes.map((item) => {
              const isActive = contentType === item;

              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setContentType(item)}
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
      ) : (
        <div className="rounded-[28px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)]">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            Upload type
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {uploadTypes.map((item) => {
              const isActive = uploadType === item.key;

              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setUploadType(item.key)}
                  className={`rounded-[24px] border px-4 py-4 text-left transition-all duration-300 ${
                    isActive
                      ? "border-transparent bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-[0_10px_28px_rgba(99,102,241,0.35)]"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-200 dark:hover:bg-white/[0.06]"
                  }`}
                >
                  <p className="text-sm font-semibold">{item.label}</p>
                  <p
                    className={`mt-2 text-xs ${
                      isActive
                        ? "text-white/80"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {item.helpText}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadTypeSwitcher;