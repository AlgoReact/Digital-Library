import { Link } from "react-router-dom";

const ReaderSidebar = ({ post, progress, isLocalPreview = false }) => {
  const rawItem = post?.rawItem || null;
  const tags = Array.isArray(rawItem?.tags) ? rawItem.tags : [];
  const fileCount = rawItem?.files?.length || 0;

  return (
    <aside className="space-y-5 lg:sticky lg:top-32">
      <div className="rounded-[28px] border border-slate-200/70 bg-white/80 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)]">
        <p className="text-sm font-semibold text-slate-900 dark:text-white">
          Reading progress
        </p>

        <div className="mt-4">
          <div className="h-2 rounded-full bg-slate-100 dark:bg-white/[0.06]">
            <div
              className="h-2 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {progress}% completed
          </p>
        </div>
      </div>

      {post.sections?.length > 0 ? (
        <div className="rounded-[28px] border border-slate-200/70 bg-white/80 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)]">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            On this page
          </p>

          <div className="mt-4 space-y-3">
            {post.sections.map((section, index) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="block rounded-2xl border border-slate-200/70 bg-white/70 px-4 py-3 text-sm text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-200 dark:hover:bg-white/[0.06]"
              >
                <span className="mr-2 text-xs text-slate-400">{index + 1}.</span>
                {section.title}
              </a>
            ))}
          </div>
        </div>
      ) : null}

      <div className="rounded-[28px] border border-slate-200/70 bg-white/80 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)]">
        <p className="text-sm font-semibold text-slate-900 dark:text-white">
          {isLocalPreview ? "Preview details" : "Chapter details"}
        </p>

        <div className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-400">
          <p>
            <span className="font-medium text-slate-900 dark:text-white">Series:</span>{" "}
            {post.series}
          </p>
          <p>
            <span className="font-medium text-slate-900 dark:text-white">Chapter:</span>{" "}
            {post.chapter}
          </p>
          <p>
            <span className="font-medium text-slate-900 dark:text-white">Read time:</span>{" "}
            {post.readTime} min
          </p>
          <p>
            <span className="font-medium text-slate-900 dark:text-white">Language:</span>{" "}
            {post.language}
          </p>

          {isLocalPreview && rawItem ? (
            <>
              <p>
                <span className="font-medium text-slate-900 dark:text-white">
                  Mode:
                </span>{" "}
                {rawItem.mode === "write" ? "Write" : "Upload"}
              </p>
              <p>
                <span className="font-medium text-slate-900 dark:text-white">
                  Visibility:
                </span>{" "}
                {rawItem.visibility || "Public"}
              </p>
              {rawItem.mode === "upload" ? (
                <p>
                  <span className="font-medium text-slate-900 dark:text-white">
                    Files:
                  </span>{" "}
                  {fileCount}
                </p>
              ) : null}
            </>
          ) : null}
        </div>

        {tags.length > 0 ? (
          <div className="mt-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Tags
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-white/[0.06] dark:text-slate-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        {!isLocalPreview && post.nextChapter ? (
          <Link
            to={`/reader/${post.nextChapter.id}`}
            className="mt-5 inline-flex rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-medium text-white shadow-[0_8px_25px_rgba(99,102,241,0.35)] transition hover:scale-[1.02]"
          >
            Next chapter
          </Link>
        ) : null}
      </div>
    </aside>
  );
};

export default ReaderSidebar;
