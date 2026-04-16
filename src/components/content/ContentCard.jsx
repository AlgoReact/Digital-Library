import { useNavigate } from "react-router-dom";

const isImageFile = (file) => {
  const name = String(file?.name || "").toLowerCase();
  const type = String(file?.type || "").toLowerCase();

  return (
    type.startsWith("image/") ||
    name.endsWith(".png") ||
    name.endsWith(".jpg") ||
    name.endsWith(".jpeg") ||
    name.endsWith(".webp") ||
    name.endsWith(".gif")
  );
};

const isPdfFile = (file) => {
  const name = String(file?.name || "").toLowerCase();
  const type = String(file?.type || "").toLowerCase();

  return type.includes("pdf") || name.endsWith(".pdf");
};

const BookmarkIcon = ({ active }) => (
  <svg
    className="h-4 w-4"
    viewBox="0 0 24 24"
    fill={active ? "currentColor" : "none"}
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="M7 4.5A1.5 1.5 0 0 1 8.5 3h7A1.5 1.5 0 0 1 17 4.5V20l-5-3-5 3V4.5Z"
    />
  </svg>
);

const GlassBadge = ({ children, dark = false }) => (
  <span
    className={`rounded-full border px-3 py-1 text-[11px] font-medium backdrop-blur-xl ${
      dark
        ? "border-white/15 bg-black/30 text-white"
        : "border-slate-200/70 bg-white/70 text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300"
    }`}
  >
    {children}
  </span>
);

const PremiumImageStage = ({ src, alt, badgeLabel, typeLabel }) => (
  <div className="relative h-80 overflow-hidden bg-slate-100 dark:bg-slate-900">
    <img
      src={src}
      alt=""
      aria-hidden="true"
      className="absolute inset-0 h-full w-full scale-[1.35] object-cover blur-3xl opacity-70 saturate-150"
    />
    <div className="absolute inset-0 bg-gradient-to-b from-white/18 via-transparent to-black/18 dark:from-white/[0.05] dark:via-transparent dark:to-black/40" />
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.45),transparent_30%),radial-gradient(circle_at_bottom,rgba(99,102,241,0.18),transparent_38%)] dark:bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.09),transparent_26%),radial-gradient(circle_at_bottom,rgba(99,102,241,0.24),transparent_38%)]" />
    <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/18 to-transparent dark:from-black/35" />

    <div className="absolute left-4 top-4 z-20 flex flex-wrap gap-2">
      <span className="rounded-full bg-slate-900 px-3 py-1 text-[11px] font-medium text-white shadow-[0_8px_20px_rgba(15,23,42,0.25)] dark:bg-indigo-600">
        {badgeLabel}
      </span>
      <GlassBadge dark>{typeLabel}</GlassBadge>
    </div>

    <div className="relative z-10 flex h-full w-full items-center justify-center px-5 py-6">
      <div className="relative flex h-full w-full items-center justify-center rounded-[32px] border border-white/35 bg-white/12 p-4 shadow-[0_24px_60px_rgba(15,23,42,0.18)] backdrop-blur-2xl dark:border-white/12 dark:bg-white/[0.05] dark:shadow-[0_28px_70px_rgba(0,0,0,0.42)]">
        <div className="pointer-events-none absolute inset-[10px] rounded-[26px] border border-white/20 dark:border-white/8" />
        <div className="pointer-events-none absolute inset-[1px] rounded-[31px] bg-[linear-gradient(180deg,rgba(255,255,255,0.22),transparent_26%,transparent_72%,rgba(255,255,255,0.08))] dark:bg-[linear-gradient(180deg,rgba(255,255,255,0.08),transparent_26%,transparent_72%,rgba(255,255,255,0.03))]" />
        <div className="pointer-events-none absolute -bottom-8 left-1/2 h-16 w-[72%] -translate-x-1/2 rounded-full bg-black/20 blur-2xl dark:bg-black/40" />

        <img
          src={src}
          alt={alt}
          className="relative z-[1] max-h-full max-w-full object-contain drop-shadow-[0_22px_34px_rgba(15,23,42,0.28)] transition duration-500 group-hover:scale-[1.03]"
        />
      </div>
    </div>
  </div>
);

