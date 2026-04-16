const STORAGE_KEY = "digital-library-reading-progress-v1";

const readStore = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
};

const writeStore = (value) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // ignore localStorage write failures
  }
};

const clampPercent = (value) => {
  const numeric = Number(value || 0);
  if (Number.isNaN(numeric)) return 0;
  return Math.max(0, Math.min(100, Math.round(numeric)));
};

export const saveReadingProgress = ({
  contentId,
  percent,
  title = "",
  authorName = "",
  coverImageUrl = "",
  route = "",
}) => {
  if (!contentId) return;

  const safePercent = clampPercent(percent);

  if (safePercent >= 98) {
    clearReadingProgress(contentId);
    return;
  }

  if (safePercent < 3) return;

  const store = readStore();
  const previous = store[contentId] || {};

  store[contentId] = {
    contentId,
    percent: safePercent,
    title: title || previous.title || "",
    authorName: authorName || previous.authorName || "",
    coverImageUrl: coverImageUrl || previous.coverImageUrl || "",
    route: route || previous.route || "",
    updatedAt: Date.now(),
  };

  writeStore(store);
};

export const clearReadingProgress = (contentId) => {
  if (!contentId) return;

  const store = readStore();
  if (!store[contentId]) return;

  delete store[contentId];
  writeStore(store);
};

export const getActiveReadingProgressEntries = () => {
  const store = readStore();

  return Object.values(store)
    .filter(
      (entry) =>
        entry &&
        entry.contentId &&
        typeof entry.percent === "number" &&
        entry.percent >= 5 &&
        entry.percent < 98
    )
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
};