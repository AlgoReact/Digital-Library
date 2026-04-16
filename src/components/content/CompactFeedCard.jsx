import { useMemo, useState } from "react";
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

const escapeSvgText = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const truncateText = (value = "", max = 30) => {
  const text = String(value || "").trim();
  if (!text) return "";
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
};

const FALLBACK_COVER_PALETTES = [
  { from: "#4f46e5", to: "#7c3aed", accent: "#c4b5fd" },
  { from: "#2563eb", to: "#0891b2", accent: "#93c5fd" },
  { from: "#7c3aed", to: "#db2777", accent: "#f5d0fe" },
  { from: "#0f766e", to: "#2563eb", accent: "#99f6e4" },
  { from: "#ea580c", to: "#dc2626", accent: "#fdba74" },
];

const getPaletteForSeed = (seed = "") => {
  const value = String(seed || "digital-library");
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(index);
    hash |= 0;
  }

  return FALLBACK_COVER_PALETTES[Math.abs(hash) % FALLBACK_COVER_PALETTES.length];
};

const createPremiumFallbackCover = ({
  title = "Untitled",
  authorName = "Creator",
  displayType = "Story",
}) => {
  const palette = getPaletteForSeed(`${title}-${authorName}-${displayType}`);

  const safeTitle = escapeSvgText(truncateText(title, 34) || "Untitled");
  const safeAuthor = escapeSvgText(truncateText(authorName, 24) || "Creator");
  const safeType = escapeSvgText(truncateText(displayType, 18) || "Story");

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200" viewBox="0 0 900 1200" fill="none">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="900" y2="1200" gradientUnits="userSpaceOnUse">
          <stop stop-color="${palette.from}" />
          <stop offset="1" stop-color="${palette.to}" />
        </linearGradient>
        <radialGradient id="glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(720 190) rotate(128) scale(420 420)">
          <stop stop-color="white" stop-opacity="0.22" />
          <stop offset="1" stop-color="white" stop-opacity="0" />
        </radialGradient>
      </defs>

      <rect width="900" height="1200" rx="44" fill="url(#bg)" />
      <rect width="900" height="1200" rx="44" fill="url(#glow)" />

      <g opacity="0.18">
        <circle cx="738" cy="180" r="150" fill="${palette.accent}" />
        <circle cx="128" cy="1020" r="180" fill="${palette.accent}" />
      </g>

      <rect x="52" y="52" width="796" height="1096" rx="32" stroke="rgba(255,255,255,0.16)" />

      <rect x="76" y="82" width="170" height="34" rx="17" fill="rgba(255,255,255,0.12)" />
      <text x="108" y="105" fill="white" font-size="18" font-family="Inter, Arial, sans-serif" opacity="0.95">${safeType}</text>

      <text x="76" y="700" fill="white" font-size="64" font-weight="700" font-family="Inter, Arial, sans-serif">
        <tspan x="76" dy="0">${safeTitle}</tspan>
      </text>

      <line x1="76" y1="772" x2="236" y2="772" stroke="rgba(255,255,255,0.28)" stroke-width="5" stroke-linecap="round" />

      <text x="76" y="840" fill="rgba(255,255,255,0.9)" font-size="28" font-family="Inter, Arial, sans-serif">
        ${safeAuthor}
      </text>

      <text x="76" y="1120" fill="rgba(255,255,255,0.64)" font-size="20" font-family="Inter, Arial, sans-serif">
        Digital Library
      </text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const BookmarkIcon = ({ active }) => (
  <svg
    className="h-3.5 w-3.5"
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

const HeartIcon = ({ active, pulse }) => (
  <svg
    className={`h-3.5 w-3.5 transition-transform duration-200 ${
      pulse ? "scale-125" : "scale-100"
    }`}
    viewBox="0 0 24 24"
    fill={active ? "currentColor" : "none"}
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="m12 20.5-1.2-1.1C5.6 14.7 2 11.4 2 7.4 2 4.8 4 3 6.5 3c1.7 0 3.3.8 4.5 2.1C12.2 3.8 13.8 3 15.5 3 18 3 20 4.8 20 7.4c0 4-3.6 7.3-8.8 12L12 20.5Z"
    />
  </svg>
);

const CompactFeedCard = ({
  item,
  isSaved,
  onOpen,
  onToggleSave,
  onToggleLike,
  onToggleFollow,
  isFollowingAuthor = false,
  showFollowButton = false,
  saveBusy = false,
  likeBusy = false,
  followBusy = false,
}) => {
  const navigate = useNavigate();

  const [likePulse, setLikePulse] = useState(false);
  const [followPulse, setFollowPulse] = useState(false);
  const [imageFallbackIndexes, setImageFallbackIndexes] = useState({});

  const imageAsset = item.files?.find(isImageFile) || null;
  const pdfAsset = item.files?.find(isPdfFile) || null;

  const generatedFallbackCover = useMemo(
    () =>
      createPremiumFallbackCover({
        title: item.title || "Untitled",
        authorName: item.author?.name || item.author?.username || "Creator",
        displayType: item.displayType || item.contentType || "Story",
      }),
    [item.title, item.author?.name, item.author?.username, item.displayType, item.contentType]
  );

  const imageCandidates = useMemo(() => {
    const rawCandidates = [
      item.coverImageUrl,
      item.coverImage?.previewUrl,
      imageAsset?.previewUrl,
      generatedFallbackCover,
    ].filter(Boolean);

    return [...new Set(rawCandidates)];
  }, [item.coverImageUrl, item.coverImage?.previewUrl, imageAsset?.previewUrl, generatedFallbackCover]);

  const imageSetKey = useMemo(
    () =>
      [
        item.id,
        item.coverImageUrl,
        item.coverImage?.previewUrl,
        imageAsset?.previewUrl,
        generatedFallbackCover,
      ]
        .filter(Boolean)
        .join("::"),
    [
      item.id,
      item.coverImageUrl,
      item.coverImage?.previewUrl,
      imageAsset?.previewUrl,
      generatedFallbackCover,
    ]
  );

  const lastImageIndex = imageCandidates.length - 1;
  const activeImageIndex = Math.min(
    imageFallbackIndexes[imageSetKey] || 0,
    Math.max(lastImageIndex, 0)
  );
  const activeImageUrl = imageCandidates[activeImageIndex] || generatedFallbackCover;
  const likesCount = item.social?.likesCount || 0;
  const isLiked = !!item.social?.isLiked;

  const triggerPulse = (setter) => {
    setter(true);
    window.setTimeout(() => setter(false), 220);
  };

  const handleCreatorOpen = (event) => {
    event.stopPropagation();

    if (item.author?.username) {
      navigate(`/creator/${item.author.username}`);
    }
  };

  const handleImageError = (event) => {
    event.currentTarget.onerror = null;

    setImageFallbackIndexes((prev) => {
      const currentIndex = prev[imageSetKey] || 0;
      const nextIndex = currentIndex + 1;

      if (nextIndex > lastImageIndex) {
        return prev;
      }

      return {
        ...prev,
        [imageSetKey]: nextIndex,
      };
    });
  };

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200/70 bg-white/90 shadow-[0_10px_24px_rgba(15,23,42,0.05)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_34px_rgba(15,23,42,0.10)] dark:border-slate-700 dark:bg-slate-950/90 dark:hover:shadow-[0_18px_40px_rgba(0,0,0,0.38)]">
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpen(item)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onOpen(item);
          }
        }}
        className="cursor-pointer"
      >
        <div className="relative aspect-[0.82] overflow-hidden bg-slate-100 dark:bg-slate-900">
          {activeImageUrl ? (
            <>
              <img
                src={activeImageUrl}
                alt=""
                aria-hidden="true"
                loading="lazy"
                onError={handleImageError}
                className="absolute inset-0 h-full w-full scale-110 object-cover blur-2xl opacity-65"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-white/12 via-transparent to-black/18 dark:from-white/[0.03] dark:to-black/35" />
              <div className="relative z-10 flex h-full w-full items-center justify-center p-2">
                <div className="flex h-full w-full items-center justify-center rounded-[16px] border border-white/20 bg-white/12 p-2 backdrop-blur-lg dark:border-white/10 dark:bg-white/[0.05]">
                  <img
                    src={activeImageUrl}
                    alt={item.title}
                    loading="lazy"
                    onError={handleImageError}
                    className="max-h-full max-w-full object-contain transition duration-500 group-hover:scale-[1.03]"
                  />
                </div>
              </div>
            </>
          ) : pdfAsset ? (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950 text-white">
              <div className="rounded-[16px] border border-white/12 bg-white/10 px-3 py-5 text-center backdrop-blur-lg">
                <div className="text-lg font-semibold">PDF</div>
                <div className="mt-1 text-[10px] text-white/75">
                  Document
                </div>
              </div>
            </div>
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 via-white to-slate-200 dark:from-slate-900 dark:via-slate-950 dark:to-slate-800">
              <div className="flex h-14 w-12 items-center justify-center rounded-[14px] bg-white text-lg font-bold text-slate-700 shadow-[0_12px_24px_rgba(15,23,42,0.10)] dark:bg-white/10 dark:text-white">
                {(item.title || "R").slice(0, 1).toUpperCase()}
              </div>
            </div>
          )}

          <div className="absolute left-2 top-2 z-20">
            <span className="rounded-full bg-slate-900/90 px-2 py-1 text-[9px] font-medium text-white shadow-[0_8px_20px_rgba(15,23,42,0.22)] dark:bg-indigo-600/90">
              {item.displayType}
            </span>
          </div>

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onToggleSave(item);
            }}
            disabled={saveBusy}
            className={`absolute right-2 top-2 z-20 inline-flex h-7 w-7 items-center justify-center rounded-full border backdrop-blur-lg transition ${
              isSaved
                ? "border-indigo-500 bg-indigo-600 text-white shadow-[0_8px_18px_rgba(99,102,241,0.30)]"
                : "border-white/20 bg-black/28 text-white hover:bg-black/40"
            } disabled:cursor-not-allowed disabled:opacity-70`}
          >
            <BookmarkIcon active={isSaved} />
          </button>
        </div>

        <div className="space-y-2 p-2.5">
          <h3 className="line-clamp-2 text-[11px] font-semibold leading-4 text-slate-900 dark:text-white sm:text-xs">
            {item.title || "Untitled content"}
          </h3>

          <div className="flex items-center justify-between gap-2">
            {item.author?.username ? (
              <button
                type="button"
                onClick={handleCreatorOpen}
                className="truncate text-left text-[10px] font-medium text-indigo-600 transition hover:underline dark:text-indigo-400"
              >
                {item.author?.name || "Reader User"}
              </button>
            ) : (
              <span className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                {item.author?.name || "Reader User"}
              </span>
            )}

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                triggerPulse(setLikePulse);
                onToggleLike(item);
              }}
              disabled={likeBusy}
              className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-medium transition-all duration-200 ${
                isLiked
                  ? "bg-rose-50 text-rose-600 shadow-[0_6px_16px_rgba(244,63,94,0.16)] dark:bg-rose-500/10 dark:text-rose-300"
                  : "bg-slate-100 text-slate-600 dark:bg-slate-900 dark:text-slate-300"
              } ${likePulse ? "scale-110" : "scale-100"} disabled:cursor-not-allowed disabled:opacity-70`}
            >
              <HeartIcon active={isLiked} pulse={likePulse} />
              <span>{likesCount}</span>
            </button>
          </div>

          {showFollowButton ? (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                triggerPulse(setFollowPulse);
                onToggleFollow(item);
              }}
              disabled={followBusy}
              className={`w-full rounded-full px-3 py-2 text-[10px] font-medium transition-all duration-200 ${
                isFollowingAuthor
                  ? "border border-slate-200 bg-white/80 text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]"
                  : "bg-slate-900 text-white shadow-[0_8px_18px_rgba(15,23,42,0.18)] hover:opacity-90 dark:bg-white dark:text-slate-900"
              } ${followPulse ? "scale-[1.03]" : "scale-100"} disabled:cursor-not-allowed disabled:opacity-70`}
            >
              {isFollowingAuthor ? "Following" : "Follow"}
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
};

export default CompactFeedCard;