const PremiumPdfStage = ({ badgeLabel }) => (
  <div className="relative h-80 overflow-hidden bg-slate-950 text-white">
    <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950" />
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_26%),radial-gradient(circle_at_bottom,rgba(99,102,241,0.26),transparent_38%)]" />
    <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/35 to-transparent" />

    <div className="absolute left-4 top-4 z-20 flex flex-wrap gap-2">
      <span className="rounded-full bg-white/14 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-xl">
        {badgeLabel}
      </span>
      <GlassBadge dark>PDF</GlassBadge>
    </div>

    <div className="relative z-10 flex h-full w-full items-center justify-center px-5 py-6">
      <div className="relative rounded-[32px] border border-white/12 bg-white/[0.05] px-10 py-10 text-center shadow-[0_24px_60px_rgba(0,0,0,0.35)] backdrop-blur-2xl">
        <div className="pointer-events-none absolute inset-[10px] rounded-[24px] border border-white/8" />
        <div className="pointer-events-none absolute inset-[1px] rounded-[31px] bg-[linear-gradient(180deg,rgba(255,255,255,0.08),transparent_30%,transparent_72%,rgba(255,255,255,0.03))]" />
        <div className="pointer-events-none absolute -bottom-8 left-1/2 h-16 w-[72%] -translate-x-1/2 rounded-full bg-black/40 blur-2xl" />

        <div className="relative z-[1] mx-auto flex h-24 w-20 items-center justify-center rounded-[24px] border border-white/12 bg-white/10 text-lg font-semibold shadow-[0_18px_30px_rgba(0,0,0,0.24)]">
          PDF
        </div>
        <p className="mt-5 text-sm font-medium text-white/92">
          Document preview
        </p>
        <p className="mt-2 text-xs text-white/70">
          Reader-style premium placeholder
        </p>
      </div>
    </div>
  </div>
);

const PremiumTextStage = ({ badgeLabel, letter }) => (
  <div className="relative h-80 overflow-hidden bg-slate-100 dark:bg-slate-900">
    <div className="absolute inset-0 bg-gradient-to-br from-slate-100 via-white to-slate-200 dark:from-slate-900 dark:via-slate-950 dark:to-slate-800" />
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.55),transparent_34%),radial-gradient(circle_at_bottom,rgba(99,102,241,0.14),transparent_40%)] dark:bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_28%),radial-gradient(circle_at_bottom,rgba(99,102,241,0.18),transparent_40%)]" />

    <div className="absolute left-4 top-4 z-20 flex flex-wrap gap-2">
      <span className="rounded-full bg-slate-900 px-3 py-1 text-[11px] font-medium text-white shadow-[0_8px_20px_rgba(15,23,42,0.18)] dark:bg-indigo-600">
        {badgeLabel}
      </span>
      <GlassBadge>No cover</GlassBadge>
    </div>

    <div className="relative z-10 flex h-full w-full items-center justify-center px-5 py-6">
      <div className="relative rounded-[32px] border border-white/45 bg-white/32 px-10 py-10 text-center shadow-[0_24px_60px_rgba(15,23,42,0.08)] backdrop-blur-2xl dark:border-white/12 dark:bg-white/[0.05] dark:shadow-[0_28px_70px_rgba(0,0,0,0.34)]">
        <div className="pointer-events-none absolute inset-[10px] rounded-[24px] border border-white/22 dark:border-white/8" />
        <div className="pointer-events-none absolute inset-[1px] rounded-[31px] bg-[linear-gradient(180deg,rgba(255,255,255,0.26),transparent_28%,transparent_72%,rgba(255,255,255,0.09))] dark:bg-[linear-gradient(180deg,rgba(255,255,255,0.08),transparent_28%,transparent_72%,rgba(255,255,255,0.03))]" />
        <div className="pointer-events-none absolute -bottom-8 left-1/2 h-16 w-[72%] -translate-x-1/2 rounded-full bg-black/15 blur-2xl dark:bg-black/35" />

        <div className="relative z-[1] mx-auto flex h-24 w-20 items-center justify-center rounded-[24px] bg-white text-3xl font-bold text-slate-700 shadow-[0_16px_28px_rgba(15,23,42,0.12)] dark:bg-white/10 dark:text-white">
          {letter}
        </div>
        <p className="mt-5 text-sm font-medium text-slate-700 dark:text-slate-300">
          Text-first cover
        </p>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Add a cover image for richer presentation
        </p>
      </div>
    </div>
  </div>
);

