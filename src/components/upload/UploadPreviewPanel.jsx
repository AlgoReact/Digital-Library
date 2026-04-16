const ChecklistItem = ({ ok, label }) => (
  <div className="flex items-center gap-3">
    <span
      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
        ok
          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
          : "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"
      }`}
    >
      {ok ? "✓" : "!"}
    </span>
    <p className="text-sm text-slate-700 dark:text-slate-300">{label}</p>
  </div>
);

const UploadPreviewPanel = ({
  mode,
  contentType,
  uploadTypeLabel,
  form,
  stats,
  checklist,
  filesInfo,
}) => {
  return (
    <div className="space-y-5">
      <section className="rounded-[28px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)]">
        <p className="text-sm font-semibold text-slate-900 dark:text-white">
          Publishing summary
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
          <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
            <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Mode
            </p>
            <p className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">
              {mode === "write" ? "Write" : "Upload"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
            <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Type
            </p>
            <p className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">
              {mode === "write" ? contentType : uploadTypeLabel}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
            <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Read time
            </p>
            <p className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">
              {stats.readTime}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
            <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Word count
            </p>
            <p className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">
              {stats.wordCount}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-[28px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)]">
        <p className="text-sm font-semibold text-slate-900 dark:text-white">
          Publish checklist
        </p>

        <div className="mt-4 space-y-3">
          {checklist.map((item) => (
            <ChecklistItem key={item.label} ok={item.ok} label={item.label} />
          ))}
        </div>
      </section>

      <section className="rounded-[28px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)]">
        <p className="text-sm font-semibold text-slate-900 dark:text-white">
          Card preview
        </p>

        <article className="mt-4 rounded-[24px] border border-slate-200/70 bg-white/80 p-4 dark:border-white/10 dark:bg-white/[0.03]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white dark:bg-indigo-600">
              {contentType}
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-white/[0.06] dark:text-slate-300">
              {form.language}
            </span>
            {form.mood ? (
              <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                {form.mood}
              </span>
            ) : null}
          </div>

          <h4 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
            {form.title || "Your title preview will appear here"}
          </h4>

          <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
            {form.snippet ||
              form.subtitle ||
              "Your short preview/snippet will appear here for feed cards."}
          </p>
        </article>
      </section>

      <section className="rounded-[28px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)]">
        <p className="text-sm font-semibold text-slate-900 dark:text-white">
          Reader preview
        </p>

        <div className="mt-4 rounded-[24px] border border-slate-200/70 bg-white/90 p-5 dark:border-white/10 dark:bg-slate-950/80">
          <p className="text-xs font-medium uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
            {form.series || "Series / collection"}
          </p>
          <h3 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {form.title || "Reader preview title"}
          </h3>
          <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">
            {form.subtitle || "A subtitle or one-line hook will appear here."}
          </p>
          <div className="mt-5 h-px bg-slate-200 dark:bg-white/10" />
          <p className="mt-5 text-sm leading-7 text-slate-700 dark:text-slate-300">
            {mode === "write"
              ? form.content?.slice(0, 320) ||
                "Your main content preview will appear here once you begin writing."
              : filesInfo.length > 0
              ? `This file set is ready to be presented as ${uploadTypeLabel}. You can later connect this to a page-by-page viewer, image viewer, or PDF reader.`
              : "Upload a file to preview how the uploaded format will be handled."}
          </p>
        </div>
      </section>

      {mode === "upload" && filesInfo.length > 0 ? (
        <section className="rounded-[28px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)]">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            Uploaded files
          </p>

          <div className="mt-4 space-y-3">
            {filesInfo.map((file) => (
              <div
                key={file.id}
                className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 dark:border-white/10 dark:bg-white/[0.03]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {file.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {file.sizeLabel}
                      {file.width && file.height
                        ? ` • ${file.width}×${file.height}`
                        : ""}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      file.isValid
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                        : "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"
                    }`}
                  >
                    {file.isValid ? "Looks good" : "Needs review"}
                  </span>
                </div>

                {file.warnings.length > 0 ? (
                  <ul className="mt-3 space-y-1 text-xs text-amber-700 dark:text-amber-300">
                    {file.warnings.map((warning, index) => (
                      <li key={index}>• {warning}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
};

export default UploadPreviewPanel;