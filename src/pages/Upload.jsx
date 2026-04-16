import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import CustomSelect from "../components/common/CustomSelect";
import usePageTitle from "../hooks/usePageTitle";
import {
  deleteMyContentItem,
  fetchMyContentItemById,
  fetchMyPublishedItems,
  formatBytes,
  publishContentItem,
  publishExistingContentItem,
  saveDraftItem,
} from "../lib/content";
import { generateSignatureCoverImageInfo } from "../lib/signatureCover";

const STORAGE_KEY = "digital-library-upload-draft-stable";
const LAST_PUBLISHED_STORAGE_KEY = "digital-library-last-published-item";
const AUTOSAVE_DELAY = 1500;

const CONTENT_TYPES = ["Stories", "Shayari", "Books", "Notes", "Thoughts"];
const LANGUAGES = ["English", "Hindi"];
const MOODS = [
  "Reflective",
  "Quiet",
  "Romantic",
  "Deep",
  "Study",
  "Late Night",
  "Motivational",
];
const VISIBILITY_OPTIONS = ["Public", "Private", "Followers only"];
const UPLOAD_TYPES = ["Notes Images", "Notes PDF", "Book PDF"];

const TEMPLATE_LIBRARY = {
  Stories: [
    {
      id: "story-scene",
      label: "Scene opening",
      title: "The room was already waiting",
      subtitle: "A quiet opening that drops the reader into a scene.",
      content:
        "The room looked exactly as she had left it, except for the light. It had changed in a way that made every familiar object feel slightly less certain.\n\nShe stood at the door longer than necessary, as if memory itself needed a moment to recognise her.",
    },
    {
      id: "story-dialogue",
      label: "Dialogue opening",
      title: "He said it too casually",
      subtitle: "Start with a line that creates immediate curiosity.",
      content:
        "\"You came back earlier than I expected,\" he said, without looking up.\n\nIt was the kind of sentence that sounded harmless until you realised how much it already knew.",
    },
  ],
  Shayari: [
    {
      id: "shayari-reflective",
      label: "Reflective shayari",
      title: "Some silences still echo",
      subtitle: "Short poetic layout with emotional tone.",
      content:
        "कुछ ख़ामोशियाँ भी आवाज़ रखती हैं,\nबस उन्हें सुनने के लिए दिल ठहरा होना चाहिए।\n\nकुछ लोग चले जाते हैं,\nपर उनकी कमी दरवाज़े बंद होने के बाद सुनाई देती है।",
    },
    {
      id: "shayari-rain",
      label: "Rain mood",
      title: "Rain remembers",
      subtitle: "A soft, rainy-night poetic mood.",
      content:
        "बारिश ने आज फिर वही रास्ता चुना,\nजो तेरी यादों तक जाता था।\n\nखिड़की भीगी रही,\nऔर मैं देर तक अंदर सूखा नहीं।",
    },
  ],
  Books: [
    {
      id: "book-preface",
      label: "Preface",
      title: "Before the first chapter",
      subtitle: "A clean preface structure for long-form books.",
      content:
        "Every long book begins before its first page.\n\nThis one began as a note, then a paragraph, then a chapter that refused to remain small enough to ignore.\n\nWhat follows is not only a story, but the record of how attention changes a life.",
    },
  ],
  Notes: [
    {
      id: "notes-class",
      label: "Class notes",
      title: "Lecture notes — Topic name",
      subtitle: "Structured academic notes format.",
      content:
        "Overview:\n- Main concept\n- Why it matters\n- Key terms\n\nImportant points:\n1. First concept\n2. Second concept\n3. Example / application\n\nQuick revision:\n- One-line summary\n- Formula / definition\n- Common mistake",
    },
    {
      id: "notes-summary",
      label: "Summary sheet",
      title: "Revision summary",
      subtitle: "Useful for quick review notes.",
      content:
        "Topic summary:\n\nDefinition:\n\nCore ideas:\n- \n- \n- \n\nExamples:\n- \n- \n\nFinal takeaway:\n",
    },
  ],
  Thoughts: [
    {
      id: "thought-journal",
      label: "Reflective thought",
      title: "Slow thoughts deserve space",
      subtitle: "A one-paragraph reflective format.",
      content:
        "Not every thought needs to become an opinion immediately. Some thoughts become more honest when they are allowed to stay unfinished for a while.",
    },
  ],
};

const QUICK_INSERTS = {
  Stories: [
    { id: "chapter", label: "Add chapter heading", text: "\n\nChapter 1\n\n" },
    { id: "divider", label: "Add section break", text: "\n\n***\n\n" },
  ],
  Shayari: [
    { id: "stanza", label: "Add stanza break", text: "\n\n" },
    { id: "signature", label: "Add pen name", text: "\n\n— Your name" },
  ],
  Books: [
    { id: "part", label: "Add part heading", text: "\n\nPart I\n\n" },
    { id: "chapter", label: "Add chapter heading", text: "\n\nChapter 1\n\n" },
  ],
  Notes: [
    { id: "heading", label: "Add heading", text: "\n\nHeading:\n" },
    { id: "bullet", label: "Add bullets", text: "\n- \n- \n- " },
  ],
  Thoughts: [
    { id: "question", label: "Add question prompt", text: "\n\nWhat changed here?\n" },
    { id: "divider", label: "Add reflection break", text: "\n\n—\n\n" },
  ],
};

const getDraftStorageKey = (userId = "") =>
  userId ? `${STORAGE_KEY}:${userId}` : STORAGE_KEY;

const getInitialForm = (user) => ({
  title: "",
  subtitle: "",
  snippet: "",
  content: "",
  language: user?.creatorSettings?.defaultLanguage || "English",
  mood: "Reflective",
  tags: "",
  series: "",
  chapter: "",
  visibility: "Public",
  commentsEnabled: user?.creatorSettings?.allowComments ?? true,
  ownershipConfirmed: false,
});

const estimateReadTime = (text) => {
  const words = String(text).trim().split(/\s+/).filter(Boolean).length;
  if (!words) return "0 min";
  return `${Math.max(1, Math.ceil(words / 200))} min`;
};

const clipText = (text = "", max = 180) => {
  const clean = String(text).replace(/\s+/g, " ").trim();
  if (!clean) return "";
  return clean.length > max ? `${clean.slice(0, max).trim()}...` : clean;
};

const readStorageObject = (key) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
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

const createPreviewUrl = (file) => {
  try {
    if (file?.type?.startsWith("image/") || file?.type === "application/pdf") {
      return URL.createObjectURL(file);
    }
  } catch {
    return "";
  }

  return "";
};

const StatCard = ({ label, value }) => (
  <div className="rounded-2xl border border-slate-200/70 bg-white/80 p-4 dark:border-slate-700 dark:bg-slate-900/70">
    <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
      {label}
    </p>
    <p className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">
      {value}
    </p>
  </div>
);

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

