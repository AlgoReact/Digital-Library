import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import usePageTitle from "../hooks/usePageTitle";
import {
  fetchCreatorFollowerCount,
  fetchPublicCreatorLibraryByUsername,
  followCreator,
  isFollowingCreator,
  unfollowCreator,
} from "../lib/profile";

const formatDate = (value) => {
  if (!value) return "Recently";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently";

  return date.toLocaleDateString([], {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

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

const Badge = ({ children, dark = false }) => (
  <span
    className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-xl ${
      dark
        ? "border-white/15 bg-black/30 text-white"
        : "border-slate-200/70 bg-white/70 text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300"
    }`}
  >
    {children}
  </span>
);

const StatCard = ({ label, value }) => (
  <div className="rounded-2xl border border-slate-200/70 bg-white/80 p-4 shadow-[0_8px_20px_rgba(15,23,42,0.04)] dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_8px_24px_rgba(0,0,0,0.24)]">
    <p className="text-[11px] uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
      {label}
    </p>
    <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
      {value}
    </p>
  </div>
);

const WorkCard = ({ item, onOpen }) => {
  const imageAsset = item.files?.find(isImageFile) || null;
  const pdfAsset = item.files?.find(isPdfFile) || null;
  const coverUrl = item.coverImageUrl || item.coverImage?.previewUrl || "";
  const fallbackImageUrl = imageAsset?.previewUrl || "";
  const mediaUrl = coverUrl || fallbackImageUrl;

  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      className="group overflow-hidden rounded-[26px] border border-slate-200/70 bg-white/90 text-left shadow-[0_12px_28px_rgba(15,23,42,0.05)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_38px_rgba(15,23,42,0.10)] dark:border-white/10 dark:bg-white/[0.04] dark:hover:shadow-[0_18px_44px_rgba(0,0,0,0.38)]"
    >
      <div className="relative aspect-[0.82] overflow-hidden bg-slate-100 dark:bg-slate-900">
        {mediaUrl ? (
          <>
            <img
              src={mediaUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full scale-110 object-cover blur-3xl opacity-65"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-black/20 dark:from-white/[0.04] dark:to-black/35" />

            <div className="relative z-10 flex h-full w-full items-center justify-center p-3">
              <div className="flex h-full w-full items-center justify-center rounded-[20px] border border-white/25 bg-white/12 p-3 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.05]">
                <img
                  src={mediaUrl}
                  alt={item.title}
                  className="max-h-full max-w-full object-contain transition duration-500 group-hover:scale-[1.03]"
                />
              </div>
            </div>
          </>
        ) : pdfAsset ? (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950 text-white">
            <div className="rounded-[16px] border border-white/12 bg-white/10 px-4 py-5 text-center backdrop-blur-lg">
              <div className="text-lg font-semibold">PDF</div>
              <div className="mt-1 text-[10px] text-white/75">
                Document
              </div>
            </div>
          </div>
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 via-white to-slate-200 dark:from-slate-900 dark:via-slate-950 dark:to-slate-800">
            <div className="flex h-16 w-14 items-center justify-center rounded-[18px] bg-white text-lg font-bold text-slate-700 shadow-[0_12px_24px_rgba(15,23,42,0.10)] dark:bg-white/10 dark:text-white">
              {(item.title || "R").slice(0, 1).toUpperCase()}
            </div>
          </div>
        )}

        <div className="absolute left-3 top-3 z-20">
          <Badge dark>{item.displayType || item.category || "Content"}</Badge>
        </div>
      </div>

      <div className="space-y-2 p-4">
        <h3 className="line-clamp-2 text-sm font-semibold text-slate-900 dark:text-white">
          {item.title || "Untitled content"}
        </h3>

        <p className="line-clamp-2 text-xs leading-6 text-slate-500 dark:text-slate-400">
          {item.snippet || item.subtitle || "No preview available yet."}
        </p>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Badge>{item.language || "English"}</Badge>
          <Badge>{formatDate(item.createdAt)}</Badge>
          <Badge>{item.social?.likesCount || 0} likes</Badge>
        </div>
      </div>
    </button>
  );
};

const FeaturedRelease = ({ item, creatorName, onOpen }) => {
  const imageAsset = item.files?.find(isImageFile) || null;
  const coverUrl = item.coverImageUrl || item.coverImage?.previewUrl || "";
  const fallbackImageUrl = imageAsset?.previewUrl || "";
  const mediaUrl = coverUrl || fallbackImageUrl;

  return (
    <section className="overflow-hidden rounded-[32px] border border-slate-200/70 bg-white/90 shadow-[0_16px_40px_rgba(15,23,42,0.06)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_18px_60px_rgba(0,0,0,0.38)]">
      <div className="relative">
        {mediaUrl ? (
          <>
            <img
              src={mediaUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full scale-110 object-cover blur-3xl opacity-60"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-white/35 via-white/10 to-white/85 dark:from-black/30 dark:via-black/10 dark:to-slate-950/80" />
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-slate-100 via-white to-slate-200 dark:from-slate-900 dark:via-slate-950 dark:to-slate-800" />
        )}

        <div className="relative z-10 grid gap-6 p-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:p-8">
          <div className="flex items-center justify-center">
            <div className="flex h-[280px] w-full max-w-[220px] items-center justify-center rounded-[28px] border border-white/30 bg-white/14 p-4 shadow-[0_24px_60px_rgba(15,23,42,0.16)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.05] dark:shadow-[0_26px_70px_rgba(0,0,0,0.42)]">
              {mediaUrl ? (
                <img
                  src={mediaUrl}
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
            <div className="flex flex-wrap items-center gap-2">
              <Badge dark>Featured release</Badge>
              <Badge>{item.displayType || item.category || "Content"}</Badge>
              <Badge>{item.language || "English"}</Badge>
              <Badge>{item.social?.likesCount || 0} likes</Badge>
            </div>

            <p className="mt-5 text-sm font-medium text-indigo-600 dark:text-indigo-400">
              From {creatorName}
            </p>

            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              {item.title || "Untitled content"}
            </h2>

            <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-400 sm:text-base">
              {item.subtitle || item.snippet || "Explore this creator’s latest public release."}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
              <span>{formatDate(item.createdAt)}</span>
              <span>•</span>
              <span>{item.visibility || "Public"}</span>
              <span>•</span>
              <span>
                {item.mode === "write"
                  ? item.stats?.readTime || "1 min"
                  : `${item.files?.length || 0} file(s)`}
              </span>
            </div>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => onOpen(item)}
                className="rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-medium text-white shadow-[0_10px_26px_rgba(99,102,241,0.35)] transition hover:scale-[1.02]"
              >
                Open featured release
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const CreatorProfile = () => {
  const { username } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [creator, setCreator] = useState(null);
  const [items, setItems] = useState([]);
  const [followerCount, setFollowerCount] = useState(0);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);
  const [loadingPage, setLoadingPage] = useState(true);
  const [pageError, setPageError] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  usePageTitle(
    creator?.username ? `@${creator.username}` : "Creator"
  );
  useEffect(() => {
    let active = true;

    const loadPage = async () => {
      setLoadingPage(true);
      setPageError("");

      try {
        const library = await fetchPublicCreatorLibraryByUsername(username);

        if (!active) return;

        if (!library?.creator) {
          setCreator(null);
          setItems([]);
          setPageError("Creator profile not found.");
          return;
        }

        setCreator(library.creator);
        setItems(library.items || []);
      } catch (error) {
        console.error("Creator page load failed:", error);
        if (!active) return;
        setCreator(null);
        setItems([]);
        setPageError(error.message || "Creator page load failed.");
      } finally {
        if (active) {
          setLoadingPage(false);
        }
      }
    };

    void loadPage();

    return () => {
      active = false;
    };
  }, [username]);

  useEffect(() => {
    if (!user?.id || !creator?.id) return;

    if (user.id === creator.id) {
      navigate("/my-content", { replace: true });
    }
  }, [user?.id, creator?.id, navigate]);

  useEffect(() => {
    let active = true;

    const loadFollowState = async () => {
      if (!creator?.id) {
        setFollowerCount(0);
        setIsFollowing(false);
        return;
      }

      try {
        const [followers, following] = await Promise.all([
          fetchCreatorFollowerCount(creator.id),
          user?.id
            ? isFollowingCreator({
                viewerId: user.id,
                creatorId: creator.id,
              })
            : Promise.resolve(false),
        ]);

        if (!active) return;

        setFollowerCount(followers || 0);
        setIsFollowing(!!following);
      } catch (error) {
        console.error("Creator follow state load failed:", error);
      }
    };

    void loadFollowState();

    return () => {
      active = false;
    };
  }, [creator?.id, user?.id]);

  const categoryOptions = useMemo(() => {
    const categories = new Set();

    items.forEach((item) => {
      const category = item.displayType || item.category || "Content";
      if (category) categories.add(category);
    });

    return ["All", ...Array.from(categories)];
  }, [items]);

  const filteredItems = useMemo(() => {
    if (activeCategory === "All") return items;

    return items.filter(
      (item) => (item.displayType || item.category || "Content") === activeCategory
    );
  }, [items, activeCategory]);

  const featuredItem = filteredItems[0] || items[0] || null;
  const otherItems = useMemo(() => {
    const source = activeCategory === "All" ? items : filteredItems;
    if (!source.length) return [];
    return source.slice(featuredItem ? 1 : 0);
  }, [items, filteredItems, activeCategory, featuredItem]);

  const handleToggleFollow = async () => {
    if (!creator?.id) return;

    if (!user?.id) {
      navigate("/login", {
        state: {
          from: { pathname: `/creator/${creator.username}` },
        },
      });
      return;
    }

    if (user.id === creator.id || followBusy) return;

    setFollowBusy(true);

    try {
      if (isFollowing) {
        await unfollowCreator({
          viewerId: user.id,
          creatorId: creator.id,
        });
        setIsFollowing(false);
        setFollowerCount((prev) => Math.max(0, prev - 1));
      } else {
        await followCreator({
          viewerId: user.id,
          creatorId: creator.id,
        });
        setIsFollowing(true);
        setFollowerCount((prev) => prev + 1);
      }
    } catch (error) {
      console.error("Creator follow toggle failed:", error);
    } finally {
      setFollowBusy(false);
    }
  };

  const handleOpenItem = (item) => {
    navigate(`/reader/${item.id}`, {
      state: {
        publishedItem: item,
        source: "creator-page",
      },
    });
  };

  if (loadingPage) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-[28px] border border-slate-200/70 bg-white/85 p-8 text-center shadow-[0_15px_40px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_15px_60px_rgba(0,0,0,0.35)]">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600 dark:border-white/10 dark:border-t-indigo-400" />
          <p className="mt-5 text-sm font-medium text-slate-700 dark:text-slate-200">
            Creator page load ho raha hai...
          </p>
        </div>
      </div>
    );
  }

  if (!creator) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-xl rounded-[28px] border border-slate-200/70 bg-white/85 p-8 text-center shadow-[0_15px_40px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_15px_60px_rgba(0,0,0,0.35)]">
          <p className="text-lg font-semibold text-slate-900 dark:text-white">
            Creator not found
          </p>
          <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">
            {pageError || "This public creator page could not be found."}
          </p>
          <button
            type="button"
            onClick={() => navigate("/explore")}
            className="mt-6 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-medium text-white shadow-[0_8px_25px_rgba(99,102,241,0.35)] transition hover:scale-[1.02]"
          >
            Back to explore
          </button>
        </div>
      </div>
    );
  }

  const creatorName = creator.name || creator.username || "Creator";
  const canFollow = !user?.id || user.id !== creator.id;

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-[34px] border border-slate-200/70 bg-white/90 shadow-[0_16px_42px_rgba(15,23,42,0.06)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_18px_60px_rgba(0,0,0,0.38)]">
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-br from-slate-100 via-white to-slate-200 dark:from-slate-950 dark:via-[#08111b] dark:to-[#071019]" />

          {creator.avatarUrl ? (
            <>
              <img
                src={creator.avatarUrl}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full scale-110 object-cover blur-3xl opacity-30"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-white/35 via-white/12 to-white/85 dark:from-black/25 dark:via-black/10 dark:to-slate-950/82" />
            </>
          ) : null}

          <div className="relative z-10 p-6 lg:p-8">
            <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-center">
              <div className="flex justify-center lg:justify-start">
                <div className="flex h-44 w-44 items-center justify-center overflow-hidden rounded-[34px] border border-white/30 bg-white/18 shadow-[0_24px_60px_rgba(15,23,42,0.16)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.05] dark:shadow-[0_26px_70px_rgba(0,0,0,0.44)]">
                  {creator.avatarUrl ? (
                    <img
                      src={creator.avatarUrl}
                      alt={creatorName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-5xl font-bold text-slate-500 dark:text-slate-300">
                      {(creatorName || "C").slice(0, 1).toUpperCase()}
                    </span>
                  )}
                </div>
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge dark>Creator profile</Badge>
                  <Badge>{items.length} public work(s)</Badge>
                  <Badge>{followerCount} follower(s)</Badge>
                  {creator.location ? <Badge>{creator.location}</Badge> : null}
                </div>

                <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                  {creatorName}
                </h1>

                <p className="mt-2 text-sm font-medium text-indigo-600 dark:text-indigo-400">
                  @{creator.username || "creator"}
                </p>

                <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-400 sm:text-base">
                  {creator.bio ||
                    "Explore public posts, stories, notes, and releases from this creator."}
                </p>

                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  <StatCard label="Followers" value={followerCount} />
                  <StatCard label="Public works" value={items.length} />
                  <StatCard
                    label="Featured type"
                    value={featuredItem?.displayType || "—"}
                  />
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  {canFollow ? (
                    <button
                      type="button"
                      onClick={handleToggleFollow}
                      disabled={followBusy}
                      className={`rounded-full px-5 py-3 text-sm font-medium transition ${
                        isFollowing
                          ? "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]"
                          : "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-[0_10px_26px_rgba(99,102,241,0.35)] hover:scale-[1.02]"
                      } disabled:cursor-not-allowed disabled:opacity-70`}
                    >
                      {followBusy
                        ? "Please wait..."
                        : isFollowing
                        ? "Following"
                        : "Follow creator"}
                    </button>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => navigate("/explore")}
                    className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]"
                  >
                    Back to explore
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {categoryOptions.length > 1 ? (
        <section className="rounded-[28px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)]">
          <div className="flex flex-wrap gap-2">
            {categoryOptions.map((category) => {
              const active = activeCategory === category;

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-[0_8px_20px_rgba(99,102,241,0.35)]"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:bg-white/[0.08]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </section>
      ) : null}

      {featuredItem ? (
        <FeaturedRelease
          item={featuredItem}
          creatorName={creatorName}
          onOpen={handleOpenItem}
        />
      ) : null}

      <section className="space-y-5">
        <div className="rounded-[28px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                All works
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {activeCategory === "All"
                  ? `${items.length} public post(s) from this creator.`
                  : `${filteredItems.length} public post(s) in ${activeCategory}.`}
              </p>
            </div>

            {activeCategory !== "All" ? (
              <Badge>{activeCategory}</Badge>
            ) : null}
          </div>
        </div>

        {filteredItems.length > 0 ? (
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredItems.map((item, index) => {
              if (featuredItem && index === 0 && item.id === featuredItem.id) {
                return null;
              }

              return (
                <WorkCard
                  key={item.id}
                  item={item}
                  onOpen={handleOpenItem}
                />
              );
            })}
          </section>
        ) : (
          <section className="rounded-[28px] border border-dashed border-slate-300 bg-slate-50/80 p-8 text-center dark:border-slate-700 dark:bg-slate-950/60">
            <p className="text-lg font-semibold text-slate-900 dark:text-white">
              No public content yet
            </p>
            <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">
              This creator has not published anything in this section yet. Follow them to catch future uploads.
            </p>
          </section>
        )}
      </section>
    </div>
  );
};

export default CreatorProfile;