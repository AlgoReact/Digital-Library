import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import CompactFeedCard from "../components/content/CompactFeedCard";
import { useAuth } from "../context/AuthContext";
import usePageTitle from "../hooks/usePageTitle";
import {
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

const EmptyStateCard = ({ title, description }) => (
  <section className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50/80 p-6 text-center dark:border-slate-700 dark:bg-slate-950/60">
    <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
      {title}
    </h2>
    <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">
      {description}
    </p>
  </section>
);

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

const Explore = ({
  searchQuery = "",
  selectedCategory = "Trending",
  selectedLanguage = "English",
  sortBy = "Trending",
}) => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  usePageTitle("Explore");

  const [items, setItems] = useState([]);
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

    const loadFeed = async () => {
      setLoadingItems(true);

      try {
        const [publicItems, ids, followedCreatorSet] = await Promise.all([
          fetchPublicPublishedContent({
            limit: 24,
            currentUser: user || null,
          }),
          user?.id ? fetchSavedContentIds(user.id) : Promise.resolve([]),
          user?.id
            ? fetchFollowingCreatorIdSet(user.id)
            : Promise.resolve(new Set()),
        ]);

        if (!active) return;
        setItems(publicItems);
        setSavedIds(ids);
        setFollowedCreatorIds(Array.from(followedCreatorSet));
      } catch (error) {
        console.error("Explore feed load failed:", error);
        if (active) {
          setMessage("Explore feed load nahi ho paayi.");
        }
      } finally {
        if (active) {
          setLoadingItems(false);
        }
      }
    };

    void loadFeed();

    return () => {
      active = false;
    };
  }, [authLoading, user?.id]);

  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      setMessage("");
    }, 1800);

    return () => clearTimeout(timer);
  }, [message]);

  const filteredItems = useMemo(() => {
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
  }, [items, searchQuery, selectedCategory, selectedLanguage, sortBy]);

  const handleOpen = (item) => {
    navigate(`/reader/${item.id}`, {
      state: {
        publishedItem: item,
        source: "explore-feed",
      },
    });
  };

  const handleToggleSave = async (item) => {
    if (!user?.id) {
      navigate("/login", {
        state: {
          from: { pathname: "/explore" },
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
      console.error("Explore save toggle failed:", error);
      setMessage("Save action failed.");
    } finally {
      setBusySaveId("");
    }
  };

  const handleToggleLike = async (item) => {
    if (!user?.id) {
      navigate("/login", {
        state: {
          from: { pathname: "/explore" },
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

    setItems((prev) => patchLikeInItems(prev, item.id, optimisticUpdater));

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

      setItems((prev) => patchLikeInItems(prev, item.id, revertUpdater));
     
    } finally {
      setLikeBusyId("");
    }
  };

  const handleToggleFollow = async (item) => {
    if (!item?.authorId) return;

    if (!user?.id) {
      navigate("/login", {
        state: {
          from: { pathname: "/explore" },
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
        
      } else {
        await followCreator({
          viewerId: user.id,
          creatorId,
        });

        setFollowedCreatorIds((prev) =>
          prev.includes(creatorId) ? prev : [...prev, creatorId]
        );
       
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
        <section className="rounded-[28px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_15px_40px_rgba(15,23,42,0.05)] backdrop-blur-2xl dark:border-slate-700 dark:bg-slate-950/90">
          <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
            Discovery
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Explore
          </h1>
          <div className="mt-5 grid grid-cols-3 gap-2">
            {Array.from({ length: 12 }).map((_, index) => (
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
    <div className="space-y-6">
      <section className="rounded-[28px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_15px_40px_rgba(15,23,42,0.05)] backdrop-blur-2xl dark:border-slate-700 dark:bg-slate-950/90 dark:shadow-[0_15px_60px_rgba(0,0,0,0.40)]">
        <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
          Discovery
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Explore
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-400">
          Compact discovery grid. Mobile par bhi 3 cards per row dikhengi aur cards se direct creator follow bhi kar sakte ho.
        </p>

        {message ? (
          <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
            {message}
          </div>
        ) : null}
      </section>

      {filteredItems.length > 0 ? (
        <section className="grid grid-cols-3 gap-2.5 sm:gap-3 xl:grid-cols-4 2xl:grid-cols-5">
          {filteredItems.map((item) => (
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
        </section>
      ) : (
        <EmptyStateCard
          title="No content found"
          description="Is category me abhi matching content nahi mila."
        />
      )}
    </div>
  );
};

export default Explore;