const Upload = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  usePageTitle("Upload");

  const editId = searchParams.get("edit");

  const [hasHydrated, setHasHydrated] = useState(false);
  const [mode, setMode] = useState("write");
  const [contentType, setContentType] = useState(
    user?.creatorSettings?.defaultCategory || "Stories"
  );
  const [uploadType, setUploadType] = useState("Notes Images");
  const [form, setForm] = useState(() => getInitialForm(user));
  const [filesInfo, setFilesInfo] = useState([]);
  const [coverImageInfo, setCoverImageInfo] = useState(null);
  const [message, setMessage] = useState("");
  const [publishedItems, setPublishedItems] = useState([]);
  const [loadingPublished, setLoadingPublished] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const [currentDraftId, setCurrentDraftId] = useState(null);
  const [saveStatus, setSaveStatus] = useState("idle");
  const [lastSavedAt, setLastSavedAt] = useState("");
  const [loadingEditorItem, setLoadingEditorItem] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  const messageTimerRef = useRef(null);
  const autosavePauseTimerRef = useRef(null);
  const saveInFlightRef = useRef(false);
  const suppressAutosaveRef = useRef(false);
  const latestStateRef = useRef({
    mode,
    contentType,
    uploadType,
    form,
    filesInfo,
    coverImageInfo,
  });
  const defaultCategory = user?.creatorSettings?.defaultCategory || "Stories";
  const defaultLanguage = user?.creatorSettings?.defaultLanguage || "English";
  const defaultCommentsEnabled = user?.creatorSettings?.allowComments ?? true;

  const revokeObjectUrlIfNeeded = useCallback((value = "") => {
    if (!String(value || "").startsWith("blob:")) {
      return;
    }

    try {
      URL.revokeObjectURL(value);
    } catch {
      // ignore revoke errors
    }
  }, []);

  const revokeFilePreviewList = useCallback(
    (inputFiles = []) => {
      inputFiles.forEach((file) => {
        revokeObjectUrlIfNeeded(file?.previewUrl || "");
      });
    },
    [revokeObjectUrlIfNeeded]
  );

  const revokeCoverPreview = useCallback(
    (cover) => {
      revokeObjectUrlIfNeeded(cover?.previewUrl || "");
    },
    [revokeObjectUrlIfNeeded]
  );

  const showMessage = useCallback((text, duration = 2200) => {
    setMessage(text);

    if (messageTimerRef.current) {
      clearTimeout(messageTimerRef.current);
    }

    messageTimerRef.current = setTimeout(() => {
      setMessage("");
    }, duration);
  }, []);

  const pauseAutosaveBriefly = useCallback(() => {
    suppressAutosaveRef.current = true;

    if (autosavePauseTimerRef.current) {
      clearTimeout(autosavePauseTimerRef.current);
    }

    autosavePauseTimerRef.current = setTimeout(() => {
      suppressAutosaveRef.current = false;
    }, 0);
  }, []);

  const clearEditQueryParam = useCallback(() => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("edit");
    setSearchParams(nextParams, { replace: true });
  }, [searchParams, setSearchParams]);

  const buildBackupFiles = (inputFiles) =>
    inputFiles.map((file) => ({
      id: file.id,
      name: file.name,
      size: file.size,
      type: file.type,
      warnings: file.warnings || [],
      isValid: file.isValid !== false,
      persistedPath: file.persistedPath || "",
      source: file.source || "draft",
      fileSizeNumber: file.fileSizeNumber || 0,
      previewUrl: file.previewUrl || "",
    }));

  const buildBackupCover = (cover) => {
    if (!cover) return null;

    return {
      name: cover.name || "",
      type: cover.type || "image",
      persistedPath: cover.persistedPath || "",
      previewUrl: cover.previewUrl || "",
      source: cover.source || "draft",
      isValid: cover.isValid !== false,
    };
  };

  const buildBackupPayload = useCallback(() => ({
    ownerId: user?.id || "",
    currentDraftId,
    mode,
    contentType,
    uploadType,
    form,
    lastSavedAt,
    filesInfo: buildBackupFiles(filesInfo),
    coverImageInfo: buildBackupCover(coverImageInfo),
  }), [
    user?.id,
    currentDraftId,
    mode,
    contentType,
    uploadType,
    form,
    lastSavedAt,
    filesInfo,
    coverImageInfo,
  ]);

  const getEditorFormFromItem = useCallback((item) => ({
    title: item.title || "",
    subtitle: item.subtitle || "",
    snippet: item.snippet || "",
    content: item.content || "",
    language: item.language || defaultLanguage,
    mood: item.mood || "Reflective",
    tags: item.rawTags || (item.tags || []).join(", "),
    series: item.series || "",
    chapter: item.chapter || "",
    visibility: item.visibility || "Public",
    commentsEnabled: item.commentsEnabled ?? true,
    ownershipConfirmed: item.ownershipConfirmed ?? false,
  }), [defaultLanguage]);

  const loadItemIntoEditor = useCallback((
    item,
    {
      keepDraftConnection = false,
      toastText = "",
      scrollToTop = true,
    } = {}
  ) => {
    pauseAutosaveBriefly();
    revokeFilePreviewList(latestStateRef.current.filesInfo);
    revokeCoverPreview(latestStateRef.current.coverImageInfo);

    setMode(item.mode || "write");
    setContentType(item.contentType || "Stories");
    setUploadType(item.uploadType || "Notes Images");
    setFilesInfo(item.mode === "upload" ? item.files || [] : []);
    setCoverImageInfo(
      item.coverImage
        ? {
            ...item.coverImage,
            source:
              item.coverImage?.source === "auto-signature-cover"
                ? "auto-signature-cover"
                : "remote-manual",
          }
        : null
    );
    setForm(getEditorFormFromItem(item));
    setCurrentDraftId(keepDraftConnection ? item.id : null);
    setLastSavedAt(item.updatedAt || item.createdAt || "");
    setSaveStatus(keepDraftConnection ? "saved" : "idle");
    setIsDirty(false);

    if (toastText) {
      showMessage(toastText);
    }

    if (scrollToTop) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [
    getEditorFormFromItem,
    pauseAutosaveBriefly,
    revokeFilePreviewList,
    revokeCoverPreview,
    showMessage,
  ]);

  const hasMeaningfulDraftContent = useMemo(() => {
    if (mode === "write") {
      return Boolean(
        String(form.title || "").trim() ||
          String(form.subtitle || "").trim() ||
          String(form.snippet || "").trim() ||
          String(form.content || "").trim() ||
          String(form.tags || "").trim() ||
          String(form.series || "").trim() ||
          String(form.chapter || "").trim() ||
          coverImageInfo
      );
    }

    return Boolean(
      String(form.title || "").trim() ||
        String(form.subtitle || "").trim() ||
        filesInfo.length > 0 ||
        coverImageInfo
    );
  }, [mode, form, filesInfo, coverImageInfo]);

  const hasDetachedDraftFiles =
    mode === "upload" &&
    filesInfo.some((file) => !file.file && !file.persistedPath);

  const hasDetachedCoverImage =
    !!coverImageInfo &&
    !coverImageInfo.file &&
    !coverImageInfo.persistedPath;
  const autoCoverKey = useMemo(() => {
    return JSON.stringify({
      mode,
      contentType,
      uploadType,
      title: form.title || "",
      subtitle: form.subtitle || "",
      language: form.language || "",
      series: form.series || "",
      chapter: form.chapter || "",
      username: user?.username || "",
      name: user?.name || "",
      draftId: currentDraftId || "",
    });
  }, [
    mode,
    contentType,
    uploadType,
    form.title,
    form.subtitle,
    form.language,
    form.series,
    form.chapter,
    user?.username,
    user?.name,
    currentDraftId,
  ]);

  useEffect(() => {
    latestStateRef.current = {
      mode,
      contentType,
      uploadType,
      form,
      filesInfo,
      coverImageInfo,
    };
  }, [mode, contentType, uploadType, form, filesInfo, coverImageInfo]);

  useEffect(() => {
    const hasManualCover =
      coverImageInfo?.source === "local-manual" ||
      coverImageInfo?.source === "remote-manual";

    const hasPersistedNonAutoCover =
      !!coverImageInfo?.persistedPath &&
      coverImageInfo?.source !== "auto-signature-cover";

    if (hasManualCover || hasPersistedNonAutoCover) {
      return;
    }

    const generatedCover = generateSignatureCoverImageInfo({
      mode,
      contentType,
      uploadType,
      title: form.title || "",
      subtitle: form.subtitle || "",
      language: form.language || "English",
      authorName: user?.name || "",
      username: user?.username || "",
      series: form.series || "",
      chapter: form.chapter || "",
      seed: autoCoverKey,
    });

    setCoverImageInfo((prev) => {
      const alreadySameAutoCover =
        prev?.source === "auto-signature-cover" &&
        prev?.generatedFromKey === autoCoverKey;

      if (alreadySameAutoCover) {
        revokeCoverPreview(generatedCover);
        return prev;
      }

      revokeCoverPreview(prev);

      return {
        ...generatedCover,
        generatedFromKey: autoCoverKey,
      };
    });
  }, [
    mode,
    contentType,
    uploadType,
    form.title,
    form.subtitle,
    form.language,
    form.series,
    form.chapter,
    user?.name,
    user?.username,
    autoCoverKey,
    coverImageInfo?.source,
    coverImageInfo?.persistedPath,
    coverImageInfo?.generatedFromKey,
    revokeCoverPreview,
  ]);

  useEffect(() => {
    if (authLoading) return;

    pauseAutosaveBriefly();

    const nextForm = getInitialForm({
      creatorSettings: {
        defaultLanguage,
        allowComments: defaultCommentsEnabled,
      },
    });
    setForm(nextForm);
    setMode("write");
    setContentType(defaultCategory);
    setUploadType("Notes Images");
    revokeFilePreviewList(latestStateRef.current.filesInfo);
    revokeCoverPreview(latestStateRef.current.coverImageInfo);
    setFilesInfo([]);
    setCoverImageInfo(null);
    setCurrentDraftId(null);
    setLastSavedAt("");
    setSaveStatus("idle");
    setIsDirty(false);

    const userKey = getDraftStorageKey(user?.id);
    const savedDraft = user?.id ? readStorageObject(userKey) : null;

    if (savedDraft && savedDraft.ownerId === user.id) {
      if (savedDraft.mode) setMode(savedDraft.mode);
      if (savedDraft.contentType) setContentType(savedDraft.contentType);
      if (savedDraft.uploadType) setUploadType(savedDraft.uploadType);
      if (savedDraft.currentDraftId) setCurrentDraftId(savedDraft.currentDraftId);
      if (savedDraft.lastSavedAt) setLastSavedAt(savedDraft.lastSavedAt);

      if (savedDraft.form) {
        setForm((prev) => ({
          ...prev,
          ...savedDraft.form,
        }));
      }

      if (Array.isArray(savedDraft.filesInfo)) {
        setFilesInfo(savedDraft.filesInfo);
      }

      if (savedDraft.coverImageInfo) {
        setCoverImageInfo(savedDraft.coverImageInfo);
      }
    }

    setHasHydrated(true);

    return () => {
      if (messageTimerRef.current) {
        clearTimeout(messageTimerRef.current);
      }

      if (autosavePauseTimerRef.current) {
        clearTimeout(autosavePauseTimerRef.current);
      }
    };
  }, [
    authLoading,
    user?.id,
    defaultCategory,
    defaultLanguage,
    defaultCommentsEnabled,
    pauseAutosaveBriefly,
    revokeFilePreviewList,
    revokeCoverPreview,
  ]);

  useEffect(() => {
    return () => {
      revokeFilePreviewList(latestStateRef.current.filesInfo);
      revokeCoverPreview(latestStateRef.current.coverImageInfo);
    };
  }, [revokeFilePreviewList, revokeCoverPreview]);

  useEffect(() => {
    if (!hasHydrated || !user?.id) return;

    localStorage.setItem(
      getDraftStorageKey(user.id),
      JSON.stringify(buildBackupPayload())
    );
  }, [hasHydrated, user?.id, buildBackupPayload]);

  useEffect(() => {
    if (authLoading) return;

    if (!user?.id) {
      setPublishedItems([]);
      return;
    }

    let active = true;

    const loadPublished = async () => {
      setLoadingPublished(true);

      try {
        const items = await fetchMyPublishedItems(user.id, user);
        if (active) {
          setPublishedItems(items);
        }
      } catch (error) {
        console.error("Failed to load published content:", error);
        if (active) {
          showMessage("Published content load nahi ho paaya.");
        }
      } finally {
        if (active) {
          setLoadingPublished(false);
        }
      }
    };

    void loadPublished();

    return () => {
      active = false;
    };
  }, [authLoading, user, showMessage]);

  useEffect(() => {
    if (!hasHydrated || authLoading || !user?.id || !editId) return;

    let active = true;

    const loadRequestedItem = async () => {
      setLoadingEditorItem(true);

      try {
        const item = await fetchMyContentItemById(editId, user.id, user);

        if (!active) return;

        if (!item) {
          showMessage("Requested draft nahi mila.");
          clearEditQueryParam();
          return;
        }

        if (item.status === "draft") {
          loadItemIntoEditor(item, {
            keepDraftConnection: true,
            toastText: "Draft loaded.",
            scrollToTop: false,
          });
          return;
        }

        loadItemIntoEditor(item, {
          keepDraftConnection: false,
          toastText:
            "Published item editor me load ho gaya. Save draft dabane par nayi draft banegi.",
          scrollToTop: false,
        });
      } catch (error) {
        console.error("Failed to load editor item:", error);
        if (active) {
          showMessage("Editor item load nahi ho paaya.");
        }
      } finally {
        if (active) {
          setLoadingEditorItem(false);
        }
      }
    };

    void loadRequestedItem();

    return () => {
      active = false;
    };
  }, [
    hasHydrated,
    authLoading,
    user,
    editId,
    clearEditQueryParam,
    loadItemIntoEditor,
    showMessage,
  ]);

  useEffect(() => {
    if (!hasHydrated) return;

    const shouldWarn = isDirty || saveStatus === "saving";

    if (!shouldWarn) return;

    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [hasHydrated, isDirty, saveStatus]);

  const getCurrentEditorSnapshot = useCallback(() => {
    const current = latestStateRef.current;

    return JSON.stringify({
      mode: current.mode,
      contentType: current.contentType,
      uploadType: current.uploadType,
      form: {
        title: current.form.title || "",
        subtitle: current.form.subtitle || "",
        snippet: current.form.snippet || "",
        content: current.form.content || "",
        language: current.form.language || "",
        mood: current.form.mood || "",
        tags: current.form.tags || "",
        series: current.form.series || "",
        chapter: current.form.chapter || "",
        visibility: current.form.visibility || "",
        commentsEnabled: !!current.form.commentsEnabled,
        ownershipConfirmed: !!current.form.ownershipConfirmed,
      },
      filesInfo: (current.filesInfo || []).map((file) => ({
        id: file.id || "",
        name: file.name || "",
        type: file.type || "",
        fileSizeNumber: file.fileSizeNumber || 0,
        persistedPath: file.persistedPath || "",
        hasLiveFile: !!file.file,
      })),
      coverImageInfo: current.coverImageInfo
        ? {
            name: current.coverImageInfo.name || "",
            type: current.coverImageInfo.type || "",
            persistedPath: current.coverImageInfo.persistedPath || "",
            hasLiveFile: !!current.coverImageInfo.file,
          }
        : null,
    });
  }, []);

  const performSaveDraft = useCallback(async ({ showSuccessToast = false } = {}) => {
    if (authLoading || !user?.id) {
      showMessage("Session load ho rahi hai, ek baar phir try karo.");
      return null;
    }

    if (!hasMeaningfulDraftContent) {
      showMessage("Pehle thoda content likho ya add karo.");
      return null;
    }

    if (hasDetachedDraftFiles) {
      showMessage(
        "Reload ke baad upload files ko save karne se pehle dubara select karo."
      );
      return null;
    }

    if (hasDetachedCoverImage) {
      showMessage(
        "Reload ke baad cover image ko save karne se pehle dubara select karo."
      );
      return null;
    }

    if (saveInFlightRef.current) {
      return null;
    }

    const snapshotBeforeSave = getCurrentEditorSnapshot();

    saveInFlightRef.current = true;
    setSaveStatus("saving");

    try {
      const current = latestStateRef.current;

      const savedItem = await saveDraftItem({
        contentId: currentDraftId,
        authorId: user.id,
        currentUser: user,
        mode: current.mode,
        contentType: current.contentType,
        uploadType: current.uploadType,
        form: current.form,
        filesInfo: current.filesInfo,
        coverImageInfo: current.coverImageInfo,
      });

      pauseAutosaveBriefly();

      revokeFilePreviewList(latestStateRef.current.filesInfo);
      revokeCoverPreview(latestStateRef.current.coverImageInfo);
      setCurrentDraftId(savedItem.id);
      setLastSavedAt(savedItem.updatedAt || new Date().toISOString());
      setSaveStatus("saved");

      if (savedItem.mode === "upload") {
        setFilesInfo(savedItem.files || []);
      }

      setCoverImageInfo(savedItem.coverImage || null);

      const snapshotAfterSave = getCurrentEditorSnapshot();
      const editorChangedDuringSave = snapshotAfterSave !== snapshotBeforeSave;

      setIsDirty(editorChangedDuringSave ? true : false);

      if (showSuccessToast) {
        showMessage("Draft saved to database.");
      }

      return savedItem;
    } catch (error) {
      console.error("Draft save failed:", error);

      const text = String(error?.message || "");

      if (text.includes("Draft nahi mila")) {
        setCurrentDraftId(null);
        showMessage("Purana draft nahi mila. Agla save nayi draft bana dega.");
      } else {
        showMessage(error.message || "Draft save failed.");
      }

      setSaveStatus("error");
      return null;
    } finally {
      saveInFlightRef.current = false;
    }
  }, [
    authLoading,
    user,
    hasMeaningfulDraftContent,
    hasDetachedDraftFiles,
    hasDetachedCoverImage,
    currentDraftId,
    getCurrentEditorSnapshot,
    pauseAutosaveBriefly,
    revokeFilePreviewList,
    revokeCoverPreview,
    showMessage,
  ]);

  useEffect(() => {
    if (!hasHydrated) return;
    if (authLoading || !user?.id) return;
    if (loadingEditorItem) return;
    if (suppressAutosaveRef.current) return;
    if (!isDirty) return;
    if (!hasMeaningfulDraftContent) return;
    if (hasDetachedDraftFiles) return;
    if (hasDetachedCoverImage) return;

    const timer = setTimeout(() => {
      void performSaveDraft();
    }, AUTOSAVE_DELAY);

    return () => clearTimeout(timer);
  }, [
    hasHydrated,
    authLoading,
    user?.id,
    loadingEditorItem,
    isDirty,
    hasMeaningfulDraftContent,
    hasDetachedDraftFiles,
    hasDetachedCoverImage,
    mode,
    contentType,
    uploadType,
    form,
    filesInfo,
    coverImageInfo,
    performSaveDraft,
  ]);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setIsDirty(true);
  };

  const appendText = (text) => {
    setForm((prev) => ({
      ...prev,
      content: `${prev.content || ""}${text}`,
    }));
    setIsDirty(true);
  };

  const handleApplyTemplate = (template) => {
    setForm((prev) => ({
      ...prev,
      title: prev.title || template.title,
      subtitle: prev.subtitle || template.subtitle,
      snippet: prev.snippet || template.subtitle,
      content: prev.content
        ? `${prev.content}\n\n${template.content}`
        : template.content,
    }));

    setIsDirty(true);
    showMessage("Template applied.");
  };

  const handleSaveDraft = async () => {
    await performSaveDraft({ showSuccessToast: true });
  };

  const handleClearDraft = async () => {
    const shouldDeleteConnectedDraft = !!currentDraftId;

    try {
      if (shouldDeleteConnectedDraft) {
        await deleteMyContentItem(currentDraftId);
      }

      pauseAutosaveBriefly();

      const nextForm = getInitialForm({
        creatorSettings: {
          defaultLanguage,
          allowComments: defaultCommentsEnabled,
        },
      });

      revokeFilePreviewList(latestStateRef.current.filesInfo);
      revokeCoverPreview(latestStateRef.current.coverImageInfo);

      setForm(nextForm);
      setFilesInfo([]);
      setCoverImageInfo(null);
      setCurrentDraftId(null);
      setLastSavedAt("");
      setSaveStatus("idle");
      setIsDirty(false);

      if (user?.id) {
        localStorage.removeItem(getDraftStorageKey(user.id));
      }
      clearEditQueryParam();

      showMessage(
        shouldDeleteConnectedDraft
          ? "Draft cleared and removed from database."
          : "Draft cleared."
      );
    } catch (error) {
      console.error("Clear draft failed:", error);
      showMessage("Draft clear nahi ho paaya.");
    }
  };

  const handleFilesChange = (event) => {
    const selectedFiles = Array.from(event.target.files || []);

    const nextFiles = selectedFiles.map((file, index) => {
      const warnings = [];

      if (file.size > 25 * 1024 * 1024) {
        warnings.push("File exceeds 25 MB.");
      }

      if (uploadType === "Notes Images" && !file.type.startsWith("image/")) {
        warnings.push("Only image files are ideal here.");
      }

      if (
        (uploadType === "Notes PDF" || uploadType === "Book PDF") &&
        file.type !== "application/pdf"
      ) {
        warnings.push("Only PDF files are allowed for this type.");
      }

      return {
        id: `${file.name}-${index}-${Date.now()}`,
        name: file.name,
        size: formatBytes(file.size),
        fileSizeNumber: file.size,
        type: file.type || "Unknown",
        file,
        previewUrl: createPreviewUrl(file),
        persistedPath: "",
        warnings,
        isValid: warnings.length === 0,
        source: "local",
      };
    });

    setFilesInfo((prev) => {
      revokeFilePreviewList(prev);
      return nextFiles;
    });
    setIsDirty(true);

    if (nextFiles.length > 0) {
      showMessage("Files added successfully.");
    }
  };

  const handleCoverImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showMessage("Cover image ke liye image file select karo.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      showMessage("Cover image 10 MB se chhoti honi chahiye.");
      return;
    }

    setCoverImageInfo((prev) => {
      revokeCoverPreview(prev);

      return {
        name: file.name,
        type: file.type || "image",
        file,
        previewUrl: createPreviewUrl(file),
        persistedPath: "",
        source: "local-manual",
        isValid: true,
        generatedFromKey: null,
      };
    });

    setIsDirty(true);
    showMessage("Cover image added.");
    event.target.value = "";
  };

  const handleRemoveCoverImage = () => {
    setCoverImageInfo((prev) => {
      revokeCoverPreview(prev);
      return null;
    });

    setIsDirty(true);
    showMessage("Cover image removed.");
  };

  const handleRemoveFile = (fileId) => {
    setFilesInfo((prev) => {
      const fileToRemove = prev.find((file) => file.id === fileId);
      revokeObjectUrlIfNeeded(fileToRemove?.previewUrl || "");
      return prev.filter((file) => file.id !== fileId);
    });
    setIsDirty(true);
    showMessage("File removed.");
  };

  const wordCount = useMemo(() => {
    return String(form.content || "").trim().split(/\s+/).filter(Boolean).length;
  }, [form.content]);

  const readTime = useMemo(() => {
    return estimateReadTime(form.content);
  }, [form.content]);

  const checklist = useMemo(() => {
    const coverReady = !coverImageInfo || !hasDetachedCoverImage;

    if (mode === "write") {
      return [
        { label: "Title added", ok: !!String(form.title || "").trim() },
        { label: "Language selected", ok: !!form.language },
        { label: "Main content added", ok: wordCount > 20 },
        { label: "Visibility selected", ok: !!form.visibility },
        { label: "Cover image ready", ok: coverReady },
      ];
    }

    return [
      { label: "Files attached", ok: filesInfo.length > 0 },
      {
        label: "Every file passes basic checks",
        ok: filesInfo.length > 0 && filesInfo.every((file) => file.isValid),
      },
      { label: "Title added", ok: !!String(form.title || "").trim() },
      { label: "Ownership confirmed", ok: !!form.ownershipConfirmed },
      { label: "Language selected", ok: !!form.language },
      { label: "Cover image ready", ok: coverReady },
    ];
  }, [mode, form, filesInfo, wordCount, coverImageInfo, hasDetachedCoverImage]);

  const readyToPublish = checklist.every((item) => item.ok);
  const activeTemplates = TEMPLATE_LIBRARY[contentType] || [];
  const activeQuickInserts = QUICK_INSERTS[contentType] || [];
  const totalPublished = publishedItems.length;
  const latestPublishedItem = publishedItems[0] || null;

  const buildLivePreviewEntry = () => {
    return {
      id: currentDraftId || "live-preview",
      status: currentDraftId ? "draft-preview" : "preview",
      mode,
      displayType: mode === "write" ? contentType : uploadType,
      contentType,
      uploadType,
      title: String(form.title || "").trim(),
      subtitle: String(form.subtitle || "").trim(),
      snippet: clipText(
        form.snippet || form.subtitle || form.content || form.title,
        180
      ),
      content: form.content,
      language: form.language,
      mood: mode === "write" ? form.mood : "",
      tags: String(form.tags || "")
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      rawTags: form.tags,
      series: form.series,
      chapter: form.chapter,
      visibility: form.visibility,
      commentsEnabled: !!form.commentsEnabled,
      ownershipConfirmed: !!form.ownershipConfirmed,
      coverImagePath: coverImageInfo?.persistedPath || "",
      coverImageUrl: coverImageInfo?.previewUrl || "",
      coverImage: coverImageInfo
        ? {
            name: coverImageInfo.name || "cover-image",
            previewUrl: coverImageInfo.previewUrl || "",
            persistedPath: coverImageInfo.persistedPath || "",
            type: "image",
            isValid: true,
            source: coverImageInfo.source || "local",
          }
        : null,
      files:
        mode === "upload"
          ? filesInfo.map((file) => ({
              ...file,
              previewUrl: file.previewUrl || "",
            }))
          : [],
      stats: {
        wordCount: mode === "write" ? wordCount : 0,
        readTime: mode === "write" ? readTime : "Viewer based",
        fileCount: mode === "upload" ? filesInfo.length : 0,
      },
      author: {
        name: user?.name || "Reader User",
        username: user?.username || "username",
        avatarUrl: user?.avatarUrl || "",
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  };

  const handleOpenLivePreview = () => {
    const hasWritePreview =
      mode === "write" &&
      (String(form.title || "").trim() ||
        String(form.subtitle || "").trim() ||
        String(form.content || "").trim() ||
        coverImageInfo);

    const hasUploadPreview =
      mode === "upload" &&
      (String(form.title || "").trim() ||
        String(form.subtitle || "").trim() ||
        filesInfo.length > 0 ||
        coverImageInfo);

    if (!hasWritePreview && !hasUploadPreview) {
      showMessage("Pehle thoda content add karo, phir preview kholo.");
      return;
    }

    navigate("/reader", {
      state: {
        publishedItem: buildLivePreviewEntry(),
        source: "upload-live-preview",
      },
    });
  };

  const handlePublish = async () => {
    if (authLoading || !user?.id) {
      showMessage("Session load ho rahi hai, ek baar phir try karo.");
      return;
    }

    if (!readyToPublish) {
      showMessage("Please complete the checklist before publishing.");
      return;
    }

    if (hasDetachedDraftFiles) {
      showMessage(
        "Reload ke baad upload files ko publish karne se pehle dubara select karo."
      );
      return;
    }

    if (hasDetachedCoverImage) {
      showMessage(
        "Reload ke baad cover image ko publish karne se pehle dubara select karo."
      );
      return;
    }

    setPublishing(true);

    try {
      const current = latestStateRef.current;

      const publishFresh = () =>
        publishContentItem({
          authorId: user.id,
          currentUser: user,
          mode: current.mode,
          contentType: current.contentType,
          uploadType: current.uploadType,
          form: current.form,
          filesInfo: current.filesInfo,
          coverImageInfo: current.coverImageInfo,
        });

      let createdItem = null;

      if (currentDraftId) {
        try {
          createdItem = await publishExistingContentItem({
            contentId: currentDraftId,
            authorId: user.id,
            currentUser: user,
            mode: current.mode,
            contentType: current.contentType,
            uploadType: current.uploadType,
            form: current.form,
            filesInfo: current.filesInfo,
            coverImageInfo: current.coverImageInfo,
          });
        } catch (error) {
          const text = String(error?.message || "");
          if (
            text.includes("Content nahi mila") ||
            text.includes("Draft nahi mila")
          ) {
            setCurrentDraftId(null);
            createdItem = await publishFresh();
          } else {
            throw error;
          }
        }
      } else {
        createdItem = await publishFresh();
      }

      setPublishedItems((prev) => {
        const filtered = prev.filter((item) => item.id !== createdItem.id);
        return [createdItem, ...filtered];
      });

      if (user?.id) {
        localStorage.removeItem(getDraftStorageKey(user.id));
      }
      localStorage.setItem(
        LAST_PUBLISHED_STORAGE_KEY,
        JSON.stringify(createdItem)
      );

      setCurrentDraftId(null);
      setSaveStatus("idle");
      setLastSavedAt("");
      setIsDirty(false);
      setCoverImageInfo(createdItem.coverImage || null);
      clearEditQueryParam();

      showMessage("Published to Supabase successfully.");
    } catch (error) {
      console.error("Publish failed:", error);
      showMessage(error.message || "Publish failed.");
    } finally {
      setPublishing(false);
    }
  };

  const handleLoadPublishedItem = (item) => {
    loadItemIntoEditor(item, {
      keepDraftConnection: false,
      toastText:
        "Published item editor me load ho gaya. Save draft dabane par nayi draft banegi.",
    });

    clearEditQueryParam();
  };

  const handleDeletePublishedItem = async (itemId) => {
    try {
      await deleteMyContentItem(itemId);
      const nextItems = publishedItems.filter((item) => item.id !== itemId);
      setPublishedItems(nextItems);

      if (currentDraftId === itemId) {
        setCurrentDraftId(null);
      }

      if (nextItems.length > 0) {
        localStorage.setItem(
          LAST_PUBLISHED_STORAGE_KEY,
          JSON.stringify(nextItems[0])
        );
      } else {
        localStorage.removeItem(LAST_PUBLISHED_STORAGE_KEY);
      }

      showMessage("Published item removed.");
    } catch (error) {
      console.error("Delete failed:", error);
      showMessage("Delete failed.");
    }
  };

  const handleOpenReaderPreview = (item) => {
    localStorage.setItem(LAST_PUBLISHED_STORAGE_KEY, JSON.stringify(item));

    navigate(`/reader/${item.id}`, {
      state: {
        publishedItem: item,
        source: "database-content",
      },
    });
  };

  const saveStatusText = useMemo(() => {
    if (loadingEditorItem) return "Loading editor item...";
    if (saveStatus === "saving") return "Saving...";
    if (saveStatus === "error") return "Save failed";
    if (saveStatus === "saved" && lastSavedAt) {
      return `Saved ${formatDateTime(lastSavedAt)}`;
    }
    if (currentDraftId) return "Draft connected";
    return "Not saved yet";
  }, [loadingEditorItem, saveStatus, lastSavedAt, currentDraftId]);

  const saveStatusClass = useMemo(() => {
    if (saveStatus === "error") {
      return "text-red-600 dark:text-red-400";
    }

    if (saveStatus === "saving") {
      return "text-amber-600 dark:text-amber-400";
    }

    if (saveStatus === "saved") {
      return "text-emerald-600 dark:text-emerald-400";
    }

    return "text-slate-500 dark:text-slate-400";
  }, [saveStatus]);

  return (
    <div className="space-y-8 pb-28">
      <section className="relative overflow-hidden rounded-[32px] border border-slate-200/70 bg-white/85 p-6 shadow-[0_15px_40px_rgba(15,23,42,0.06)] backdrop-blur-2xl dark:border-slate-700 dark:bg-slate-950/90 dark:shadow-[0_15px_60px_rgba(0,0,0,0.45)]">
        <div className="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-indigo-500/15 blur-3xl dark:bg-indigo-500/20" />
        <div className="absolute -bottom-16 -left-16 h-44 w-44 rounded-full bg-violet-500/15 blur-3xl dark:bg-violet-500/20" />

        <div className="relative">
          <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
            Creator workspace
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Create or upload content
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-400 sm:text-base">
            Write directly on the platform or upload existing notes and PDFs.
            Publishing now stays user-safe even after account switch.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className={`text-sm font-medium ${saveStatusClass}`}>
              {saveStatusText}
            </span>

            {currentDraftId ? (
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                Draft ID connected
              </span>
            ) : null}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={saveStatus === "saving" || loadingEditorItem}
              className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-70 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {saveStatus === "saving" ? "Saving..." : "Save draft"}
            </button>

            <button
              type="button"
              onClick={handleClearDraft}
              disabled={saveStatus === "saving" || loadingEditorItem}
              className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-70 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Clear draft
            </button>

            <button
              type="button"
              onClick={handleOpenLivePreview}
              className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Open live preview
            </button>

            <button
              type="button"
              disabled={publishing || loadingEditorItem}
              onClick={handlePublish}
              className="rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-medium text-white shadow-[0_8px_25px_rgba(99,102,241,0.35)] transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {publishing
                ? "Publishing..."
                : currentDraftId
                ? "Publish draft"
                : "Publish"}
            </button>

            {message ? (
              <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                {message}
              </span>
            ) : null}
          </div>
        </div>
      </section>

      <section className="rounded-[28px] border border-slate-200/70 bg-white/85 p-6 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-slate-700 dark:bg-slate-950/85 dark:shadow-[0_10px_45px_rgba(0,0,0,0.4)]">
        <div className="flex flex-col gap-6 xl:flex-row">
          <div className="xl:w-[320px]">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Cover image
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
              Yeh card cover, thumbnail aur front visual ke liye use hogi.
              Image cut nahi hogi — box me fit hogi.
            </p>

            {hasDetachedCoverImage ? (
              <div className="mt-4 rounded-[20px] border border-amber-200/70 bg-amber-50/80 p-4 text-sm text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
                Reload ke baad cover image metadata restore ho gayi hai, lekin save ya publish karne ke liye cover image ko ek baar dubara select karna padega.
              </div>
            ) : null}
          </div>

          <div className="flex-1">
            <div className="rounded-[28px] border border-slate-200/70 bg-white/80 p-5 dark:border-slate-700 dark:bg-slate-900/70">
              <div className="flex flex-col gap-4 lg:flex-row">
                <div className="flex h-[220px] w-full items-center justify-center rounded-[24px] border border-dashed border-slate-300 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950/60 lg:w-[260px]">
                  {coverImageInfo?.previewUrl ? (
                    <img
                      src={coverImageInfo.previewUrl}
                      alt={coverImageInfo.name || "Cover preview"}
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <div className="text-center">
                      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-200 text-xl font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        C
                      </div>
                      <p className="mt-4 text-sm font-medium text-slate-700 dark:text-slate-300">
                        No cover selected
                      </p>
                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                        Add a front visual for your content
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <div className="rounded-[24px] border border-slate-200/70 bg-white/90 p-4 dark:border-slate-700 dark:bg-slate-950/70">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      Cover actions
                    </p>

                    <div className="mt-4 flex flex-wrap gap-3">
                      <label className="inline-flex cursor-pointer items-center rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-medium text-white shadow-[0_8px_25px_rgba(99,102,241,0.35)] transition hover:scale-[1.02]">
                        {coverImageInfo ? "Replace cover" : "Add cover"}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/jpg"
                          onChange={handleCoverImageChange}
                          className="hidden"
                        />
                      </label>

                      {coverImageInfo ? (
                        <button
                          type="button"
                          onClick={handleRemoveCoverImage}
                          className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          Remove cover
                        </button>
                      ) : null}
                    </div>

                    <div className="mt-4 text-xs leading-6 text-slate-500 dark:text-slate-400">
                      Recommended: vertical cover or clean poster-style image. Large image bhi box ke hisaab se fit hogi.
                    </div>

                    {coverImageInfo ? (
                      <div className="mt-4 rounded-[20px] border border-slate-200/70 bg-slate-50/80 p-4 text-sm dark:border-slate-700 dark:bg-slate-900/60">
                        <p className="font-medium text-slate-900 dark:text-white">
                          {coverImageInfo.name || "cover-image"}
                        </p>
                        <p className="mt-1 text-slate-500 dark:text-slate-400">
                        {coverImageInfo.source === "auto-signature-cover"
  ? "System-generated signature cover"
  : coverImageInfo.persistedPath
  ? "Saved cover image"
  : "New cover image selected"}
                        </p>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <section className="rounded-[28px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-slate-700 dark:bg-slate-950/85 dark:shadow-[0_10px_45px_rgba(0,0,0,0.4)]">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Choose mode
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setMode("write");
                  setIsDirty(true);
                }}
                className={`rounded-[24px] border px-5 py-4 text-left transition-all duration-300 ${
                  mode === "write"
                    ? "border-transparent bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-[0_10px_28px_rgba(99,102,241,0.35)]"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800"
                }`}
              >
                <p className="text-sm font-semibold">Write on platform</p>
                <p
                  className={`mt-1 text-xs ${
                    mode === "write"
                      ? "text-white/80"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  Best for stories, shayari, thoughts, and typed notes.
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode("upload");
                  setIsDirty(true);
                }}
                className={`rounded-[24px] border px-5 py-4 text-left transition-all duration-300 ${
                  mode === "upload"
                    ? "border-transparent bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-[0_10px_28px_rgba(99,102,241,0.35)]"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800"
                }`}
              >
                <p className="text-sm font-semibold">Upload existing content</p>
                <p
                  className={`mt-1 text-xs ${
                    mode === "upload"
                      ? "text-white/80"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  Best for handwritten notes, PDFs, and ready-made files.
                </p>
              </button>
            </div>
          </section>

          {mode === "write" ? (
            <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
              <section className="rounded-[28px] border border-slate-200/70 bg-white/85 p-6 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-slate-700 dark:bg-slate-950/85 dark:shadow-[0_10px_45px_rgba(0,0,0,0.4)]">
                <div className="grid gap-4 md:grid-cols-2">
                  <CustomSelect
                    label="Content type"
                    value={contentType}
                    onChange={(value) => {
                      setContentType(value);
                      setIsDirty(true);
                    }}
                    options={CONTENT_TYPES}
                  />

                  <CustomSelect
                    label="Language"
                    value={form.language}
                    onChange={(value) => updateField("language", value)}
                    options={LANGUAGES}
                  />

                  <div className="md:col-span-2">
                    <label className="mb-2 block text-sm font-medium text-slate-800 dark:text-slate-200">
                      Title
                    </label>
                    <input
                      type="text"
                      value={form.title}
                      onChange={(e) => updateField("title", e.target.value)}
                      placeholder="Write a strong title"
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-indigo-500 dark:focus:ring-indigo-500/20"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="mb-2 block text-sm font-medium text-slate-800 dark:text-slate-200">
                      Subtitle / hook
                    </label>
                    <input
                      type="text"
                      value={form.subtitle}
                      onChange={(e) => updateField("subtitle", e.target.value)}
                      placeholder="Add a short hook"
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-indigo-500 dark:focus:ring-indigo-500/20"
                    />
                  </div>

                  <CustomSelect
                    label="Mood"
                    value={form.mood}
                    onChange={(value) => updateField("mood", value)}
                    options={MOODS}
                  />

                  <CustomSelect
                    label="Visibility"
                    value={form.visibility}
                    onChange={(value) => updateField("visibility", value)}
                    options={VISIBILITY_OPTIONS}
                  />

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-800 dark:text-slate-200">
                      Series
                    </label>
                    <input
                      type="text"
                      value={form.series}
                      onChange={(e) => updateField("series", e.target.value)}
                      placeholder="Optional"
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-indigo-500 dark:focus:ring-indigo-500/20"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-800 dark:text-slate-200">
                      Chapter / part
                    </label>
                    <input
                      type="text"
                      value={form.chapter}
                      onChange={(e) => updateField("chapter", e.target.value)}
                      placeholder="Chapter 1"
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-indigo-500 dark:focus:ring-indigo-500/20"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="mb-2 block text-sm font-medium text-slate-800 dark:text-slate-200">
                      Snippet
                    </label>
                    <textarea
                      rows={3}
                      value={form.snippet}
                      onChange={(e) => updateField("snippet", e.target.value)}
                      placeholder="Short preview for cards"
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-indigo-500 dark:focus:ring-indigo-500/20"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="mb-2 block text-sm font-medium text-slate-800 dark:text-slate-200">
                      Main content
                    </label>
                    <textarea
                      rows={18}
                      value={form.content}
                      onChange={(e) => updateField("content", e.target.value)}
                      placeholder="Start writing here..."
                      className="w-full rounded-[24px] border border-slate-200 bg-white px-4 py-4 text-sm leading-7 text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-indigo-500 dark:focus:ring-indigo-500/20"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-800 dark:text-slate-200">
                      Tags
                    </label>
                    <input
                      type="text"
                      value={form.tags}
                      onChange={(e) => updateField("tags", e.target.value)}
                      placeholder="comma, separated, tags"
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-indigo-500 dark:focus:ring-indigo-500/20"
                    />
                  </div>

                  <div className="flex items-end">
                    <div className="w-full rounded-[24px] border border-slate-200/70 bg-white/80 p-4 dark:border-slate-700 dark:bg-slate-900/70">
                      <label className="inline-flex items-center gap-3 text-sm font-medium text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={form.commentsEnabled}
                          onChange={(e) =>
                            updateField("commentsEnabled", e.target.checked)
                          }
                          className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        Enable comments for this post
                      </label>

                      <div className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                        {wordCount} words • {readTime}
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <aside className="space-y-5">
                <section className="rounded-[28px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-slate-700 dark:bg-slate-950/85 dark:shadow-[0_10px_45px_rgba(0,0,0,0.4)]">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Template starter
                  </h3>
                  <p className="mt-2 text-xs leading-6 text-slate-500 dark:text-slate-400">
                    Start from a strong structure instead of a blank page.
                  </p>

                  <div className="mt-4 space-y-3">
                    {activeTemplates.map((template) => (
                      <button
                        key={template.id}
                        type="button"
                        onClick={() => handleApplyTemplate(template)}
                        className="w-full rounded-[22px] border border-slate-200 bg-white p-4 text-left transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/80 dark:hover:bg-slate-800"
                      >
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {template.label}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {template.subtitle}
                        </p>
                      </button>
                    ))}
                  </div>
                </section>

                <section className="rounded-[28px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-slate-700 dark:bg-slate-950/85 dark:shadow-[0_10px_45px_rgba(0,0,0,0.4)]">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Quick inserts
                  </h3>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {activeQuickInserts.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => appendText(item.text)}
                        className="rounded-full bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </section>
              </aside>
            </div>
          ) : (
            <section className="rounded-[28px] border border-slate-200/70 bg-white/85 p-6 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-slate-700 dark:bg-slate-950/85 dark:shadow-[0_10px_45px_rgba(0,0,0,0.4)]">
              <div className="grid gap-4 md:grid-cols-2">
                <CustomSelect
                  label="Upload type"
                  value={uploadType}
                  onChange={(value) => {
                    setUploadType(value);
                    setIsDirty(true);
                  }}
                  options={UPLOAD_TYPES}
                />

                <CustomSelect
                  label="Language"
                  value={form.language}
                  onChange={(value) => updateField("language", value)}
                  options={LANGUAGES}
                />

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-slate-800 dark:text-slate-200">
                    Title
                  </label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => updateField("title", e.target.value)}
                    placeholder="Add a title for uploaded content"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-indigo-500 dark:focus:ring-indigo-500/20"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-slate-800 dark:text-slate-200">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={form.subtitle}
                    onChange={(e) => updateField("subtitle", e.target.value)}
                    placeholder="Describe the uploaded material"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-indigo-500 dark:focus:ring-indigo-500/20"
                  />
                </div>

                <CustomSelect
                  label="Visibility"
                  value={form.visibility}
                  onChange={(value) => updateField("visibility", value)}
                  options={VISIBILITY_OPTIONS}
                />

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-slate-800 dark:text-slate-200">
                    Select file(s)
                  </label>

                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-[24px] border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950/70 dark:hover:bg-slate-900">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      Click to upload
                    </span>
                    <span className="mt-2 text-xs leading-6 text-slate-500 dark:text-slate-400">
                      Notes Images = image files, Notes PDF / Book PDF = pdf files
                    </span>

                    <input
                      type="file"
                      multiple={uploadType === "Notes Images"}
                      accept={
                        uploadType === "Notes Images"
                          ? "image/png,image/jpeg,image/webp"
                          : "application/pdf"
                      }
                      onChange={handleFilesChange}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="md:col-span-2">
                  <label className="inline-flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={form.ownershipConfirmed}
                      onChange={(e) =>
                        updateField("ownershipConfirmed", e.target.checked)
                      }
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>
                      I confirm that I own this content or I have the right to
                      upload it.
                    </span>
                  </label>
                </div>
              </div>

              {hasDetachedDraftFiles ? (
                <div className="mt-5 rounded-[22px] border border-amber-200/70 bg-amber-50/80 p-4 text-sm text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
                  Reload ke baad upload file metadata restore ho gayi hai, lekin
                  save ya publish karne ke liye files ko ek baar dubara select
                  karna padega.
                </div>
              ) : null}

              {filesInfo.length > 0 ? (
                <div className="mt-5 space-y-3">
                  {filesInfo.map((file) => (
                    <div
                      key={file.id}
                      className="flex items-center justify-between gap-3 rounded-[22px] border border-slate-200/70 bg-white/80 p-4 dark:border-slate-700 dark:bg-slate-900/70"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                          {file.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {file.size} • {file.type}
                        </p>
                        {file.warnings?.length ? (
                          <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
                            {file.warnings.join(" ")}
                          </p>
                        ) : null}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveFile(file.id)}
                        className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
            </section>
          )}
        </div>

        <div className="space-y-5">
          <section className="rounded-[28px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-slate-700 dark:bg-slate-950/85 dark:shadow-[0_10px_45px_rgba(0,0,0,0.4)]">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Publishing summary
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
              <StatCard
                label="Mode"
                value={mode === "write" ? "Write" : "Upload"}
              />
              <StatCard
                label="Type"
                value={mode === "write" ? contentType : uploadType}
              />
              <StatCard
                label="Read time"
                value={mode === "write" ? readTime : "Viewer based"}
              />
              <StatCard
                label="Word count"
                value={mode === "write" ? wordCount : filesInfo.length}
              />
              <StatCard
                label="Cover"
                value={coverImageInfo ? "Added" : "Not added"}
              />
              <StatCard label="Published in DB" value={totalPublished} />
            </div>
          </section>

          <section className="rounded-[28px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-slate-700 dark:bg-slate-950/85 dark:shadow-[0_10px_45px_rgba(0,0,0,0.4)]">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Publish checklist
            </p>

            <div className="mt-4 space-y-3">
              {checklist.map((item) => (
                <ChecklistItem key={item.label} ok={item.ok} label={item.label} />
              ))}
            </div>
          </section>

          <section className="rounded-[28px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-slate-700 dark:bg-slate-950/85 dark:shadow-[0_10px_45px_rgba(0,0,0,0.4)]">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Reader preview
              </p>
              <button
                type="button"
                onClick={handleOpenLivePreview}
                className="rounded-full bg-slate-900 px-4 py-2 text-xs font-medium text-white transition hover:opacity-90 dark:bg-white dark:text-slate-900"
              >
                Open live preview
              </button>
            </div>

            <div className="mt-4 rounded-[24px] border border-slate-200/70 bg-white/90 p-5 dark:border-slate-700 dark:bg-slate-950">
              {coverImageInfo?.previewUrl ? (
                <div className="mb-5 flex h-[220px] items-center justify-center rounded-[20px] border border-slate-200/70 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/60">
                  <img
                    src={coverImageInfo.previewUrl}
                    alt={coverImageInfo.name || "Cover preview"}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              ) : null}

              <p className="text-xs font-medium uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                {form.series || "Series / collection"}
              </p>
              <h3 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {form.title || "Reader preview title"}
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">
                {form.subtitle || "A subtitle or one-line hook will appear here."}
              </p>
              <div className="mt-5 h-px bg-slate-200 dark:bg-slate-700" />
              <p className="mt-5 text-sm leading-7 text-slate-700 dark:text-slate-300">
                {mode === "write"
                  ? form.content.slice(0, 320) ||
                    "Your written content preview will appear here."
                  : filesInfo.length > 0
                  ? `${filesInfo.length} file(s) ready for presentation.`
                  : "Uploaded files will appear here."}
              </p>
            </div>
          </section>

          <section className="rounded-[28px] border border-slate-200/70 bg-white/85 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-slate-700 dark:bg-slate-950/85 dark:shadow-[0_10px_45px_rgba(0,0,0,0.4)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  My published content
                </p>
                <p className="mt-2 text-xs leading-6 text-slate-500 dark:text-slate-400">
                  This list is loaded from Supabase.
                </p>
              </div>

              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                {loadingPublished
                  ? "Loading..."
                  : `${totalPublished} item${totalPublished === 1 ? "" : "s"}`}
              </span>
            </div>

            {latestPublishedItem ? (
              <div className="mt-4 rounded-[22px] border border-indigo-200/70 bg-indigo-50/70 p-4 dark:border-indigo-500/20 dark:bg-indigo-500/10">
                <p className="text-xs font-medium uppercase tracking-wide text-indigo-700 dark:text-indigo-300">
                  Latest publish
                </p>
                <h4 className="mt-2 text-base font-semibold text-slate-900 dark:text-white">
                  {latestPublishedItem.title || "Untitled content"}
                </h4>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  {latestPublishedItem.snippet || "No snippet available yet."}
                </p>
                <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                  {latestPublishedItem.displayType} •{" "}
                  {formatDateTime(latestPublishedItem.createdAt)}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenReaderPreview(latestPublishedItem)}
                    className="rounded-full bg-slate-900 px-4 py-2 text-xs font-medium text-white transition hover:opacity-90 dark:bg-white dark:text-slate-900"
                  >
                    Open reader preview
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLoadPublishedItem(latestPublishedItem)}
                    className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Load into editor
                  </button>
                </div>
              </div>
            ) : null}

            {publishedItems.length > 0 ? (
              <div className="mt-5 space-y-3">
                {publishedItems.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-[22px] border border-slate-200/70 bg-white/80 p-4 dark:border-slate-700 dark:bg-slate-900/70"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                          {item.title || "Untitled content"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {item.displayType} • {formatDateTime(item.createdAt)}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenReaderPreview(item)}
                          className="rounded-full bg-slate-900 px-4 py-2 text-xs font-medium text-white transition hover:opacity-90 dark:bg-white dark:text-slate-900"
                        >
                          Open
                        </button>

                        <button
                          type="button"
                          onClick={() => handleLoadPublishedItem(item)}
                          className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          Load into editor
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeletePublishedItem(item.id)}
                          className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-medium text-red-700 transition hover:bg-red-100 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="mt-5 rounded-[22px] border border-dashed border-slate-300 bg-slate-50/80 p-5 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-400">
                Publish something once, and it will show up here from the database.
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default Upload;