const ContentCard = ({
  item,
  isSaved,
  onOpen,
  onToggleSave,
  saveBusy = false,
}) => {
  const navigate = useNavigate();
  const imageAsset = item.files?.find(isImageFile) || null;
  const pdfAsset = item.files?.find(isPdfFile) || null;

  const coverUrl = item.coverImageUrl || item.coverImage?.previewUrl || "";
  const fallbackImageUrl = imageAsset?.previewUrl || "";
  const displayImageUrl = coverUrl || fallbackImageUrl;
  const hasDedicatedCover = !!coverUrl;

  return (
    <article className="group overflow-hidden rounded-[32px] border border-slate-200/70 bg-white/90 shadow-[0_14px_38px_rgba(15,23,42,0.06)] transition hover:-translate-y-0.5 hover:shadow-[0_24px_54px_rgba(15,23,42,0.12)] dark:border-slate-700 dark:bg-slate-950/90 dark:hover:shadow-[0_26px_64px_rgba(0,0,0,0.5)]">
      <div className="relative">
        {displayImageUrl ? (
          <PremiumImageStage
            src={displayImageUrl}
            alt={item.title}
            badgeLabel={item.displayType}
            typeLabel={hasDedicatedCover ? "Cover" : "Image"}
          />
        ) : pdfAsset ? (
          <PremiumPdfStage badgeLabel={item.displayType} />
        ) : (
          <PremiumTextStage
            badgeLabel={item.displayType}
            letter={(item.title || "R").slice(0, 1).toUpperCase()}
          />
        )}

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onToggleSave(item);
          }}
          disabled={saveBusy}
          className={`absolute right-4 top-4 z-30 inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium backdrop-blur-xl transition ${
            isSaved
              ? "border-indigo-500 bg-indigo-600 text-white shadow-[0_8px_20px_rgba(99,102,241,0.35)]"
              : "border-white/20 bg-black/30 text-white hover:bg-black/40"
          } disabled:cursor-not-allowed disabled:opacity-70`}
        >
          <BookmarkIcon active={isSaved} />
          <span>{isSaved ? "Saved" : "Save"}</span>
        </button>
      </div>

      <div className="p-5">
        <div className="flex flex-wrap items-center gap-2">
          <GlassBadge>{item.mode === "write" ? "Write" : "Upload"}</GlassBadge>
          <GlassBadge>{item.language}</GlassBadge>
          <GlassBadge>{item.visibility}</GlassBadge>
        </div>

        <h3 className="mt-4 text-[1.15rem] font-semibold tracking-tight text-slate-900 dark:text-white">
          {item.title || "Untitled content"}
        </h3>

        <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
          {item.snippet || item.subtitle || "No preview available yet."}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
          {item.author?.username ? (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                navigate(`/creator/${item.author.username}`);
              }}
              className="font-medium text-indigo-600 transition hover:underline dark:text-indigo-400"
            >
              {item.author?.name || "Reader User"}
            </button>
          ) : (
            <span>{item.author?.name || "Reader User"}</span>
          )}
          <span>•</span>
          <span>
            {item.mode === "write"
              ? `${item.stats?.wordCount || 0} words`
              : `${item.stats?.fileCount || 0} file(s)`}
          </span>
        </div>

        <div className="mt-5">
          <button
            type="button"
            onClick={() => onOpen(item)}
            className="rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-medium text-white shadow-[0_8px_25px_rgba(99,102,241,0.35)] transition hover:scale-[1.02]"
          >
            Open reader
          </button>
        </div>
      </div>
    </article>
  );
};

export default ContentCard;