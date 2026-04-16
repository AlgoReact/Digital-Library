import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import CompactFeedCard from "../components/content/CompactFeedCard";
import { useAuth } from "../context/AuthContext";
import usePageTitle from "../hooks/usePageTitle";
import {
  fetchContentItemsByIds,
  fetchFollowingFeedContent,
  fetchPublicPublishedContent,
  fetchSavedContentIds,
  likeContentItem,
  saveContentItem,
  unlikeContentItem,
  unsaveContentItem,
} from "../lib/content";
import {
  fetchFollowingCreatorIdSet,
  followCreator,
  unfollowCreator,
} from "../lib/profile";
import { getActiveReadingProgressEntries } from "../lib/readingProgress";

const FEED_TABS = ["Trending", "Following"];

const formatRecentTime = (value) => {
  if (!value) return "Recently";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently";

  return date.toLocaleDateString([], {
    month: "short",
    day: "numeric",
  });
};

const normalizeFeedCategory = (item) => {
  const raw = String(
    item?.displayType || item?.contentType || item?.uploadType || ""
  ).toLowerCase();

  if (raw.includes("note")) return "Notes";
  if (raw.includes("book")) return "Books";
  if (raw.includes("shayari")) return "Shayari";
  if (raw.includes("thought")) return "Thoughts";
  if (raw.includes("story")) return "Stories";

  return item?.displayType || "Trending";
};

const patchLikeInItems = (items, itemId, updater) =>
  items.map((entry) => {
    if (entry.id !== itemId) return entry;

    return {
      ...entry,
      social: {
        likesCount: entry.social?.likesCount || 0,
        isLiked: !!entry.social?.isLiked,
        ...updater(entry),
      },
    };
  });

