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

const formatDateTime = (value) => {
  if (!value) return "Just now";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Just now";

  return date.toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const StatusBadge = ({ value }) => {
  const label = String(value || "draft");
  const isPublished = label === "published";

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-medium ${
        isPublished
          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
          : "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"
      }`}
    >
      {isPublished ? "Published" : "Draft"}
    </span>
  );
};

const GlassBadge = ({ children, dark = false }) => (
  <span
    className={`rounded-full border px-3 py-1 text-[11px] font-medium backdrop-blur-xl ${
      dark
        ? "border-white/15 bg-black/30 text-white"
        : "border-slate-200/70 bg-white/70 text-slate-700 dark:border-white/10 dark:bg-white/10 dark:text-slate-200"
    }`}
  >
    {children}
  </span>
);

const ActionButton = ({
  children,
  onClick,
  tone = "default",
  disabled = false,
}) => {
  const styles =
    tone === "danger"
      ? "border-red-200 bg-red-50 text-red-700 hover:bg-red-100 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
      : tone === "primary"
      ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-[0_8px_25px_rgba(99,102,241,0.35)]"
      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`rounded-full px-4 py-2 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-70 ${
        tone === "primary" ? "" : "border"
      } ${styles}`}
    >
      {children}
    </button>
  );
};

const PremiumImageStage = ({ src, alt, item, typeLabel }) => (
  <div className="relative h-64 overflow-hidden bg-slate-100 dark:bg-slate-900">
    <img
      src={src}
      alt=""
      aria-hidden="true"
      className="absolute inset-0 h-full w-full scale-[1.35] object-cover blur-3xl opacity-70 saturate-150"
    />
    <div className="absolute inset-0 bg-gradient-to-b from-white/18 via-transparent to-black/18 dark:from-white/[0.05] dark:via-transparent dark:to-black/40" />
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.45),transparent_30%),radial-gradient(circle_at_bottom,rgba(99,102,241,0.18),transparent_38%)] dark:bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.09),transparent_26%),radial-gradient(circle_at_bottom,rgba(99,102,241,0.24),transparent_38%)]" />
    <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/18 to-transparent dark:from-black/35" />

    <div className="absolute left-4 top-4 z-20 flex flex-wrap gap-2">
      <StatusBadge value={item.status} />
      <GlassBadge dark>{typeLabel}</GlassBadge>
    </div>

    <div className="relative z-10 flex h-full w-full items-center justify-center px-4 py-5">
      <div className="relative flex h-full w-full items-center justify-center rounded-[30px] border border-white/35 bg-white/12 p-4 shadow-[0_24px_60px_rgba(15,23,42,0.18)] backdrop-blur-2xl dark:border-white/12 dark:bg-white/[0.05] dark:shadow-[0_28px_70px_rgba(0,0,0,0.42)]">
        <div className="pointer-events-none absolute inset-[10px] rounded-[24px] border border-white/20 dark:border-white/8" />
        <div className="pointer-events-none absolute inset-[1px] rounded-[29px] bg-[linear-gradient(180deg,rgba(255,255,255,0.22),transparent_26%,transparent_72%,rgba(255,255,255,0.08))] dark:bg-[linear-gradient(180deg,rgba(255,255,255,0.08),transparent_26%,transparent_72%,rgba(255,255,255,0.03))]" />
        <div className="pointer-events-none absolute -bottom-8 left-1/2 h-14 w-[72%] -translate-x-1/2 rounded-full bg-black/20 blur-2xl dark:bg-black/40" />

        <img
          src={src}
          alt={alt}
          className="relative z-[1] max-h-full max-w-full object-contain drop-shadow-[0_22px_34px_rgba(15,23,42,0.28)]"
        />
      </div>
    </div>
  </div>
);

const PremiumPdfStage = ({ item }) => (
  <div className="relative h-64 overflow-hidden bg-slate-950 text-white">
    <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950" />
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_26%),radial-gradient(circle_at_bottom,rgba(99,102,241,0.26),transparent_38%)]" />
    <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/35 to-transparent" />

    <div className="absolute left-4 top-4 z-20 flex flex-wrap gap-2">
      <StatusBadge value={item.status} />
      <GlassBadge dark>PDF</GlassBadge>
    </div>

    <div className="relative z-10 flex h-full w-full items-center justify-center px-4 py-5">
      <div className="relative rounded-[30px] border border-white/12 bg-white/[0.05] px-10 py-8 text-center shadow-[0_24px_60px_rgba(0,0,0,0.35)] backdrop-blur-2xl">
        <div className="pointer-events-none absolute inset-[10px] rounded-[22px] border border-white/8" />
        <div className="pointer-events-none absolute inset-[1px] rounded-[29px] bg-[linear-gradient(180deg,rgba(255,255,255,0.08),transparent_30%,transparent_72%,rgba(255,255,255,0.03))]" />
        <div className="pointer-events-none absolute -bottom-8 left-1/2 h-14 w-[72%] -translate-x-1/2 rounded-full bg-black/40 blur-2xl" />

        <div className="relative z-[1] mx-auto flex h-20 w-16 items-center justify-center rounded-[22px] border border-white/12 bg-white/10 text-lg font-semibold shadow-[0_18px_30px_rgba(0,0,0,0.24)]">
          PDF
        </div>
        <p className="mt-4 text-sm font-medium text-white/92">
          Document content
        </p>
        <p className="mt-2 text-xs text-white/70">
          Professional placeholder
        </p>
      </div>
    </div>
  </div>
);

const PremiumTextStage = ({ item }) => (
  <div className="relative h-64 overflow-hidden bg-slate-100 dark:bg-slate-900">
    <div className="absolute inset-0 bg-gradient-to-br from-slate-100 via-white to-slate-200 dark:from-slate-900 dark:via-slate-950 dark:to-slate-800" />
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.55),transparent_34%),radial-gradient(circle_at_bottom,rgba(99,102,241,0.14),transparent_40%)] dark:bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_28%),radial-gradient(circle_at_bottom,rgba(99,102,241,0.18),transparent_40%)]" />

    <div className="absolute left-4 top-4 z-20 flex flex-wrap gap-2">
      <StatusBadge value={item.status} />
      <GlassBadge>No cover</GlassBadge>
    </div>

    <div className="relative z-10 flex h-full w-full items-center justify-center px-4 py-5">
      <div className="relative rounded-[30px] border border-white/45 bg-white/32 px-10 py-8 text-center shadow-[0_24px_60px_rgba(15,23,42,0.08)] backdrop-blur-2xl dark:border-white/12 dark:bg-white/[0.05] dark:shadow-[0_28px_70px_rgba(0,0,0,0.34)]">
        <div className="pointer-events-none absolute inset-[10px] rounded-[22px] border border-white/22 dark:border-white/8" />
        <div className="pointer-events-none absolute inset-[1px] rounded-[29px] bg-[linear-gradient(180deg,rgba(255,255,255,0.26),transparent_28%,transparent_72%,rgba(255,255,255,0.09))] dark:bg-[linear-gradient(180deg,rgba(255,255,255,0.08),transparent_28%,transparent_72%,rgba(255,255,255,0.03))]" />
        <div className="pointer-events-none absolute -bottom-8 left-1/2 h-14 w-[72%] -translate-x-1/2 rounded-full bg-black/15 blur-2xl dark:bg-black/35" />

        <div className="relative z-[1] mx-auto flex h-20 w-16 items-center justify-center rounded-[22px] bg-white text-3xl font-bold text-slate-700 shadow-[0_16px_28px_rgba(15,23,42,0.12)] dark:bg-white/10 dark:text-white">
          {(item.title || "C").slice(0, 1).toUpperCase()}
        </div>
        <p className="mt-4 text-sm font-medium text-slate-700 dark:text-slate-300">
          Creator content
        </p>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Add a cover image for richer presentation
        </p>
      </div>
    </div>
  </div>
);

const CoverMedia = ({ item }) => {
  const imageAsset = item.files?.find(isImageFile) || null;
  const pdfAsset = item.files?.find(isPdfFile) || null;

  const coverUrl = item.coverImageUrl || item.coverImage?.previewUrl || "";
  const fallbackImageUrl = imageAsset?.previewUrl || "";
  const displayImageUrl = coverUrl || fallbackImageUrl;
  const hasDedicatedCover = !!coverUrl;

  if (displayImageUrl) {
    return (
      <PremiumImageStage
        src={displayImageUrl}
        alt={item.title}
        item={item}
        typeLabel={hasDedicatedCover ? "Cover" : "Image"}
      />
    );
  }

  if (pdfAsset) {
    return <PremiumPdfStage item={item} />;
  }

  return <PremiumTextStage item={item} />;
};

const ContentManagementCard = ({
  item,
  viewMode = "grid",
  onOpenReader,
  onLoadEditor,
  onDuplicate,
  onDelete,
  onCopyLink,
  busyAction = "",
}) => {
  if (viewMode === "list") {
    return (
      <article className="rounded-[26px] border border-slate-200/70 bg-white/90 p-5 shadow-[0_12px_34px_rgba(15,23,42,0.06)] dark:border-slate-700 dark:bg-slate-950/90">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
          <div className="w-full xl:w-[250px]">
            <div className="overflow-hidden rounded-[26px] border border-slate-200/70 dark:border-slate-700">
              <CoverMedia item={item} />
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge value={item.status} />
              <GlassBadge>{item.displayType}</GlassBadge>
              <GlassBadge>{item.mode === "write" ? "Write" : "Upload"}</GlassBadge>
              <GlassBadge>{item.visibility}</GlassBadge>
            </div>

            <h3 className="mt-4 text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
              {item.title || "Untitled content"}
            </h3>

            <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-400">
              {item.snippet || item.subtitle || "No summary available."}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span>{formatDateTime(item.updatedAt || item.createdAt)}</span>
              <span>•</span>
              <span>{item.language}</span>
              <span>•</span>
              <span>
                {item.mode === "write"
                  ? `${item.stats?.wordCount || 0} words`
                  : `${item.stats?.fileCount || 0} file(s)`}
              </span>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <ActionButton onClick={() => onOpenReader(item)} tone="primary">
                {item.status === "published" ? "Open reader" : "Preview"}
              </ActionButton>
              <ActionButton onClick={() => onLoadEditor(item)}>
                {item.status === "draft" ? "Continue editing" : "Load into editor"}
              </ActionButton>
              <ActionButton
                onClick={() => onDuplicate(item)}
                disabled={busyAction === `duplicate-${item.id}`}
              >
                {busyAction === `duplicate-${item.id}` ? "Duplicating..." : "Duplicate"}
              </ActionButton>
              {item.status === "published" && item.visibility === "Public" ? (
                <ActionButton onClick={() => onCopyLink(item)}>Copy link</ActionButton>
              ) : null}
              <ActionButton
                tone="danger"
                onClick={() => onDelete(item)}
                disabled={busyAction === `delete-${item.id}`}
              >
                {busyAction === `delete-${item.id}` ? "Deleting..." : "Delete"}
              </ActionButton>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="overflow-hidden rounded-[30px] border border-slate-200/70 bg-white/90 shadow-[0_14px_38px_rgba(15,23,42,0.06)] transition hover:-translate-y-0.5 hover:shadow-[0_24px_54px_rgba(15,23,42,0.12)] dark:border-slate-700 dark:bg-slate-950/90 dark:hover:shadow-[0_26px_64px_rgba(0,0,0,0.5)]">
      <CoverMedia item={item} />

      <div className="p-5">
        <div className="flex flex-wrap items-center gap-2">
          <GlassBadge>{item.displayType}</GlassBadge>
          <GlassBadge>{item.mode === "write" ? "Write" : "Upload"}</GlassBadge>
          <GlassBadge>{item.visibility}</GlassBadge>
          <GlassBadge>{item.language}</GlassBadge>
        </div>

        <h3 className="mt-4 text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
          {item.title || "Untitled content"}
        </h3>

        <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
          {item.snippet || item.subtitle || "No preview available."}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>{formatDateTime(item.updatedAt || item.createdAt)}</span>
          <span>•</span>
          <span>
            {item.mode === "write"
              ? `${item.stats?.wordCount || 0} words`
              : `${item.stats?.fileCount || 0} file(s)`}
          </span>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <ActionButton onClick={() => onOpenReader(item)} tone="primary">
            {item.status === "published" ? "Open reader" : "Preview"}
          </ActionButton>
          <ActionButton onClick={() => onLoadEditor(item)}>
            {item.status === "draft" ? "Continue editing" : "Edit"}
          </ActionButton>
          <ActionButton
            onClick={() => onDuplicate(item)}
            disabled={busyAction === `duplicate-${item.id}`}
          >
            {busyAction === `duplicate-${item.id}` ? "Duplicating..." : "Duplicate"}
          </ActionButton>
          {item.status === "published" && item.visibility === "Public" ? (
            <ActionButton onClick={() => onCopyLink(item)}>Copy link</ActionButton>
          ) : null}
          <ActionButton
            tone="danger"
            onClick={() => onDelete(item)}
            disabled={busyAction === `delete-${item.id}`}
          >
            {busyAction === `delete-${item.id}` ? "Deleting..." : "Delete"}
          </ActionButton>
        </div>
      </div>
    </article>
  );
};

export default ContentManagementCard;