import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import PdfDocumentViewer from "../components/reader/PdfDocumentViewer";
import ReadingControls from "../components/reader/ReadingControls";
import ReaderSidebar from "../components/reader/ReaderSidebar";
import { useAuth } from "../context/AuthContext";
import usePageTitle from "../hooks/usePageTitle";
import {
  fetchContentById,
  fetchPublicPublishedContent,
  isContentSaved,
  likeContentItem,
  saveContentItem,
  unlikeContentItem,
  unsaveContentItem,
} from "../lib/content";
import {
  fetchCreatorFollowerCount,
  followCreator,
  isFollowingCreator,
  unfollowCreator,
} from "../lib/profile";
import {
  clearReadingProgress,
  saveReadingProgress,
} from "../lib/readingProgress";

const LAST_PUBLISHED_STORAGE_KEY = "digital-library-last-published-item";

const MODE_CLASSES = {
  Paper:
    "border-slate-200/70 bg-white/95 text-slate-800 shadow-[0_15px_40px_rgba(15,23,42,0.06)]",
  Sepia:
    "border-amber-200/70 bg-amber-50/95 text-stone-800 shadow-[0_15px_40px_rgba(120,53,15,0.08)]",
  Night:
    "border-white/10 bg-slate-950/90 text-slate-200 shadow-[0_15px_50px_rgba(0,0,0,0.35)]",
};

const FONT_CLASSES = {
  Comfort: "text-[17px] sm:text-[18px]",
  Large: "text-[18px] sm:text-[20px]",
  XL: "text-[19px] sm:text-[22px]",
};

const LINE_CLASSES = {
  Relaxed: "leading-8 sm:leading-9",
  Spacious: "leading-9 sm:leading-10",
};

const READING_MODE_OPTIONS = ["Paper", "Sepia", "Night"];
const FONT_SIZE_OPTIONS = ["Comfort", "Large", "XL"];
const LINE_HEIGHT_OPTIONS = ["Relaxed", "Spacious"];

const readStorageObject = (key) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

const getPreviewTabStorageKey = (contentId) => `reader-preview-tab-${contentId}`;