const SectionShell = ({
  eyebrow,
  title,
  description,
  actionLabel,
  onAction,
  children,
}) => (
  <section className="rounded-[30px] border border-slate-200/70 bg-white/88 p-5 shadow-[0_12px_32px_rgba(15,23,42,0.05)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_14px_44px_rgba(0,0,0,0.35)]">
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400">
            {eyebrow}
          </p>
        ) : null}
        <h2 className="mt-2 text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
          {title}
        </h2>
        {description ? (
          <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-400">
            {description}
          </p>
        ) : null}
      </div>

      {actionLabel ? (
        <button
          type="button"
          onClick={onAction}
          className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>

    {children}
  </section>
);

const EmptyInlineState = ({ title, description, actionLabel, onAction }) => (
  <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50/80 p-6 text-center dark:border-slate-700 dark:bg-slate-950/60">
    <p className="text-base font-semibold text-slate-900 dark:text-white">
      {title}
    </p>
    <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">
      {description}
    </p>
    {actionLabel ? (
      <button
        type="button"
        onClick={onAction}
        className="mt-5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-medium text-white shadow-[0_8px_25px_rgba(99,102,241,0.35)] transition hover:scale-[1.02]"
      >
        {actionLabel}
      </button>
    ) : null}
  </div>
);

const SpotlightHero = ({ item, followedCount, onOpen, onExplore }) => {
  if (!item) return null;

  const imageUrl =
    item.coverImageUrl ||
    item.coverImage?.previewUrl ||
    item.files?.find((file) =>
      String(file?.type || "").toLowerCase().startsWith("image/")
    )?.previewUrl ||
    "";

  const progressPercent = item.readingProgress?.percent || 0;
  const showResume = progressPercent >= 5;

  return (
    <section className="overflow-hidden rounded-[34px] border border-slate-200/70 bg-white/90 shadow-[0_18px_48px_rgba(15,23,42,0.06)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_18px_60px_rgba(0,0,0,0.40)]">
      <div className="relative min-h-[360px] overflow-hidden">
        {imageUrl ? (
          <>
            <img
              src={imageUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full scale-110 object-cover blur-3xl opacity-65"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-white/35 via-white/10 to-white/80 dark:from-black/30 dark:via-black/10 dark:to-slate-950/80" />
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-slate-100 via-white to-slate-200 dark:from-slate-950 dark:via-[#09111a] dark:to-[#071019]" />
        )}

        <div className="relative z-10 grid gap-8 p-6 lg:grid-cols-[300px_minmax(0,1fr)] lg:p-8">
          <div className="flex items-center justify-center">
            <div className="flex h-[300px] w-full max-w-[230px] items-center justify-center rounded-[30px] border border-white/30 bg-white/14 p-4 shadow-[0_24px_60px_rgba(15,23,42,0.18)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.05] dark:shadow-[0_28px_70px_rgba(0,0,0,0.42)]">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={item.title}
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <div className="flex h-20 w-16 items-center justify-center rounded-[20px] bg-white text-2xl font-bold text-slate-700 shadow-[0_14px_30px_rgba(15,23,42,0.10)] dark:bg-white/10 dark:text-white">
                  {(item.title || "R").slice(0, 1).toUpperCase()}
                </div>
              )}
            </div>
          </div>

          <div className="flex min-w-0 flex-col justify-center">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white dark:bg-indigo-600">
                Spotlight
              </span>
              <span className="rounded-full border border-slate-200/70 bg-white/70 px-3 py-1 text-xs font-medium text-slate-700 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300">
                {item.displayType || "Content"}
              </span>
              <span className="rounded-full border border-slate-200/70 bg-white/70 px-3 py-1 text-xs font-medium text-slate-700 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300">
                {followedCount} followed creator(s)
              </span>
              {showResume ? (
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
                  Resume at {progressPercent}%
                </span>
              ) : null}
            </div>

            <p className="mt-5 text-sm font-medium text-indigo-600 dark:text-indigo-400">
              {showResume ? "Continue where you left off" : "Curated for you"}
            </p>

            <h1 className="mt-2 max-w-4xl text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              {item.title || "Untitled content"}
            </h1>

            <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-400 sm:text-base">
              {item.subtitle ||
                item.snippet ||
                "Discover premium reading experiences built around the content you care about."}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
              <span>{item.author?.name || item.author?.username || "Creator"}</span>
              <span>•</span>
              <span>{item.language || "English"}</span>
              <span>•</span>
              <span>
                {item.mode === "write"
                  ? item.stats?.readTime || "1 min"
                  : `${item.files?.length || 0} file(s)`}
              </span>
            </div>

            {showResume ? (
              <div className="mt-6 max-w-md">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span>Reading progress</span>
                  <span>{progressPercent}%</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-600"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            ) : null}

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onOpen(item)}
                className="rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-medium text-white shadow-[0_10px_26px_rgba(99,102,241,0.35)] transition hover:scale-[1.02]"
              >
                {showResume ? "Resume reading" : "Open spotlight"}
              </button>

              <button
                type="button"
                onClick={onExplore}
                className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]"
              >
                Explore more
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const ContinueReadingCard = ({ item, onOpen }) => {
  const progressPercent = item.readingProgress?.percent || 0;
  const imageUrl =
    item.coverImageUrl ||
    item.coverImage?.previewUrl ||
    item.readingProgress?.coverImageUrl ||
    "";

  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      className="group w-full overflow-hidden rounded-[26px] border border-slate-200/70 bg-white/90 text-left shadow-[0_12px_28px_rgba(15,23,42,0.05)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_38px_rgba(15,23,42,0.10)] dark:border-white/10 dark:bg-white/[0.04] dark:hover:shadow-[0_18px_44px_rgba(0,0,0,0.38)]"
    >
      <div className="grid gap-0 sm:grid-cols-[120px_minmax(0,1fr)]">
        <div className="relative h-32 overflow-hidden bg-slate-100 dark:bg-slate-900 sm:h-full">
          {imageUrl ? (
            <>
              <img
                src={imageUrl}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full scale-110 object-cover blur-2xl opacity-65"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-white/15 via-transparent to-black/18 dark:from-white/[0.03] dark:to-black/35" />
              <div className="relative z-10 flex h-full w-full items-center justify-center p-3">
                <div className="flex h-full w-full items-center justify-center rounded-[18px] border border-white/25 bg-white/12 p-2 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.05]">
                  <img
                    src={imageUrl}
                    alt={item.title}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 via-white to-slate-200 dark:from-slate-900 dark:via-slate-950 dark:to-slate-800">
              <div className="flex h-14 w-12 items-center justify-center rounded-[14px] bg-white text-lg font-bold text-slate-700 shadow-[0_12px_24px_rgba(15,23,42,0.10)] dark:bg-white/10 dark:text-white">
                {(item.title || "R").slice(0, 1).toUpperCase()}
              </div>
            </div>
          )}
        </div>

        <div className="p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-medium text-slate-700 dark:bg-white/10 dark:text-slate-300">
              Continue reading
            </span>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
              {progressPercent}%
            </span>
          </div>

          <h3 className="mt-3 line-clamp-2 text-sm font-semibold text-slate-900 dark:text-white">
            {item.title || "Untitled content"}
          </h3>

          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {item.author?.name || item.author?.username || item.readingProgress?.authorName || "Creator"} • Updated{" "}
            {formatRecentTime(item.readingProgress?.updatedAt)}
          </p>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <p className="mt-3 text-xs font-medium text-indigo-600 dark:text-indigo-400">
            Resume from where you stopped
          </p>
        </div>
      </div>
    </button>
  );
};

const Home = ({
  searchQuery = "",
  selectedCategory = "Trending",
  selectedLanguage = "English",
  sortBy = "Trending",
}) => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  usePageTitle("Home");

  const [activeFeedTab, setActiveFeedTab] = useState("Trending");
  const [trendingItems, setTrendingItems] = useState([]);
  const [followingItems, setFollowingItems] = useState([]);
  const [continueItems, setContinueItems] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [followedCreatorIds, setFollowedCreatorIds] = useState([]);
  const [loadingItems, setLoadingItems] = useState(true);
  const [message, setMessage] = useState("");
  const [busySaveId, setBusySaveId] = useState("");
  const [likeBusyId, setLikeBusyId] = useState("");
  const [followBusyCreatorId, setFollowBusyCreatorId] = useState("");

  useEffect(() => {
    if (authLoading) return;

    let active = true;

    const loadFeeds = async () => {
      setLoadingItems(true);

      try {
        const progressEntries = getActiveReadingProgressEntries();
        const progressIds = progressEntries.map((entry) => entry.contentId);

        const [publicItems, followedFeed, ids, followedCreatorSet, resumedItems] =
          await Promise.all([
            fetchPublicPublishedContent({
              limit: 40,
              currentUser: user || null,
            }),
            user?.id
              ? fetchFollowingFeedContent({
                  userId: user.id,
                  limit: 24,
                  currentUser: user || null,
                })
              : Promise.resolve([]),
            user?.id ? fetchSavedContentIds(user.id) : Promise.resolve([]),
            user?.id
              ? fetchFollowingCreatorIdSet(user.id)
              : Promise.resolve(new Set()),
            progressIds.length
              ? fetchContentItemsByIds({
                  contentIds: progressIds,
                  currentUser: user || null,
                })
              : Promise.resolve([]),
          ]);

        if (!active) return;

        const progressMap = new Map(
          progressEntries.map((entry) => [entry.contentId, entry])
        );

        const enrichedContinueItems = resumedItems.map((item) => ({
          ...item,
          readingProgress: progressMap.get(item.id) || null,
        }));

        setTrendingItems(publicItems);
        setFollowingItems(followedFeed);
        setSavedIds(ids);
        setFollowedCreatorIds(Array.from(followedCreatorSet));
        setContinueItems(enrichedContinueItems);
      } catch (error) {
        console.error("Home feed load failed:", error);
      } finally {
        if (active) {
          setLoadingItems(false);
        }
      }
    };

    void loadFeeds();

    return () => {
      active = false;
    };
  }, [authLoading, user]);

  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      setMessage("");
    }, 1800);

    return () => clearTimeout(timer);
  }, [message]);

  const applyFiltersAndSort = useCallback((items = []) => {
    const query = String(searchQuery || "").toLowerCase().trim();

    let nextItems = [...items];

    if (selectedCategory && selectedCategory !== "Trending") {
      nextItems = nextItems.filter(
        (item) => normalizeFeedCategory(item) === selectedCategory
      );
    }

    if (selectedLanguage && selectedLanguage !== "All") {
      nextItems = nextItems.filter(
        (item) =>
          String(item.language || "").toLowerCase() ===
          String(selectedLanguage).toLowerCase()
      );
    }

    if (query) {
      nextItems = nextItems.filter((item) => {
        const haystack = [
          item.title,
          item.subtitle,
          item.snippet,
          item.displayType,
          item.language,
          item.author?.name,
          item.author?.username,
          ...(item.tags || []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return haystack.includes(query);
      });
    }

    if (sortBy === "Oldest") {
      nextItems.sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
    } else if (sortBy === "A-Z") {
      nextItems.sort((a, b) => String(a.title).localeCompare(String(b.title)));
    } else {
      nextItems.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    return nextItems;
  }, [searchQuery, selectedCategory, selectedLanguage, sortBy]);

  const filteredTrendingItems = useMemo(
    () => applyFiltersAndSort(trendingItems),
    [trendingItems, applyFiltersAndSort]
  );

  const filteredFollowingItems = useMemo(
    () => applyFiltersAndSort(followingItems),
    [followingItems, applyFiltersAndSort]
  );

  const languageFilteredTrending = useMemo(() => {
    if (selectedLanguage && selectedLanguage !== "All") {
      return trendingItems.filter(
        (item) =>
          String(item.language || "").toLowerCase() ===
          String(selectedLanguage).toLowerCase()
      );
    }

    return trendingItems;
  }, [trendingItems, selectedLanguage]);

  const freshThisWeek = useMemo(() => {
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;

    return languageFilteredTrending
      .filter((item) => {
        const createdAt = new Date(item.createdAt).getTime();
        return createdAt >= sevenDaysAgo;
      })
      .slice(0, 6);
  }, [languageFilteredTrending]);

  const notesDrops = useMemo(() => {
    return languageFilteredTrending
      .filter((item) => normalizeFeedCategory(item) === "Notes")
      .slice(0, 6);
  }, [languageFilteredTrending]);

  const storyAndThoughts = useMemo(() => {
    return languageFilteredTrending
      .filter((item) => {
        const category = normalizeFeedCategory(item);
        return category === "Stories" || category === "Thoughts";
      })
      .slice(0, 6);
  }, [languageFilteredTrending]);

  const spotlightItem = useMemo(() => {
    return (
      continueItems[0] ||
      filteredFollowingItems[0] ||
      freshThisWeek[0] ||
      filteredTrendingItems[0] ||
      null
    );
  }, [continueItems, filteredFollowingItems, freshThisWeek, filteredTrendingItems]);

  const showCuratedHome =
    activeFeedTab === "Trending" &&
    !String(searchQuery || "").trim() &&
    selectedCategory === "Trending" &&
    sortBy === "Trending";

  const activeGridItems = activeFeedTab === "Following"
    ? filteredFollowingItems
    : filteredTrendingItems;

  const handleOpen = (item) => {
    navigate(`/reader/${item.id}`, {
      state: {
        publishedItem: item,
        source:
          activeFeedTab === "Following"
            ? "home-following-feed"
            : "home-spotlight-feed",
      },
    });
  };

  const handleToggleSave = async (item) => {
    if (!user?.id) {
      navigate("/login", {
        state: {
          from: { pathname: "/" },
        },
      });
      return;
    }

    if (busySaveId) return;

    const alreadySaved = savedIds.includes(item.id);
    setBusySaveId(item.id);

    try {
      if (alreadySaved) {
        await unsaveContentItem(user.id, item.id);
        setSavedIds((prev) => prev.filter((savedId) => savedId !== item.id));
        setMessage("Removed from saved.");
      } else {
        await saveContentItem(user.id, item.id);
        setSavedIds((prev) =>
          prev.includes(item.id) ? prev : [item.id, ...prev]
        );
        setMessage("Saved.");
      }
    } catch (error) {
      console.error("Card save toggle failed:", error);
      setMessage("Save action failed.");
    } finally {
      setBusySaveId("");
    }
  };

  const handleToggleLike = async (item) => {
    if (!user?.id) {
      navigate("/login", {
        state: {
          from: { pathname: "/" },
        },
      });
      return;
    }

    if (!item?.id || likeBusyId) return;

    const wasLiked = !!item.social?.isLiked;
    const previousCount = item.social?.likesCount || 0;

    setLikeBusyId(item.id);

    const optimisticUpdater = () => ({
      isLiked: !wasLiked,
      likesCount: wasLiked
        ? Math.max(0, previousCount - 1)
        : previousCount + 1,
    });

    setTrendingItems((prev) => patchLikeInItems(prev, item.id, optimisticUpdater));
    setFollowingItems((prev) => patchLikeInItems(prev, item.id, optimisticUpdater));

    try {
      if (wasLiked) {
        await unlikeContentItem(user.id, item.id);
      } else {
        await likeContentItem(user.id, item.id);
      }
    } catch (error) {
      console.error("Like toggle failed:", error);

      const revertUpdater = () => ({
        isLiked: wasLiked,
        likesCount: previousCount,
      });

      setTrendingItems((prev) => patchLikeInItems(prev, item.id, revertUpdater));
      setFollowingItems((prev) => patchLikeInItems(prev, item.id, revertUpdater));
    } finally {
      setLikeBusyId("");
    }
  };

  const handleToggleFollow = async (item) => {
    if (!item?.authorId) return;

    if (!user?.id) {
      navigate("/login", {
        state: {
          from: { pathname: "/" },
        },
      });
      return;
    }

    if (user.id === item.authorId || followBusyCreatorId) return;

    const creatorId = item.authorId;
    const wasFollowing = followedCreatorIds.includes(creatorId);

    setFollowBusyCreatorId(creatorId);

    try {
      if (wasFollowing) {
        await unfollowCreator({
          viewerId: user.id,
          creatorId,
        });

        setFollowedCreatorIds((prev) => prev.filter((id) => id !== creatorId));
        setFollowingItems((prev) =>
          prev.filter((entry) => entry.authorId !== creatorId)
        );
      } else {
        await followCreator({
          viewerId: user.id,
          creatorId,
        });

        setFollowedCreatorIds((prev) =>
          prev.includes(creatorId) ? prev : [...prev, creatorId]
        );

        const creatorItemsFromTrending = trendingItems.filter(
          (entry) => entry.authorId === creatorId
        );

        if (creatorItemsFromTrending.length > 0) {
          setFollowingItems((prev) => {
            const existingIds = new Set(prev.map((entry) => entry.id));
            const toAdd = creatorItemsFromTrending.filter(
              (entry) => !existingIds.has(entry.id)
            );
            return [...toAdd, ...prev];
          });
        }
      }
    } catch (error) {
      console.error("Follow toggle failed:", error);
    } finally {
      setFollowBusyCreatorId("");
    }
  };

  if (loadingItems) {
    return (
      <div className="space-y-6">
        <section className="rounded-[30px] border border-slate-200/70 bg-white/88 p-5 shadow-[0_12px_32px_rgba(15,23,42,0.05)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04]">
          <div className="h-6 w-28 animate-pulse rounded-full bg-slate-200 dark:bg-white/10" />
          <div className="mt-4 h-10 w-72 animate-pulse rounded-2xl bg-slate-200 dark:bg-white/10" />
          <div className="mt-3 h-4 w-full max-w-2xl animate-pulse rounded bg-slate-200 dark:bg-white/10" />
          <div className="mt-8 grid grid-cols-3 gap-2">
            {Array.from({ length: 9 }).map((_, index) => (
              <div
                key={index}
                className="aspect-[0.82] animate-pulse rounded-2xl border border-slate-200/70 bg-slate-100 dark:border-slate-700 dark:bg-slate-900"
              />
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="rounded-[30px] border border-slate-200/70 bg-white/88 p-5 shadow-[0_12px_32px_rgba(15,23,42,0.05)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_14px_44px_rgba(0,0,0,0.35)]">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400">
          Premium home
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          Read beautifully. Come back intelligently.
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-400 sm:text-base">
          Spotlight discovery, continue reading, followed creators, and smart content sections — all from one refined home experience.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {FEED_TABS.map((tab) => {
            const active = activeFeedTab === tab;

            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveFeedTab(tab)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-[0_8px_20px_rgba(99,102,241,0.35)]"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:bg-white/[0.08]"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {message ? (
          <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
            {message}
          </div>
        ) : null}
      </section>

      {activeFeedTab === "Following" ? (
        filteredFollowingItems.length > 0 ? (
          <SectionShell
            eyebrow="Following"
            title="Latest from creators you follow"
            description="A focused feed from the people you chose to keep up with."
          >
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3 xl:grid-cols-4 2xl:grid-cols-5">
              {filteredFollowingItems.map((item) => (
                <CompactFeedCard
                  key={item.id}
                  item={item}
                  isSaved={savedIds.includes(item.id)}
                  onOpen={handleOpen}
                  onToggleSave={handleToggleSave}
                  onToggleLike={handleToggleLike}
                  onToggleFollow={handleToggleFollow}
                  isFollowingAuthor={followedCreatorIds.includes(item.authorId)}
                  showFollowButton={!!item.authorId && item.authorId !== user?.id}
                  saveBusy={busySaveId === item.id}
                  likeBusy={likeBusyId === item.id}
                  followBusy={followBusyCreatorId === item.authorId}
                />
              ))}
            </div>
          </SectionShell>
        ) : (
          <EmptyInlineState
            title={
              user?.id
                ? "You are not following any creators yet"
                : "Login to see your following feed"
            }
            description={
              user?.id
                ? "Follow creators from cards or creator pages and their latest work will show up here."
                : "Sign in to build a personalized following feed."
            }
            actionLabel={user?.id ? "Explore creators" : "Go to login"}
            onAction={() =>
              user?.id
                ? navigate("/explore")
                : navigate("/login", { state: { from: { pathname: "/" } } })
            }
          />
        )
      ) : showCuratedHome ? (
        <>
          <SpotlightHero
            item={spotlightItem}
            followedCount={followedCreatorIds.length}
            onOpen={handleOpen}
            onExplore={() => navigate("/explore")}
          />

          {continueItems.length > 0 ? (
            <SectionShell
              eyebrow="Resume"
              title="Continue reading"
              description="Jump back into what you were already exploring."
            >
              <div className="grid gap-4 xl:grid-cols-2">
                {continueItems.slice(0, 4).map((item) => (
                  <ContinueReadingCard
                    key={item.id}
                    item={item}
                    onOpen={handleOpen}
                  />
                ))}
              </div>
            </SectionShell>
          ) : null}

          {followingItems.length > 0 ? (
            <SectionShell
              eyebrow="Following"
              title="From creators you follow"
              description="Fresh drops from people you already care about."
              actionLabel="View all"
              onAction={() => setActiveFeedTab("Following")}
            >
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3 xl:grid-cols-4 2xl:grid-cols-5">
                {followingItems.slice(0, 5).map((item) => (
                  <CompactFeedCard
                    key={item.id}
                    item={item}
                    isSaved={savedIds.includes(item.id)}
                    onOpen={handleOpen}
                    onToggleSave={handleToggleSave}
                    onToggleLike={handleToggleLike}
                    onToggleFollow={handleToggleFollow}
                    isFollowingAuthor={followedCreatorIds.includes(item.authorId)}
                    showFollowButton={!!item.authorId && item.authorId !== user?.id}
                    saveBusy={busySaveId === item.id}
                    likeBusy={likeBusyId === item.id}
                    followBusy={followBusyCreatorId === item.authorId}
                  />
                ))}
              </div>
            </SectionShell>
          ) : null}

          {filteredTrendingItems.length > 0 ? (
            <SectionShell
              eyebrow="Trending"
              title="Trending now"
              description="The strongest public picks on the platform right now."
            >
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3 xl:grid-cols-4 2xl:grid-cols-5">
                {filteredTrendingItems.slice(0, 5).map((item) => (
                  <CompactFeedCard
                    key={item.id}
                    item={item}
                    isSaved={savedIds.includes(item.id)}
                    onOpen={handleOpen}
                    onToggleSave={handleToggleSave}
                    onToggleLike={handleToggleLike}
                    onToggleFollow={handleToggleFollow}
                    isFollowingAuthor={followedCreatorIds.includes(item.authorId)}
                    showFollowButton={!!item.authorId && item.authorId !== user?.id}
                    saveBusy={busySaveId === item.id}
                    likeBusy={likeBusyId === item.id}
                    followBusy={followBusyCreatorId === item.authorId}
                  />
                ))}
              </div>
            </SectionShell>
          ) : null}

          {freshThisWeek.length > 0 ? (
            <SectionShell
              eyebrow="Fresh"
              title="Fresh this week"
              description="New public uploads from the last 7 days."
            >
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3 xl:grid-cols-4 2xl:grid-cols-5">
                {freshThisWeek.map((item) => (
                  <CompactFeedCard
                    key={item.id}
                    item={item}
                    isSaved={savedIds.includes(item.id)}
                    onOpen={handleOpen}
                    onToggleSave={handleToggleSave}
                    onToggleLike={handleToggleLike}
                    onToggleFollow={handleToggleFollow}
                    isFollowingAuthor={followedCreatorIds.includes(item.authorId)}
                    showFollowButton={!!item.authorId && item.authorId !== user?.id}
                    saveBusy={busySaveId === item.id}
                    likeBusy={likeBusyId === item.id}
                    followBusy={followBusyCreatorId === item.authorId}
                  />
                ))}
              </div>
            </SectionShell>
          ) : null}

          {notesDrops.length > 0 ? (
            <SectionShell
              eyebrow="Notes"
              title="New in notes"
              description="Fast, useful, idea-first reading material."
            >
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3 xl:grid-cols-4 2xl:grid-cols-5">
                {notesDrops.map((item) => (
                  <CompactFeedCard
                    key={item.id}
                    item={item}
                    isSaved={savedIds.includes(item.id)}
                    onOpen={handleOpen}
                    onToggleSave={handleToggleSave}
                    onToggleLike={handleToggleLike}
                    onToggleFollow={handleToggleFollow}
                    isFollowingAuthor={followedCreatorIds.includes(item.authorId)}
                    showFollowButton={!!item.authorId && item.authorId !== user?.id}
                    saveBusy={busySaveId === item.id}
                    likeBusy={likeBusyId === item.id}
                    followBusy={followBusyCreatorId === item.authorId}
                  />
                ))}
              </div>
            </SectionShell>
          ) : null}

          {storyAndThoughts.length > 0 ? (
            <SectionShell
              eyebrow="Curated"
              title="Stories & thoughts"
              description="Narrative and reflective reads worth slowing down for."
            >
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3 xl:grid-cols-4 2xl:grid-cols-5">
                {storyAndThoughts.map((item) => (
                  <CompactFeedCard
                    key={item.id}
                    item={item}
                    isSaved={savedIds.includes(item.id)}
                    onOpen={handleOpen}
                    onToggleSave={handleToggleSave}
                    onToggleLike={handleToggleLike}
                    onToggleFollow={handleToggleFollow}
                    isFollowingAuthor={followedCreatorIds.includes(item.authorId)}
                    showFollowButton={!!item.authorId && item.authorId !== user?.id}
                    saveBusy={busySaveId === item.id}
                    likeBusy={likeBusyId === item.id}
                    followBusy={followBusyCreatorId === item.authorId}
                  />
                ))}
              </div>
            </SectionShell>
          ) : null}
        </>
      ) : activeGridItems.length > 0 ? (
        <SectionShell
          eyebrow={activeFeedTab === "Following" ? "Following" : "Filtered view"}
          title={activeFeedTab === "Following" ? "Following feed" : "Filtered results"}
          description="When you search, sort, or narrow by category, home switches to a focused result grid."
        >
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 xl:grid-cols-4 2xl:grid-cols-5">
            {activeGridItems.map((item) => (
              <CompactFeedCard
                key={item.id}
                item={item}
                isSaved={savedIds.includes(item.id)}
                onOpen={handleOpen}
                onToggleSave={handleToggleSave}
                onToggleLike={handleToggleLike}
                onToggleFollow={handleToggleFollow}
                isFollowingAuthor={followedCreatorIds.includes(item.authorId)}
                showFollowButton={!!item.authorId && item.authorId !== user?.id}
                saveBusy={busySaveId === item.id}
                likeBusy={likeBusyId === item.id}
                followBusy={followBusyCreatorId === item.authorId}
              />
            ))}
          </div>
        </SectionShell>
      ) : (
        <EmptyInlineState
          title="No content found"
          description="Try changing your search, category, language, or sort settings."
        />
      )}
    </div>
  );
};

export default Home;