const formatPublishedOn = (value) => {
  if (!value) return "Recently";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently";

  return date.toLocaleDateString([], {
    year: "numeric",
    month: "long",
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

const buildWriteSections = (item) => {
  const paragraphs = String(item.content || "")
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);

  const safeParagraphs =
    paragraphs.length > 0
      ? paragraphs
      : [item.snippet || item.subtitle || "No content available yet."];

  return [
    {
      id: "main-content",
      title: item.chapter || "Main content",
      paragraphs: safeParagraphs,
    },
  ];
};

const buildUploadSections = (item) => {
  return [
    {
      id: "upload-summary",
      title: item.uploadType || "Uploaded material",
      paragraphs: [
        item.subtitle || "This uploaded entry is available for preview.",
        item.files?.length
          ? `${item.files.length} file(s) are attached to this content.`
          : "No files are attached.",
      ],
    },
  ];
};

const mapItemToReaderShape = (item) => {
  return {
    ...item,
    category: item.displayType || item.contentType || item.uploadType || "Content",
    readTime:
      item.mode === "write"
        ? Math.max(1, parseInt(String(item.stats?.readTime || "1"), 10) || 1)
        : 1,
    publishedOn: formatPublishedOn(item.createdAt),
    sections:
      item.mode === "upload"
        ? buildUploadSections(item)
        : buildWriteSections(item),
    isUploadPreview: item.mode === "upload",
  };
};

const Badge = ({ children, variant = "default" }) => {
  const styles =
    variant === "dark"
      ? "bg-slate-900 text-white dark:bg-indigo-600"
      : variant === "success"
      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
      : "bg-slate-100 text-slate-700 dark:bg-white/[0.06] dark:text-slate-300";

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-medium ${styles}`}>
      {children}
    </span>
  );
};

const GlassBadge = ({ children, dark = false }) => (
  <span
    className={`rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-xl ${
      dark
        ? "border-white/15 bg-black/30 text-white"
        : "border-slate-200/70 bg-white/70 text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300"
    }`}
  >
    {children}
  </span>
);

const MiniContentCard = ({ item, onOpen }) => {
  const imageAsset = item.files?.find(isImageFile) || null;
  const coverUrl = item.coverImageUrl || item.coverImage?.previewUrl || "";
  const fallbackImageUrl = imageAsset?.previewUrl || "";
  const mediaUrl = coverUrl || fallbackImageUrl;

  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      className="group overflow-hidden rounded-[24px] border border-slate-200/70 bg-white/85 text-left shadow-[0_10px_30px_rgba(15,23,42,0.05)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(15,23,42,0.08)] dark:border-white/10 dark:bg-white/[0.04] dark:hover:shadow-[0_18px_50px_rgba(0,0,0,0.4)]"
    >
      <div className="relative h-44 overflow-hidden bg-slate-100 dark:bg-slate-900">
        {mediaUrl ? (
          <>
            <img
              src={mediaUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full scale-125 object-cover blur-3xl opacity-60"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-black/20 dark:from-white/[0.04] dark:to-black/35" />
            <div className="relative z-10 flex h-full w-full items-center justify-center p-4">
              <div className="flex h-full w-full items-center justify-center rounded-[20px] border border-white/25 bg-white/12 p-3 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.05]">
                <img
                  src={mediaUrl}
                  alt={item.title}
                  className="max-h-full max-w-full object-contain transition duration-500 group-hover:scale-[1.03]"
                />
              </div>
            </div>
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 via-white to-slate-200 dark:from-slate-900 dark:via-slate-950 dark:to-slate-800">
            <div className="flex h-16 w-14 items-center justify-center rounded-2xl bg-white text-2xl font-bold text-slate-700 shadow-[0_12px_24px_rgba(15,23,42,0.1)] dark:bg-white/10 dark:text-white">
              {(item.title || "R").slice(0, 1).toUpperCase()}
            </div>
          </div>
        )}

        <div className="absolute left-3 top-3 z-20">
          <GlassBadge dark>{item.category}</GlassBadge>
        </div>
      </div>

      <div className="p-4">
        <h3 className="line-clamp-2 text-sm font-semibold text-slate-900 dark:text-white">
          {item.title || "Untitled content"}
        </h3>
        <p className="mt-2 line-clamp-2 text-xs leading-6 text-slate-500 dark:text-slate-400">
          {item.snippet || item.subtitle || "No preview available yet."}
        </p>
      </div>
    </button>
  );
};

const Reader = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [readingMode, setReadingMode] = useState("Paper");
  const [fontSize, setFontSize] = useState("Comfort");
  const [lineHeight, setLineHeight] = useState("Relaxed");
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveBusy, setSaveBusy] = useState(false);
  const [likeBusy, setLikeBusy] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [creatorFollowerCount, setCreatorFollowerCount] = useState(0);
  const [followingCreator, setFollowingCreator] = useState(false);
  const [creatorFollowBusy, setCreatorFollowBusy] = useState(false);
  const [likePulse, setLikePulse] = useState(false);
  const [followPulse, setFollowPulse] = useState(false);
  const [actionMessage, setActionMessage] = useState("");
  const [progress, setProgress] = useState(0);
  const [immersiveMode, setImmersiveMode] = useState(false);
  const [activePreviewTab, setActivePreviewTab] = useState("Details");
  const [activeAssetIndex, setActiveAssetIndex] = useState(0);
  const [post, setPost] = useState(null);
  const [loadingPost, setLoadingPost] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [relatedItems, setRelatedItems] = useState([]);
  const [moreFromCreator, setMoreFromCreator] = useState([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);

  const triggerPulse = (setter) => {
    setter(true);
    setTimeout(() => setter(false), 220);
  };
  usePageTitle(post?.title || "Reader");
  useEffect(() => {
    const preferences = user?.preferences || {};

    const nextReadingMode = READING_MODE_OPTIONS.includes(preferences.readingMode)
      ? preferences.readingMode
      : "Paper";
    const nextFontSize = FONT_SIZE_OPTIONS.includes(preferences.fontSize)
      ? preferences.fontSize
      : "Comfort";
    const nextLineHeight = LINE_HEIGHT_OPTIONS.includes(preferences.lineHeight)
      ? preferences.lineHeight
      : "Relaxed";

    setReadingMode(nextReadingMode);
    setFontSize(nextFontSize);
    setLineHeight(nextLineHeight);
  }, [user?.preferences]);

  useEffect(() => {
    let active = true;

    const stateItem = location.state?.publishedItem;
    const fallbackItem = readStorageObject(LAST_PUBLISHED_STORAGE_KEY);

    const load = async () => {
      setLoadingPost(true);
      setLoadError("");

      try {
        if (id) {
          const fetched = await fetchContentById(id, user);

          if (!active) return;

          if (!fetched) {
            setPost(null);
            setLoadError("Content not found or you do not have access.");
            return;
          }

          setPost(mapItemToReaderShape(fetched));
          return;
        }

        if (stateItem) {
          if (!active) return;
          setPost(mapItemToReaderShape(stateItem));
          return;
        }

        if (fallbackItem) {
          if (!active) return;
          setPost(mapItemToReaderShape(fallbackItem));
          return;
        }

        setPost(null);
        setLoadError("No preview content found.");
      } catch (error) {
        console.error("Reader load failed:", error);
        if (!active) return;
        setPost(null);
        setLoadError(error.message || "Reader content load failed.");
      } finally {
        if (active) setLoadingPost(false);
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, [id, location.state, user]);

  useEffect(() => {
    let active = true;

    const isPreviewLike = String(post?.status || "").includes("preview");

    const loadSavedState = async () => {
      if (!user?.id || !post?.id || isPreviewLike) {
        setSaved(false);
        return;
      }

      try {
        const result = await isContentSaved(user.id, post.id);
        if (active) {
          setSaved(result);
        }
      } catch (error) {
        console.error("Saved state load failed:", error);
      }
    };

    void loadSavedState();

    return () => {
      active = false;
    };
  }, [user?.id, post?.id, post?.status]);

  useEffect(() => {
    setLiked(!!post?.social?.isLiked);
    setLikesCount(post?.social?.likesCount || 0);
  }, [post?.id, post?.social?.isLiked, post?.social?.likesCount]);

  useEffect(() => {
    let active = true;

    const loadCreatorFollowState = async () => {
      if (!post?.authorId) {
        setCreatorFollowerCount(0);
        setFollowingCreator(false);
        return;
      }

      try {
        const [followers, following] = await Promise.all([
          fetchCreatorFollowerCount(post.authorId),
          user?.id
            ? isFollowingCreator({
                viewerId: user.id,
                creatorId: post.authorId,
              })
            : Promise.resolve(false),
        ]);

        if (!active) return;

        setCreatorFollowerCount(followers || 0);
        setFollowingCreator(!!following);
      } catch (error) {
        console.error("Reader creator follow state load failed:", error);
      }
    };

    void loadCreatorFollowState();

    return () => {
      active = false;
    };
  }, [post?.authorId, user?.id]);

  useEffect(() => {
    let active = true;

    const loadRecommendations = async () => {
      if (!post?.id || String(post?.status || "").includes("preview")) {
        setRelatedItems([]);
        setMoreFromCreator([]);
        return;
      }

      setLoadingRecommendations(true);

      try {
        const publicItems = await fetchPublicPublishedContent({
          limit: 30,
          currentUser: user || null,
        });

        if (!active) return;

        const filtered = (publicItems || []).filter((item) => item.id !== post.id);

        const creatorMatches = filtered
          .filter((item) => item.authorId === post.authorId)
          .slice(0, 4);

        const relatedMatches = filtered
          .filter(
            (item) =>
              item.authorId !== post.authorId &&
              (item.category === post.category ||
                item.displayType === post.displayType ||
                item.contentType === post.contentType ||
                item.uploadType === post.uploadType ||
                item.mode === post.mode)
          )
          .slice(0, 6);

        setMoreFromCreator(creatorMatches);
        setRelatedItems(relatedMatches);
      } catch (error) {
        console.error("Recommendation load failed:", error);
        if (active) {
          setRelatedItems([]);
          setMoreFromCreator([]);
        }
      } finally {
        if (active) {
          setLoadingRecommendations(false);
        }
      }
    };

    void loadRecommendations();

    return () => {
      active = false;
    };
  }, [
    post?.id,
    post?.authorId,
    post?.category,
    post?.displayType,
    post?.contentType,
    post?.uploadType,
    post?.mode,
    post?.status,
    user,
  ]);

  useEffect(() => {
    if (!post?.id || loadingPost) return;

    const isPreview = String(post?.status || "").includes("preview");
    if (isPreview) return;

    if (progress >= 98) {
      clearReadingProgress(post.id);
      return;
    }

    if (progress < 5) return;

    saveReadingProgress({
      contentId: post.id,
      percent: progress,
      title: post.title || "",
      authorName: post.author?.name || post.author?.username || "",
      coverImageUrl: post.coverImageUrl || post.coverImage?.previewUrl || "",
      route: `/reader/${post.id}`,
    });
  }, [
    post?.id,
    post?.title,
    post?.author?.name,
    post?.author?.username,
    post?.coverImageUrl,
    post?.coverImage?.previewUrl,
    post?.status,
    progress,
    loadingPost,
  ]);
  useEffect(() => {
    if (!post?.id) return;

    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const documentHeight =
        document.documentElement.scrollHeight - window.innerHeight;

      if (documentHeight <= 0) {
        setProgress(0);
        return;
      }

      const nextProgress = Math.min(
        100,
        Math.max(0, Math.round((scrollTop / documentHeight) * 100))
      );

      setProgress(nextProgress);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, [post?.id]);

  useEffect(() => {
    if (!post?.id) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setImmersiveMode(false);
        return;
      }

      if (event.key.toLowerCase() === "f") {
        setImmersiveMode((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [post?.id]);

  useEffect(() => {
    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;

    if (immersiveMode) {
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
    } else {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
    }

    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
    };
  }, [immersiveMode]);

  useEffect(() => {
    if (!actionMessage) return;

    const timer = setTimeout(() => {
      setActionMessage("");
    }, 1800);

    return () => clearTimeout(timer);
  }, [actionMessage]);

  const previewFiles = useMemo(() => post?.files || [], [post?.files]);
  const previewImages = useMemo(() => previewFiles.filter(isImageFile), [previewFiles]);
  const previewPdfs = useMemo(() => previewFiles.filter(isPdfFile), [previewFiles]);
  const previewOtherFiles = useMemo(
    () => previewFiles.filter((file) => !isImageFile(file) && !isPdfFile(file)),
    [previewFiles]
  );

  const heroImageUrl = useMemo(() => {
    if (!post) return "";
    const coverUrl = post.coverImageUrl || post.coverImage?.previewUrl || "";
    const imageFile = previewFiles.find(isImageFile);
    return coverUrl || imageFile?.previewUrl || "";
  }, [post, previewFiles]);

  const previewTabs = useMemo(() => {
    if (!post?.isUploadPreview) return [];
    const tabs = [];
    if (previewPdfs.length > 0) tabs.push("PDF");
    if (previewImages.length > 0) tabs.push("Images");
    tabs.push("Details");
    return tabs;
  }, [post?.isUploadPreview, previewImages.length, previewPdfs.length]);

  useEffect(() => {
    if (!post?.id || !post?.isUploadPreview) return;

    const savedTab = localStorage.getItem(getPreviewTabStorageKey(post.id));

    if (savedTab && previewTabs.includes(savedTab)) {
      setActivePreviewTab(savedTab);
      return;
    }

    if (previewPdfs.length > 0) {
      setActivePreviewTab("PDF");
      return;
    }

    if (previewImages.length > 0) {
      setActivePreviewTab("Images");
      return;
    }

    setActivePreviewTab("Details");
  }, [post?.id, post?.isUploadPreview, previewTabs, previewPdfs.length, previewImages.length]);

  useEffect(() => {
    if (!post?.id || !post?.isUploadPreview || !activePreviewTab) return;
    localStorage.setItem(getPreviewTabStorageKey(post.id), activePreviewTab);
  }, [post?.id, post?.isUploadPreview, activePreviewTab]);

  useEffect(() => {
    setActiveAssetIndex(0);
  }, [activePreviewTab, post?.id]);

  const toggleSavedState = async (updater) => {
    const nextValue = typeof updater === "function" ? updater(saved) : updater;
    const isPreviewLike = String(post?.status || "").includes("preview");

    if (!user?.id) {
      navigate("/login", { state: { from: location } });
      return;
    }

    if (!post?.id || isPreviewLike) {
      setActionMessage("Publish hone ke baad hi save kar sakte ho.");
      return;
    }

    if (saveBusy) return;

    setSaveBusy(true);

    try {
      if (nextValue) {
        await saveContentItem(user.id, post.id);
        setSaved(true);
        setActionMessage("Saved.");
      } else {
        await unsaveContentItem(user.id, post.id);
        setSaved(false);
        setActionMessage("Removed from saved.");
      }
    } catch (error) {
      console.error("Save toggle failed:", error);
      setActionMessage("Save action failed.");
    } finally {
      setSaveBusy(false);
    }
  };

  const toggleLikedState = async (updater) => {
    const nextLiked =
      typeof updater === "function"
        ? !!updater(liked)
        : typeof updater === "boolean"
        ? updater
        : !liked;

    const isPreviewLike = String(post?.status || "").includes("preview");

    if (!user?.id) {
      navigate("/login", { state: { from: location } });
      return;
    }

    if (!post?.id || isPreviewLike) {
      return;
    }

    if (likeBusy) return;

    const previousLiked = liked;
    const previousCount = likesCount;

    setLikeBusy(true);
    setLiked(nextLiked);
    setLikesCount((prev) =>
      nextLiked ? prev + (previousLiked ? 0 : 1) : Math.max(0, prev - 1)
    );

    try {
      if (nextLiked) {
        await likeContentItem(user.id, post.id);
      } else {
        await unlikeContentItem(user.id, post.id);
      }
    } catch (error) {
      console.error("Like toggle failed:", error);
      setLiked(previousLiked);
      setLikesCount(previousCount);
    } finally {
      setLikeBusy(false);
    }
  };

  const handleToggleCreatorFollow = async () => {
    if (!post?.authorId) return;

    if (!user?.id) {
      navigate("/login", { state: { from: location } });
      return;
    }

    if (user.id === post.authorId || creatorFollowBusy) return;

    setCreatorFollowBusy(true);

    try {
      if (followingCreator) {
        await unfollowCreator({
          viewerId: user.id,
          creatorId: post.authorId,
        });
        setFollowingCreator(false);
        setCreatorFollowerCount((prev) => Math.max(0, prev - 1));
      } else {
        await followCreator({
          viewerId: user.id,
          creatorId: post.authorId,
        });
        setFollowingCreator(true);
        setCreatorFollowerCount((prev) => prev + 1);
      }
    } catch (error) {
      console.error("Reader creator follow toggle failed:", error);
    } finally {
      setCreatorFollowBusy(false);
    }
  };

  const handleOpenSuggestedItem = (item) => {
    navigate(`/reader/${item.id}`, {
      state: {
        publishedItem: item,
        source: "reader-recommendation",
      },
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (loadingPost) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-[28px] border border-slate-200/70 bg-white/85 p-8 text-center shadow-[0_15px_40px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_15px_60px_rgba(0,0,0,0.35)]">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600 dark:border-white/10 dark:border-t-indigo-400" />
          <p className="mt-5 text-sm font-medium text-slate-700 dark:text-slate-200">
            Reader load ho raha hai...
          </p>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-xl rounded-[28px] border border-slate-200/70 bg-white/85 p-8 text-center shadow-[0_15px_40px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_15px_60px_rgba(0,0,0,0.35)]">
          <p className="text-lg font-semibold text-slate-900 dark:text-white">
            Preview unavailable
          </p>
          <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">
            {loadError || "Content could not be loaded."}
          </p>
          <button
            type="button"
            onClick={() => navigate("/upload")}
            className="mt-6 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-medium text-white shadow-[0_8px_25px_rgba(99,102,241,0.35)] transition hover:scale-[1.02]"
          >
            Back to upload
          </button>
        </div>
      </div>
    );
  }

  const activeImage = previewImages[activeAssetIndex] || previewImages[0] || null;
  const activePdf = previewPdfs[activeAssetIndex] || previewPdfs[0] || null;
  const canFollowCreator = !!post.authorId && post.authorId !== user?.id;

  const renderWriteArticle = () => (
    <article
      onDoubleClick={() => setImmersiveMode((prev) => !prev)}
      className={`rounded-[32px] border p-6 transition-all duration-500 sm:p-8 ${MODE_CLASSES[readingMode]}`}
    >
      <div className="mx-auto max-w-3xl">
        {post.sections.map((section, sectionIndex) => (
          <section key={section.id} id={section.id} className="scroll-mt-40">
            <h2 className="mb-5 text-2xl font-semibold tracking-tight">
              {section.title}
            </h2>

            <div className="space-y-6">
              {section.paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className={`${FONT_CLASSES[fontSize]} ${LINE_CLASSES[lineHeight]}`}
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {sectionIndex !== post.sections.length - 1 ? (
              <div className="my-10 h-px bg-black/6 dark:bg-white/8" />
            ) : null}
          </section>
        ))}
      </div>
    </article>
  );

  const renderUploadDetails = () => (
    <div className="space-y-5">
      <div className="rounded-[28px] border border-slate-200/70 bg-white/90 p-5 dark:border-white/10 dark:bg-white/[0.03]">
        <p className="text-sm font-semibold text-slate-900 dark:text-white">
          Upload details
        </p>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200/70 bg-white/80 p-4 dark:border-white/10 dark:bg-white/[0.03]">
            <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Upload type
            </p>
            <p className="mt-2 text-base font-semibold text-slate-900 dark:text-white">
              {post.uploadType}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/70 bg-white/80 p-4 dark:border-white/10 dark:bg-white/[0.03]">
            <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Files attached
            </p>
            <p className="mt-2 text-base font-semibold text-slate-900 dark:text-white">
              {post.files.length}
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-[24px] border border-slate-200/70 bg-white/80 p-5 dark:border-white/10 dark:bg-white/[0.03]">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            Description
          </p>
          <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">
            {post.subtitle || "No description was added for this content."}
          </p>
        </div>
      </div>

      <div className="rounded-[28px] border border-slate-200/70 bg-white/90 p-5 dark:border-white/10 dark:bg-white/[0.03]">
        <p className="text-sm font-semibold text-slate-900 dark:text-white">
          Attached files
        </p>

        <div className="mt-4 space-y-3">
          {[...post.files].map((file) => (
            <div
              key={file.id}
              className="rounded-2xl border border-slate-200/70 bg-white/80 p-4 dark:border-white/10 dark:bg-white/[0.03]"
            >
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {file.name}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {file.size} • {file.type}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderPdfPreview = () => {
    if (!activePdf?.previewUrl) {
      return (
        <div className="rounded-[28px] border border-dashed border-slate-300 bg-slate-50/80 p-6 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-400">
          No PDF preview available.
        </div>
      );
    }

    return (
      <PdfDocumentViewer
        key={`${post.id}-${activePdf.id}-${activePdf.previewUrl || ""}`}
        documentId={`${post.id}-${activePdf.id}`}
        fileUrl={activePdf.previewUrl}
        fileName={activePdf.name}
        immersiveMode={immersiveMode}
        onToggleImmersive={() => setImmersiveMode((prev) => !prev)}
        saved={saved}
        onToggleSaved={toggleSavedState}
        saveBusy={saveBusy}
      />
    );
  };

  const renderImagePreview = () => {
    if (!activeImage) {
      return (
        <div className="rounded-[28px] border border-dashed border-slate-300 bg-slate-50/80 p-6 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-400">
          No image preview available.
        </div>
      );
    }

    return (
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Image preview
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {activeAssetIndex + 1} of {previewImages.length} • {activeImage.name}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {previewImages.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveAssetIndex((prev) =>
                      prev === 0 ? previewImages.length - 1 : prev - 1
                    )
                  }
                  className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveAssetIndex((prev) => (prev + 1) % previewImages.length)
                  }
                  className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]"
                >
                  Next
                </button>
              </>
            ) : null}

            <button
              type="button"
              onClick={() => toggleSavedState((prev) => !prev)}
              disabled={saveBusy}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                saved
                  ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-[0_8px_20px_rgba(99,102,241,0.35)]"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]"
              }`}
            >
              {saved ? "Saved" : "Save"}
            </button>

            <button
              type="button"
              onClick={() => setImmersiveMode(true)}
              className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:opacity-90 dark:bg-white dark:text-slate-900"
            >
              Fullscreen
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-[28px] border border-slate-200/70 bg-white/90 p-4 dark:border-white/10 dark:bg-white/[0.03]">
          {activeImage.previewUrl ? (
            <div className="flex items-center justify-center rounded-[24px] bg-slate-100 p-2 dark:bg-slate-950/70">
              <img
                src={activeImage.previewUrl}
                alt={activeImage.name}
                className="max-h-[75vh] w-auto rounded-[20px] object-contain"
              />
            </div>
          ) : (
            <div className="rounded-[20px] border border-dashed border-slate-300 bg-slate-50/80 p-10 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-400">
              Image preview unavailable.
            </div>
          )}
        </div>
      </section>
    );
  };

  const renderUploadPreview = () => {
    if (activePreviewTab === "PDF") return renderPdfPreview();
    if (activePreviewTab === "Images") return renderImagePreview();
    return renderUploadDetails();
  };

  const renderPreviewTabs = () => {
    if (!post.isUploadPreview) return null;

    return (
      <div className="flex flex-wrap gap-2">
        {previewTabs.map((tab) => {
          const isActive = activePreviewTab === tab;

          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActivePreviewTab(tab)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                isActive
                  ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-[0_8px_20px_rgba(99,102,241,0.35)]"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:bg-white/[0.08]"
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>
    );
  };

  const readerBody = (
    <div className="space-y-8">
      <div className="sticky top-0 z-40 -mx-4 sm:-mx-6 lg:-mx-8">
        <div className="h-1 w-full bg-slate-100/80 backdrop-blur-xl dark:bg-white/[0.06]">
          <div
            className="h-1 bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <section className="overflow-hidden rounded-[34px] border border-slate-200/70 bg-white/85 shadow-[0_16px_42px_rgba(15,23,42,0.06)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_18px_60px_rgba(0,0,0,0.38)]">
        <div className="relative">
          {heroImageUrl ? (
            <div className="relative min-h-[360px] overflow-hidden">
              <img
                src={heroImageUrl}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full scale-[1.18] object-cover blur-3xl opacity-70"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-white/25 via-white/8 to-white/65 dark:from-black/25 dark:via-black/10 dark:to-slate-950/70" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.45),transparent_30%),radial-gradient(circle_at_bottom,rgba(99,102,241,0.16),transparent_38%)] dark:bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_24%),radial-gradient(circle_at_bottom,rgba(99,102,241,0.18),transparent_38%)]" />

              <div className="relative z-10 grid gap-6 p-6 lg:grid-cols-[320px_minmax(0,1fr)] lg:p-8">
                <div className="flex items-center justify-center">
                  <div className="relative flex h-[320px] w-full max-w-[260px] items-center justify-center rounded-[30px] border border-white/35 bg-white/14 p-4 shadow-[0_24px_60px_rgba(15,23,42,0.18)] backdrop-blur-2xl dark:border-white/12 dark:bg-white/[0.05] dark:shadow-[0_28px_70px_rgba(0,0,0,0.42)]">
                    <div className="pointer-events-none absolute inset-[10px] rounded-[24px] border border-white/20 dark:border-white/8" />
                    <div className="pointer-events-none absolute inset-[1px] rounded-[29px] bg-[linear-gradient(180deg,rgba(255,255,255,0.24),transparent_26%,transparent_72%,rgba(255,255,255,0.08))] dark:bg-[linear-gradient(180deg,rgba(255,255,255,0.08),transparent_26%,transparent_72%,rgba(255,255,255,0.03))]" />
                    <div className="pointer-events-none absolute -bottom-8 left-1/2 h-16 w-[72%] -translate-x-1/2 rounded-full bg-black/20 blur-2xl dark:bg-black/40" />

                    <img
                      src={heroImageUrl}
                      alt={post.title}
                      className="relative z-[1] max-h-full max-w-full object-contain drop-shadow-[0_22px_34px_rgba(15,23,42,0.28)]"
                    />
                  </div>
                </div>

                <div className="flex min-w-0 flex-col justify-center">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="dark">{post.category}</Badge>
                    <GlassBadge>{post.language}</GlassBadge>
                    <GlassBadge>
                      {post.mode === "write"
                        ? `${post.readTime} min read`
                        : `${post.files?.length || 0} file(s)`}
                    </GlassBadge>
                    <GlassBadge>{likesCount} like(s)</GlassBadge>
                    <GlassBadge>{creatorFollowerCount} follower(s)</GlassBadge>
                    {saved ? <Badge variant="success">Saved</Badge> : null}
                    {String(post.status || "").includes("preview") ? (
                      <Badge variant="success">Live preview</Badge>
                    ) : null}
                  </div>

                  <p className="mt-5 text-sm font-medium text-indigo-600 dark:text-indigo-400">
                    {post.series || "Digital Library"}
                  </p>

                  <h1 className="mt-2 max-w-4xl text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                    {post.title}
                  </h1>

                  <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-400 sm:text-base">
                    {post.subtitle || "No subtitle added."}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                    {post.author?.username ? (
                      <button
                        type="button"
                        onClick={() => navigate(`/creator/${post.author.username}`)}
                        className="font-medium text-indigo-600 transition hover:underline dark:text-indigo-400"
                      >
                        @{post.author.username}
                      </button>
                    ) : (
                      <span>@username</span>
                    )}
                    <span>•</span>
                    <span>
                      {post.chapter ||
                        (post.isUploadPreview ? "Uploaded material" : "Main content")}
                    </span>
                    <span>•</span>
                    <span>Published {post.publishedOn}</span>
                    <span>•</span>
                    <span>{post.visibility}</span>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setImmersiveMode((prev) => !prev)}
                      className="rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-medium text-white shadow-[0_8px_25px_rgba(99,102,241,0.35)] transition hover:scale-[1.02]"
                    >
                      {immersiveMode ? "Exit focus mode" : "Enter focus mode"}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleSavedState((prev) => !prev)}
                      disabled={saveBusy}
                      className={`rounded-full px-5 py-3 text-sm font-medium transition ${
                        saved
                          ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                          : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]"
                      }`}
                    >
                      {saved ? "Saved" : "Save"}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        triggerPulse(setLikePulse);
                        toggleLikedState();
                      }}
                      disabled={likeBusy}
                      className={`rounded-full px-5 py-3 text-sm font-medium transition-all duration-200 ${
                        liked
                          ? "bg-rose-600 text-white shadow-[0_10px_24px_rgba(244,63,94,0.22)]"
                          : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]"
                      } ${likePulse ? "scale-105" : "scale-100"} disabled:cursor-not-allowed disabled:opacity-70`}
                    >
                      {liked ? `Liked • ${likesCount}` : `Like • ${likesCount}`}
                    </button>

                    {canFollowCreator ? (
                      <button
                        type="button"
                        onClick={() => {
                          triggerPulse(setFollowPulse);
                          handleToggleCreatorFollow();
                        }}
                        disabled={creatorFollowBusy}
                        className={`rounded-full px-5 py-3 text-sm font-medium transition-all duration-200 ${
                          followingCreator
                            ? "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]"
                            : "bg-slate-900 text-white hover:opacity-90 dark:bg-white dark:text-slate-900"
                        } ${followPulse ? "scale-[1.03]" : "scale-100"} disabled:cursor-not-allowed disabled:opacity-70`}
                      >
                        {creatorFollowBusy
                          ? "Please wait..."
                          : followingCreator
                          ? "Following"
                          : "Follow creator"}
                      </button>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => navigate(-1)}
                      className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]"
                    >
                      Back
                    </button>
                  </div>

                  {actionMessage ? (
                    <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
                      {actionMessage}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          ) : (
            <div className="relative overflow-hidden p-6 lg:p-8">
              <div className="absolute inset-0 bg-gradient-to-br from-slate-100 via-white to-slate-200 dark:from-slate-900 dark:via-slate-950 dark:to-slate-800" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.55),transparent_34%),radial-gradient(circle_at_bottom,rgba(99,102,241,0.14),transparent_40%)] dark:bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_28%),radial-gradient(circle_at_bottom,rgba(99,102,241,0.18),transparent_40%)]" />

              <div className="relative z-10">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="dark">{post.category}</Badge>
                  <GlassBadge>{post.language}</GlassBadge>
                  <GlassBadge>
                    {post.mode === "write"
                      ? `${post.readTime} min read`
                      : `${post.files?.length || 0} file(s)`}
                  </GlassBadge>
                  <GlassBadge>{likesCount} like(s)</GlassBadge>
                  <GlassBadge>{creatorFollowerCount} follower(s)</GlassBadge>
                  {saved ? <Badge variant="success">Saved</Badge> : null}
                </div>

                <p className="mt-5 text-sm font-medium text-indigo-600 dark:text-indigo-400">
                  {post.series || "Digital Library"}
                </p>

                <h1 className="mt-2 max-w-4xl text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                  {post.title}
                </h1>

                <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-400 sm:text-base">
                  {post.subtitle || "No subtitle added."}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                  {post.author?.username ? (
                    <button
                      type="button"
                      onClick={() => navigate(`/creator/${post.author.username}`)}
                      className="font-medium text-indigo-600 transition hover:underline dark:text-indigo-400"
                    >
                      @{post.author.username}
                    </button>
                  ) : (
                    <span>@username</span>
                  )}
                  <span>•</span>
                  <span>
                    {post.chapter ||
                      (post.isUploadPreview ? "Uploaded material" : "Main content")}
                  </span>
                  <span>•</span>
                  <span>Published {post.publishedOn}</span>
                  <span>•</span>
                  <span>{post.visibility}</span>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setImmersiveMode((prev) => !prev)}
                    className="rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-medium text-white shadow-[0_8px_25px_rgba(99,102,241,0.35)] transition hover:scale-[1.02]"
                  >
                    {immersiveMode ? "Exit focus mode" : "Enter focus mode"}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSavedState((prev) => !prev)}
                    disabled={saveBusy}
                    className={`rounded-full px-5 py-3 text-sm font-medium transition ${
                      saved
                        ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                        : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]"
                    }`}
                  >
                    {saved ? "Saved" : "Save"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      triggerPulse(setLikePulse);
                      toggleLikedState();
                    }}
                    disabled={likeBusy}
                    className={`rounded-full px-5 py-3 text-sm font-medium transition-all duration-200 ${
                      liked
                        ? "bg-rose-600 text-white shadow-[0_10px_24px_rgba(244,63,94,0.22)]"
                        : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]"
                    } ${likePulse ? "scale-105" : "scale-100"} disabled:cursor-not-allowed disabled:opacity-70`}
                  >
                    {liked ? `Liked • ${likesCount}` : `Like • ${likesCount}`}
                  </button>

                  {canFollowCreator ? (
                    <button
                      type="button"
                      onClick={() => {
                        triggerPulse(setFollowPulse);
                        handleToggleCreatorFollow();
                      }}
                      disabled={creatorFollowBusy}
                      className={`rounded-full px-5 py-3 text-sm font-medium transition-all duration-200 ${
                        followingCreator
                          ? "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]"
                          : "bg-slate-900 text-white hover:opacity-90 dark:bg-white dark:text-slate-900"
                      } ${followPulse ? "scale-[1.03]" : "scale-100"} disabled:cursor-not-allowed disabled:opacity-70`}
                    >
                      {creatorFollowBusy
                        ? "Please wait..."
                        : followingCreator
                        ? "Following"
                        : "Follow creator"}
                    </button>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]"
                  >
                    Back
                  </button>
                </div>

                {actionMessage ? (
                  <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
                    {actionMessage}
                  </div>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </section>

      <div
        className={`grid gap-6 ${
          immersiveMode ? "xl:grid-cols-1" : "xl:grid-cols-[280px_minmax(0,1fr)]"
        }`}
      >
        {!immersiveMode ? (
          <section>
            <ReaderSidebar post={post} progress={progress} isLocalPreview />
          </section>
        ) : null}

        <section className="space-y-6">
          {!post.isUploadPreview ? (
            <ReadingControls
              readingMode={readingMode}
              setReadingMode={setReadingMode}
              fontSize={fontSize}
              setFontSize={setFontSize}
              lineHeight={lineHeight}
              setLineHeight={setLineHeight}
              liked={liked}
              setLiked={toggleLikedState}
              saved={saved}
              setSaved={toggleSavedState}
              showSocialActions
              showTypographyControls
              immersiveMode={immersiveMode}
              onToggleImmersive={() => setImmersiveMode((prev) => !prev)}
              compactTitle="Reading controls"
            />
          ) : null}

          {post.isUploadPreview ? (
            <div className="space-y-5">
              {renderPreviewTabs()}
              {renderUploadPreview()}
            </div>
          ) : (
            renderWriteArticle()
          )}

          {post.tags?.length ? (
            <section className="rounded-[28px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)]">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Tags
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <GlassBadge key={tag}>#{tag}</GlassBadge>
                ))}
              </div>
            </section>
          ) : null}

          <section className="rounded-[28px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)]">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              About the creator
            </p>

            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-lg font-semibold text-slate-900 dark:text-white">
                  {post.author?.name || "Reader User"}
                </p>

                {post.author?.username ? (
                  <button
                    type="button"
                    onClick={() => navigate(`/creator/${post.author.username}`)}
                    className="mt-1 text-left text-sm font-medium text-indigo-600 transition hover:underline dark:text-indigo-400"
                  >
                    @{post.author.username}
                  </button>
                ) : (
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    @username
                  </p>
                )}

                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-400">
                  Published in {post.category}. Keep exploring this creator’s work from
                  the reader itself.
                </p>
              </div>

              <div className="flex flex-col items-start gap-3 sm:items-end">
                <div className="flex flex-wrap gap-2">
                  <GlassBadge>{post.language}</GlassBadge>
                  <GlassBadge>{post.visibility}</GlassBadge>
                  <GlassBadge>
                    {post.mode === "write"
                      ? `${post.readTime} min read`
                      : `${post.files?.length || 0} file(s)`}
                  </GlassBadge>
                  <GlassBadge>{likesCount} like(s)</GlassBadge>
                  <GlassBadge>{creatorFollowerCount} follower(s)</GlassBadge>
                </div>

                <div className="flex flex-wrap gap-2">
                  {post.author?.username ? (
                    <button
                      type="button"
                      onClick={() => navigate(`/creator/${post.author.username}`)}
                      className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]"
                    >
                      View creator
                    </button>
                  ) : null}

                  {canFollowCreator ? (
                    <button
                      type="button"
                      onClick={() => {
                        triggerPulse(setFollowPulse);
                        handleToggleCreatorFollow();
                      }}
                      disabled={creatorFollowBusy}
                      className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 ${
                        followingCreator
                          ? "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]"
                          : "bg-slate-900 text-white hover:opacity-90 dark:bg-white dark:text-slate-900"
                      } ${followPulse ? "scale-[1.03]" : "scale-100"} disabled:cursor-not-allowed disabled:opacity-70`}
                    >
                      {creatorFollowBusy
                        ? "Please wait..."
                        : followingCreator
                        ? "Following"
                        : "Follow"}
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          </section>

          {moreFromCreator.length > 0 ? (
            <section className="rounded-[28px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)]">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    More from this creator
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Keep reading from the same author.
                  </p>
                </div>
                <Badge variant="success">{moreFromCreator.length}</Badge>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {moreFromCreator.map((item) => (
                  <MiniContentCard
                    key={item.id}
                    item={item}
                    onOpen={handleOpenSuggestedItem}
                  />
                ))}
              </div>
            </section>
          ) : null}

          <section className="rounded-[28px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Related reads
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Discover similar content without leaving the reading flow.
                </p>
              </div>
              {loadingRecommendations ? (
                <Badge>Loading...</Badge>
              ) : (
                <Badge variant="success">{relatedItems.length}</Badge>
              )}
            </div>

            {relatedItems.length > 0 ? (
              <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {relatedItems.map((item) => (
                  <MiniContentCard
                    key={item.id}
                    item={item}
                    onOpen={handleOpenSuggestedItem}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-5 rounded-[22px] border border-dashed border-slate-300 bg-slate-50/80 p-5 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-400">
                Abhi related content kam hai. Jaise-jaise aur content publish hoga, yahan recommendations aayengi.
              </div>
            )}
          </section>

          {previewOtherFiles.length > 0 ? (
            <div className="rounded-[28px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)]">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Other files
              </p>
              <div className="mt-4 space-y-3">
                {previewOtherFiles.map((file) => (
                  <div
                    key={file.id}
                    className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 dark:border-white/10 dark:bg-white/[0.03]"
                  >
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {file.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {file.size} • {file.type}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );

  if (immersiveMode) {
    return (
      <div className="fixed inset-0 z-[80] overflow-y-auto overscroll-contain bg-slate-950 px-4 py-4">
        <div className="mx-auto max-w-7xl">
          <div className="mb-4 flex justify-end">
            <button
              type="button"
              onClick={() => setImmersiveMode(false)}
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
            >
              Close
            </button>
          </div>
          {readerBody}
        </div>
      </div>
    );
  }

  return readerBody;
};

export default Reader;
