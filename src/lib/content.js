import { supabase } from "./supabase";
import { createNotification } from "./notifications";

const CONTENT_BUCKET = "content-files";
const COVER_BUCKET = "content-covers";
const SIGNED_URL_TTL = 60 * 60;

const profileCache = new Map();

const FALLBACK_COVER_PALETTES = [
  { from: "#4f46e5", to: "#7c3aed", accent: "#c4b5fd" },
  { from: "#2563eb", to: "#0891b2", accent: "#93c5fd" },
  { from: "#7c3aed", to: "#db2777", accent: "#f5d0fe" },
  { from: "#0f766e", to: "#2563eb", accent: "#99f6e4" },
  { from: "#ea580c", to: "#dc2626", accent: "#fdba74" },
];

const fetchLikeCountsMap = async (contentIds = []) => {
  const ids = [...new Set(contentIds.filter(Boolean))];
  if (!ids.length) return new Map();

  const { data, error } = await supabase
    .from("content_likes")
    .select("content_id")
    .in("content_id", ids);

  if (error) throw error;

  const countMap = new Map();

  (data || []).forEach((row) => {
    const current = countMap.get(row.content_id) || 0;
    countMap.set(row.content_id, current + 1);
  });

  return countMap;
};

const fetchLikedContentIdSet = async (userId, contentIds = []) => {
  if (!userId) return new Set();

  const ids = [...new Set(contentIds.filter(Boolean))];
  if (!ids.length) return new Set();

  const { data, error } = await supabase
    .from("content_likes")
    .select("content_id")
    .eq("user_id", userId)
    .in("content_id", ids);

  if (error) throw error;

  return new Set((data || []).map((row) => row.content_id));
};

const toDbVisibility = (value = "Public") => {
  if (value === "Private") return "private";
  if (value === "Followers only") return "followers_only";
  return "public";
};

const toUiVisibility = (value = "public") => {
  if (value === "private") return "Private";
  if (value === "followers_only") return "Followers only";
  return "Public";
};

const sanitizeFilename = (value = "") =>
  String(value)
    .toLowerCase()
    .replace(/[^a-z0-9.\-_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

const getFilenameFromPath = (value = "") => {
  const parts = String(value).split("/").filter(Boolean);
  return parts[parts.length - 1] || "";
};

const escapeSvgText = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const truncateText = (value = "", max = 32) => {
  const text = String(value || "").trim();
  if (!text) return "";
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
};

const getPaletteForSeed = (seed = "") => {
  const value = String(seed || "digital-library");
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(index);
    hash |= 0;
  }

  return FALLBACK_COVER_PALETTES[Math.abs(hash) % FALLBACK_COVER_PALETTES.length];
};

const buildFallbackCoverDataUrl = ({
  title = "Untitled",
  authorName = "Creator",
  contentType = "Story",
  language = "English",
}) => {
  const palette = getPaletteForSeed(`${title}-${authorName}-${contentType}-${language}`);

  const safeTitle = escapeSvgText(truncateText(title || "Untitled", 42));
  const safeAuthor = escapeSvgText(truncateText(authorName || "Creator", 28));
  const safeType = escapeSvgText(truncateText(contentType || "Story", 18));
  const safeLanguage = escapeSvgText(truncateText(language || "English", 18));

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1600" viewBox="0 0 1200 1600" fill="none">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1200" y2="1600" gradientUnits="userSpaceOnUse">
          <stop stop-color="${palette.from}" />
          <stop offset="1" stop-color="${palette.to}" />
        </linearGradient>
        <radialGradient id="glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(960 220) rotate(128.892) scale(540 540)">
          <stop stop-color="white" stop-opacity="0.22" />
          <stop offset="1" stop-color="white" stop-opacity="0" />
        </radialGradient>
      </defs>

      <rect width="1200" height="1600" rx="72" fill="url(#bg)" />
      <rect width="1200" height="1600" rx="72" fill="url(#glow)" />

      <g opacity="0.22">
        <circle cx="988" cy="244" r="210" fill="${palette.accent}" />
        <circle cx="176" cy="1338" r="260" fill="${palette.accent}" />
      </g>

      <rect x="72" y="72" width="1056" height="1456" rx="52" stroke="rgba(255,255,255,0.18)" />

      <rect x="110" y="118" width="220" height="42" rx="21" fill="rgba(255,255,255,0.12)" />
      <text x="152" y="146" fill="white" font-size="24" font-family="Inter, Arial, sans-serif" opacity="0.95">${safeType}</text>

      <text x="110" y="890" fill="white" font-size="94" font-weight="700" font-family="Inter, Arial, sans-serif">
        <tspan x="110" dy="0">${safeTitle}</tspan>
      </text>

      <line x1="110" y1="1000" x2="320" y2="1000" stroke="rgba(255,255,255,0.28)" stroke-width="6" stroke-linecap="round" />

      <text x="110" y="1088" fill="rgba(255,255,255,0.9)" font-size="36" font-family="Inter, Arial, sans-serif">
        ${safeAuthor}
      </text>

      <text x="110" y="1148" fill="rgba(255,255,255,0.68)" font-size="28" font-family="Inter, Arial, sans-serif">
        ${safeLanguage}
      </text>

      <text x="110" y="1480" fill="rgba(255,255,255,0.64)" font-size="26" font-family="Inter, Arial, sans-serif">
        Digital Library
      </text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const isSafePreviewUrl = (value = "") => {
  const url = String(value || "").trim();
  if (!url) return false;
  if (url.startsWith("blob:")) return false;
  if (url.startsWith("javascript:")) return false;
  return (
    url.startsWith("http://") ||
    url.startsWith("https://") ||
    url.startsWith("data:image/")
  );
};

const getPublicUrlForPath = (bucket, path = "") => {
  if (!path) return "";

  try {
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data?.publicUrl || "";
  } catch (error) {
    console.error("Public URL generation failed:", error);
    return "";
  }
};

const createPublicUrlMap = (paths = [], bucket = CONTENT_BUCKET) => {
  const uniquePaths = [...new Set(paths.filter(Boolean))];

  return Object.fromEntries(
    uniquePaths.map((path) => [path, getPublicUrlForPath(bucket, path)])
  );
};

export const formatBytes = (bytes = 0) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const estimateReadTime = (text = "") => {
  const words = String(text).trim().split(/\s+/).filter(Boolean).length;
  if (!words) return "0 min";
  return `${Math.max(1, Math.ceil(words / 200))} min`;
};

const parseTagsInput = (value = "") => {
  if (Array.isArray(value)) {
    return value.map((tag) => String(tag).trim()).filter(Boolean);
  }

  return String(value)
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
};

const isPdfMime = (mime = "", filename = "") => {
  return (
    String(mime).toLowerCase().includes("pdf") ||
    String(filename).toLowerCase().endsWith(".pdf")
  );
};

const getAssetType = (mime = "", filename = "") => {
  return isPdfMime(mime, filename) ? "pdf" : "image";
};

const buildStoragePath = ({ authorId, contentId, filename, index }) => {
  const safeName = sanitizeFilename(filename || `file-${index + 1}`);
  return `${authorId}/${contentId}/${Date.now()}-${index + 1}-${safeName}`;
};

const buildCoverStoragePath = ({ authorId, contentId, filename }) => {
  const safeName = sanitizeFilename(filename || "cover-image");
  return `${authorId}/${contentId}/cover-${Date.now()}-${safeName}`;
};

const createSignedUrlMap = async (paths = [], bucket = CONTENT_BUCKET) => {
  const uniquePaths = [...new Set(paths.filter(Boolean))];
  if (!uniquePaths.length) return {};

  try {
    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrls(uniquePaths, SIGNED_URL_TTL);

    if (error) {
      console.error(`Signed URL generation failed for bucket "${bucket}":`, error);
      return {};
    }

    return Object.fromEntries(
      (data || []).map((item) => [item.path, item.signedUrl || ""])
    );
  } catch (error) {
    console.error(`Signed URL generation crashed for bucket "${bucket}":`, error);
    return {};
  }
};

const fetchProfileById = async (authorId) => {
  if (!authorId) return null;

  if (profileCache.has(authorId)) {
    return profileCache.get(authorId);
  }

  const promise = (async () => {
    const { data, error } = await supabase
      .from("profiles")
      .select(
        "id, first_name, last_name, username, avatar_url, role_label, bio, location"
      )
      .eq("id", authorId)
      .maybeSingle();

    if (error) throw error;
    return data || null;
  })();

  profileCache.set(authorId, promise);

  try {
    return await promise;
  } catch (error) {
    profileCache.delete(authorId);
    throw error;
  }
};

const fetchProfilesByIds = async (authorIds = []) => {
  const ids = [...new Set(authorIds.filter(Boolean))];
  if (!ids.length) return new Map();

  const missingIds = ids.filter((id) => !profileCache.has(id));

  if (missingIds.length > 0) {
    const { data, error } = await supabase
      .from("profiles")
      .select(
        "id, first_name, last_name, username, avatar_url, role_label, bio, location"
      )
      .in("id", missingIds);

    if (error) throw error;

    const rowMap = new Map((data || []).map((row) => [row.id, row]));

    missingIds.forEach((id) => {
      profileCache.set(id, Promise.resolve(rowMap.get(id) || null));
    });
  }

  const resolved = await Promise.all(
    ids.map(async (id) => {
      if (!profileCache.has(id)) {
        return [id, null];
      }

      return [id, await profileCache.get(id)];
    })
  );

  return new Map(resolved);
};

const buildAuthorFromProfile = (profile, row, currentUser = null) => {
  if (currentUser?.id && row?.author_id === currentUser.id) {
    const fullName = `${currentUser.firstName || ""} ${currentUser.lastName || ""}`.trim();

    return {
      name: fullName || currentUser.name || currentUser.username || "You",
      username: currentUser.username || "",
      avatarUrl: currentUser.avatarUrl || "",
    };
  }

  if (!profile) {
    return {
      name: "Creator",
      username: "",
      avatarUrl: "",
    };
  }

  const fullName = `${profile.first_name || ""} ${profile.last_name || ""}`.trim();

  return {
    name: fullName || profile.username || "Creator",
    username: profile.username || "",
    avatarUrl: profile.avatar_url || "",
  };
};

const buildContentPayload = ({
  authorId,
  mode,
  contentType,
  uploadType,
  form = {},
  status = "draft",
  coverImagePath = null,
}) => {
  return {
    author_id: authorId,
    mode,
    content_type: mode === "write" ? contentType : null,
    upload_type: mode === "upload" ? uploadType : null,
    title: String(form.title || "").trim(),
    subtitle: String(form.subtitle || "").trim() || null,
    snippet: String(form.snippet || "").trim() || null,
    body: mode === "write" ? String(form.content || "") : null,
    language: form.language || "English",
    mood: mode === "write" ? form.mood || null : null,
    series: String(form.series || "").trim() || null,
    chapter: String(form.chapter || "").trim() || null,
    visibility: toDbVisibility(form.visibility),
    comments_enabled: !!form.commentsEnabled,
    status,
    tags_json: parseTagsInput(form.tags),
    cover_image_path: coverImagePath,
  };
};

const fetchContentRowWithAssets = async (contentId) => {
  const { data, error } = await supabase
    .from("content_items")
    .select(
      `
      *,
      content_assets (*)
    `
    )
    .eq("id", contentId)
    .single();

  if (error) throw error;
  return data;
};

const removeStoragePaths = async (bucket, paths = []) => {
  const uniquePaths = [...new Set(paths.filter(Boolean))];
  if (!uniquePaths.length) return;

  const { error } = await supabase.storage.from(bucket).remove(uniquePaths);
  if (error) throw error;
};

const prepareCoverImageUpdate = async ({
  contentId,
  authorId,
  coverImageInfo,
  existingCoverPath = null,
  uploadedCoverPaths = [],
}) => {
  if (coverImageInfo === undefined) {
    return {
      nextCoverPath: existingCoverPath || null,
      oldCoverPathToDelete: null,
    };
  }

  if (coverImageInfo === null) {
    return {
      nextCoverPath: null,
      oldCoverPathToDelete: existingCoverPath || null,
    };
  }

  if (coverImageInfo?.file instanceof File) {
    const storagePath = buildCoverStoragePath({
      authorId,
      contentId,
      filename: coverImageInfo.file.name,
    });

    const { error: uploadError } = await supabase.storage
      .from(COVER_BUCKET)
      .upload(storagePath, coverImageInfo.file, {
        cacheControl: "3600",
        upsert: false,
        contentType: coverImageInfo.file.type || undefined,
      });

    if (uploadError) throw uploadError;

    uploadedCoverPaths.push(storagePath);

    return {
      nextCoverPath: storagePath,
      oldCoverPathToDelete:
        existingCoverPath && existingCoverPath !== storagePath
          ? existingCoverPath
          : null,
    };
  }

  if (coverImageInfo?.persistedPath) {
    return {
      nextCoverPath: coverImageInfo.persistedPath,
      oldCoverPathToDelete:
        existingCoverPath &&
        existingCoverPath !== coverImageInfo.persistedPath
          ? existingCoverPath
          : null,
    };
  }

  throw new Error("Cover image ko save karne se pehle dubara select karo.");
};

const cleanupOldCoverPathAfterSuccess = async (oldCoverPathToDelete) => {
  if (!oldCoverPathToDelete) return;

  try {
    await removeStoragePaths(COVER_BUCKET, [oldCoverPathToDelete]);
  } catch (error) {
    console.error("Old cover cleanup failed:", error);
  }
};

const syncContentAssets = async ({
  contentId,
  authorId,
  filesInfo,
  uploadedPaths = [],
}) => {
  if (!Array.isArray(filesInfo)) return;

  const { data: existingAssets, error: existingAssetsError } = await supabase
    .from("content_assets")
    .select("*")
    .eq("content_id", contentId)
    .order("sort_order", { ascending: true });

  if (existingAssetsError) throw existingAssetsError;

  const existingRows = existingAssets || [];
  const existingByPath = new Map(
    existingRows
      .filter((asset) => asset.storage_path)
      .map((asset) => [asset.storage_path, asset])
  );

  const keptPersistedPaths = new Set();
  const newAssetRows = [];

  for (let index = 0; index < filesInfo.length; index += 1) {
    const fileInfo = filesInfo[index];

    if (fileInfo?.file instanceof File) {
      const storagePath = buildStoragePath({
        authorId,
        contentId,
        filename: fileInfo.file.name,
        index,
      });

      const { error: uploadError } = await supabase.storage
        .from(CONTENT_BUCKET)
        .upload(storagePath, fileInfo.file, {
          cacheControl: "3600",
          upsert: false,
          contentType: fileInfo.file.type || undefined,
        });

      if (uploadError) throw uploadError;

      uploadedPaths.push(storagePath);

      newAssetRows.push({
        content_id: contentId,
        asset_type: getAssetType(fileInfo.file.type, fileInfo.file.name),
        file_name: fileInfo.file.name,
        mime_type: fileInfo.file.type || null,
        storage_path: storagePath,
        file_size: fileInfo.file.size || null,
        sort_order: index,
        metadata_json: {},
      });

      continue;
    }

    if (fileInfo?.persistedPath) {
      keptPersistedPaths.add(fileInfo.persistedPath);

      const existingAsset = existingByPath.get(fileInfo.persistedPath);

      if (existingAsset) {
        const { error: updateError } = await supabase
          .from("content_assets")
          .update({
            asset_type: getAssetType(
              fileInfo.type || existingAsset.mime_type,
              fileInfo.name || existingAsset.file_name
            ),
            file_name: fileInfo.name || existingAsset.file_name,
            mime_type: fileInfo.type || existingAsset.mime_type,
            file_size:
              fileInfo.fileSizeNumber ?? existingAsset.file_size ?? null,
            sort_order: index,
          })
          .eq("id", existingAsset.id);

        if (updateError) throw updateError;
      } else {
        newAssetRows.push({
          content_id: contentId,
          asset_type: getAssetType(fileInfo.type, fileInfo.name),
          file_name: fileInfo.name || `file-${index + 1}`,
          mime_type: fileInfo.type || null,
          storage_path: fileInfo.persistedPath,
          file_size: fileInfo.fileSizeNumber || null,
          sort_order: index,
          metadata_json: {},
        });
      }

      continue;
    }

    throw new Error(
      "Upload files ko save ya publish karne se pehle dubara select karo."
    );
  }

  if (newAssetRows.length > 0) {
    const { error: insertAssetsError } = await supabase
      .from("content_assets")
      .insert(newAssetRows);

    if (insertAssetsError) throw insertAssetsError;
  }

  const removedAssets = existingRows.filter(
    (asset) => asset.storage_path && !keptPersistedPaths.has(asset.storage_path)
  );

  if (removedAssets.length > 0) {
    const removedIds = removedAssets.map((asset) => asset.id);
    const removedPaths = removedAssets
      .map((asset) => asset.storage_path)
      .filter(Boolean);

    const { error: deleteRowsError } = await supabase
      .from("content_assets")
      .delete()
      .in("id", removedIds);

    if (deleteRowsError) throw deleteRowsError;

    if (removedPaths.length > 0) {
      const { error: removeStorageError } = await supabase.storage
        .from(CONTENT_BUCKET)
        .remove(removedPaths);

      if (removeStorageError) throw removeStorageError;
    }
  }
};

const buildCoverObject = ({
  coverImagePath = "",
  previewUrl = "",
  fallbackUrl = "",
}) => {
  const finalPreviewUrl = previewUrl || fallbackUrl || "";

  if (!finalPreviewUrl) return null;

  return {
    name: getFilenameFromPath(coverImagePath) || "signature-cover",
    previewUrl: finalPreviewUrl,
    persistedPath: coverImagePath || null,
    type: "image",
    isValid: true,
    source: coverImagePath ? "remote" : "generated",
  };
};

const mapRowToClientItem = ({
  row,
  currentUser = null,
  assetSignedUrlMap = {},
  coverSignedUrlMap = {},
  coverPublicUrlMap = {},
  profileMap = new Map(),
  likeCountsMap = new Map(),
  likedContentIdSet = new Set(),
}) => {
  const assets = Array.isArray(row?.content_assets)
    ? [...row.content_assets].sort(
        (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
      )
    : [];

  const body = row?.body || "";
  const tags = Array.isArray(row?.tags_json) ? row.tags_json : [];
  const authorProfile = profileMap.get(row?.author_id) || null;
  const author = buildAuthorFromProfile(authorProfile, row, currentUser);
  const coverImagePath = row?.cover_image_path || "";
  const coverImageUrlCandidates = [
  coverSignedUrlMap[coverImagePath],
  row?.cover_image_url,
  row?.cover_url,
  coverPublicUrlMap[coverImagePath],
].filter(isSafePreviewUrl);

  const fallbackCoverUrl = buildFallbackCoverDataUrl({
    title: row?.title || "Untitled",
    authorName: author.name || author.username || "Creator",
    contentType: row?.mode === "write" ? row?.content_type : row?.upload_type,
    language: row?.language || "English",
  });

  const coverImageUrl = coverImageUrlCandidates[0] || fallbackCoverUrl;
  const likesCount = likeCountsMap.get(row.id) || 0;
  const isLiked = likedContentIdSet.has(row.id);

  return {
    id: row.id,
    status: row.status,
    mode: row.mode,
    authorId: row.author_id,
    displayType: row.mode === "write" ? row.content_type : row.upload_type,
    contentType: row.content_type || "Stories",
    uploadType: row.upload_type || "Notes PDF",
    title: row.title || "",
    subtitle: row.subtitle || "",
    snippet: row.snippet || "",
    content: body,
    language: row.language || "English",
    mood: row.mood || "",
    tags,
    rawTags: tags.join(", "),
    series: row.series || "",
    chapter: row.chapter || "",
    visibility: toUiVisibility(row.visibility),
    commentsEnabled: !!row.comments_enabled,
    ownershipConfirmed: true,
    coverImagePath,
    coverImageUrl,
    coverImage: buildCoverObject({
      coverImagePath,
      previewUrl: coverImageUrl,
      fallbackUrl: fallbackCoverUrl,
    }),
    files: assets.map((asset) => ({
      id: asset.id,
      name: asset.file_name,
      size: formatBytes(asset.file_size || 0),
      fileSizeNumber: asset.file_size || 0,
      type: asset.mime_type || "Unknown",
      previewUrl: assetSignedUrlMap[asset.storage_path] || "",
      persistedPath: asset.storage_path,
      warnings: [],
      isValid: true,
      source: "remote",
    })),
    stats: {
      wordCount: body.trim().split(/\s+/).filter(Boolean).length,
      readTime: estimateReadTime(body),
      fileCount: assets.length,
    },
    social: {
      likesCount,
      isLiked,
    },
    author,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

const mapDbRowsToClientItems = async (rows = [], currentUser = null) => {
  if (!Array.isArray(rows) || rows.length === 0) return [];

  const allAssetPaths = rows.flatMap((row) =>
    Array.isArray(row?.content_assets)
      ? row.content_assets.map((asset) => asset.storage_path).filter(Boolean)
      : []
  );

  const allCoverPaths = rows.map((row) => row?.cover_image_path).filter(Boolean);
  const authorIds = rows.map((row) => row?.author_id).filter(Boolean);
  const contentIds = rows.map((row) => row?.id).filter(Boolean);

  const [
    assetSignedUrlMap,
    coverSignedUrlMap,
    profileMap,
    likeCountsMap,
    likedContentIdSet,
  ] = await Promise.all([
    createSignedUrlMap(allAssetPaths, CONTENT_BUCKET),
    createSignedUrlMap(allCoverPaths, COVER_BUCKET),
    fetchProfilesByIds(authorIds),
    fetchLikeCountsMap(contentIds),
    fetchLikedContentIdSet(currentUser?.id, contentIds),
  ]);

  const coverPublicUrlMap = createPublicUrlMap(allCoverPaths, COVER_BUCKET);

  return rows.map((row) =>
    mapRowToClientItem({
      row,
      currentUser,
      assetSignedUrlMap,
      coverSignedUrlMap,
      coverPublicUrlMap,
      profileMap,
      likeCountsMap,
      likedContentIdSet,
    })
  );
};

export const mapDbContentToClientItem = async (row, currentUser = null) => {
  if (!row) return null;

  const assetPaths = Array.isArray(row?.content_assets)
    ? row.content_assets.map((asset) => asset.storage_path).filter(Boolean)
    : [];

  const coverPath = row?.cover_image_path ? [row.cover_image_path] : [];
  const contentIds = row?.id ? [row.id] : [];

  const [
    assetSignedUrlMap,
    coverSignedUrlMap,
    profile,
    likeCountsMap,
    likedContentIdSet,
  ] = await Promise.all([
    createSignedUrlMap(assetPaths, CONTENT_BUCKET),
    createSignedUrlMap(coverPath, COVER_BUCKET),
    fetchProfileById(row?.author_id),
    fetchLikeCountsMap(contentIds),
    fetchLikedContentIdSet(currentUser?.id, contentIds),
  ]);

  const coverPublicUrlMap = createPublicUrlMap(coverPath, COVER_BUCKET);
  const profileMap = new Map([[row?.author_id, profile]]);

  return mapRowToClientItem({
    row,
    currentUser,
    assetSignedUrlMap,
    coverSignedUrlMap,
    coverPublicUrlMap,
    profileMap,
    likeCountsMap,
    likedContentIdSet,
  });
};

export const fetchMyPublishedItems = async (authorId, currentUser = null) => {
  if (!authorId) return [];

  const { data, error } = await supabase
    .from("content_items")
    .select(
      `
      *,
      content_assets (*)
    `
    )
    .eq("author_id", authorId)
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return mapDbRowsToClientItems(data || [], currentUser);
};

export const fetchMyDraftItems = async (authorId, currentUser = null) => {
  if (!authorId) return [];

  const { data, error } = await supabase
    .from("content_items")
    .select(
      `
      *,
      content_assets (*)
    `
    )
    .eq("author_id", authorId)
    .eq("status", "draft")
    .order("updated_at", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) throw error;

  return mapDbRowsToClientItems(data || [], currentUser);
};

export const fetchMyContentLibrary = async (authorId, currentUser = null) => {
  if (!authorId) return [];

  const { data, error } = await supabase
    .from("content_items")
    .select(
      `
      *,
      content_assets (*)
    `
    )
    .eq("author_id", authorId)
    .order("updated_at", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) throw error;

  return mapDbRowsToClientItems(data || [], currentUser);
};

export const fetchPublicPublishedContent = async ({
  limit = 60,
  currentUser = null,
} = {}) => {
  const { data, error } = await supabase
    .from("content_items")
    .select(
      `
      *,
      content_assets (*)
    `
    )
    .eq("status", "published")
    .eq("visibility", "public")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;

  return mapDbRowsToClientItems(data || [], currentUser);
};

export const fetchFollowingFeedContent = async ({
  userId,
  limit = 60,
  currentUser = null,
} = {}) => {
  if (!userId) return [];

  const { data: followRows, error: followError } = await supabase
    .from("creator_follows")
    .select("creator_id")
    .eq("follower_id", userId);

  if (followError) throw followError;

  const creatorIds = [
    ...new Set((followRows || []).map((row) => row.creator_id).filter(Boolean)),
  ];

  if (!creatorIds.length) return [];

  const { data, error } = await supabase
    .from("content_items")
    .select(
      `
      *,
      content_assets (*)
    `
    )
    .in("author_id", creatorIds)
    .eq("status", "published")
    .eq("visibility", "public")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;

  return mapDbRowsToClientItems(data || [], currentUser);
};

export const fetchContentById = async (contentId, currentUser = null) => {
  if (!contentId) return null;

  const { data, error } = await supabase
    .from("content_items")
    .select(
      `
      *,
      content_assets (*)
    `
    )
    .eq("id", contentId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return mapDbContentToClientItem(data, currentUser);
};

export const fetchContentItemsByIds = async ({
  contentIds = [],
  currentUser = null,
} = {}) => {
  const ids = [...new Set((contentIds || []).filter(Boolean))];
  if (!ids.length) return [];

  const { data, error } = await supabase
    .from("content_items")
    .select(
      `
      *,
      content_assets (*)
    `
    )
    .in("id", ids)
    .eq("status", "published")
    .eq("visibility", "public");

  if (error) throw error;

  const mappedItems = await mapDbRowsToClientItems(data || [], currentUser);
  const itemMap = new Map(mappedItems.map((item) => [item.id, item]));

  return ids.map((id) => itemMap.get(id)).filter(Boolean);
};

export const fetchMyContentItemById = async (
  contentId,
  authorId,
  currentUser = null
) => {
  if (!contentId || !authorId) return null;

  const { data, error } = await supabase
    .from("content_items")
    .select(
      `
      *,
      content_assets (*)
    `
    )
    .eq("id", contentId)
    .eq("author_id", authorId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return mapDbContentToClientItem(data, currentUser);
};

export const fetchSavedContentIds = async (userId) => {
  if (!userId) return [];

  const { data, error } = await supabase
    .from("saved_items")
    .select("content_id")
    .eq("user_id", userId);

  if (error) throw error;
  return (data || []).map((row) => row.content_id);
};

export const isContentSaved = async (userId, contentId) => {
  if (!userId || !contentId) return false;

  const { data, error } = await supabase
    .from("saved_items")
    .select("id")
    .eq("user_id", userId)
    .eq("content_id", contentId)
    .maybeSingle();

  if (error) throw error;
  return !!data;
};

export const saveContentItem = async (userId, contentId) => {
  if (!userId || !contentId) {
    throw new Error("Missing save ids.");
  }

  const { error } = await supabase.from("saved_items").insert({
    user_id: userId,
    content_id: contentId,
  });

  if (error && error.code !== "23505") {
    throw error;
  }

  return true;
};

export const unsaveContentItem = async (userId, contentId) => {
  if (!userId || !contentId) {
    throw new Error("Missing unsave ids.");
  }

  const { error } = await supabase
    .from("saved_items")
    .delete()
    .eq("user_id", userId)
    .eq("content_id", contentId);

  if (error) throw error;
  return true;
};

export const likeContentItem = async (userId, contentId) => {
  if (!userId || !contentId) {
    throw new Error("Missing like ids.");
  }

  const { error } = await supabase.from("content_likes").insert({
    user_id: userId,
    content_id: contentId,
  });

  if (error) {
    if (error.code === "23505") {
      return true;
    }
    throw error;
  }

  try {
    const { data: contentOwnerRow, error: contentOwnerError } = await supabase
      .from("content_items")
      .select("id, author_id")
      .eq("id", contentId)
      .maybeSingle();

    if (contentOwnerError) {
      console.error("Like owner lookup failed:", contentOwnerError);
      return true;
    }

    if (contentOwnerRow?.author_id) {
      try {
        await createNotification({
          userId: contentOwnerRow.author_id,
          actorId: userId,
          type: "like",
          contentId,
        });
      } catch (notificationError) {
        console.error("Like notification failed:", notificationError);
      }
    }
  } catch (error) {
    console.error("Post-like follow-up failed:", error);
  }

  return true;
};
export const unlikeContentItem = async (userId, contentId) => {
  if (!userId || !contentId) {
    throw new Error("Missing unlike ids.");
  }

  const { error } = await supabase
    .from("content_likes")
    .delete()
    .eq("user_id", userId)
    .eq("content_id", contentId);

  if (error) throw error;

  return true;
};

export const fetchSavedItems = async (userId, currentUser = null) => {
  if (!userId) return [];

  const { data: savedRows, error: savedError } = await supabase
    .from("saved_items")
    .select("content_id, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (savedError) throw savedError;

  const contentIds = (savedRows || []).map((row) => row.content_id);

  if (!contentIds.length) return [];

  const { data: contentRows, error: contentError } = await supabase
    .from("content_items")
    .select(
      `
      *,
      content_assets (*)
    `
    )
    .in("id", contentIds);

  if (contentError) throw contentError;

  const mappedItems = await mapDbRowsToClientItems(contentRows || [], currentUser);
  const contentMap = new Map(mappedItems.map((item) => [item.id, item]));

  return contentIds.map((contentId) => contentMap.get(contentId)).filter(Boolean);
};

export const duplicateContentItem = async ({
  contentId,
  authorId,
  currentUser = null,
}) => {
  if (!contentId || !authorId) {
    throw new Error("Duplicate karne ke liye contentId aur authorId required hai.");
  }

  const { data: sourceRow, error: sourceError } = await supabase
    .from("content_items")
    .select(
      `
      *,
      content_assets (*)
    `
    )
    .eq("id", contentId)
    .eq("author_id", authorId)
    .single();

  if (sourceError) throw sourceError;

  const duplicateTitle = sourceRow.title
    ? `${sourceRow.title} (Copy)`
    : "Untitled copy";

  const duplicatePayload = {
    author_id: authorId,
    mode: sourceRow.mode,
    content_type: sourceRow.content_type,
    upload_type: sourceRow.upload_type,
    title: duplicateTitle,
    subtitle: sourceRow.subtitle,
    snippet: sourceRow.snippet,
    body: sourceRow.body,
    language: sourceRow.language,
    mood: sourceRow.mood,
    tags_json: sourceRow.tags_json || [],
    series: sourceRow.series,
    chapter: sourceRow.chapter,
    visibility: sourceRow.visibility,
    comments_enabled: sourceRow.comments_enabled,
    status: "draft",
    cover_image_path: sourceRow.cover_image_path || null,
  };

  const { data: insertedRow, error: insertError } = await supabase
    .from("content_items")
    .insert(duplicatePayload)
    .select()
    .single();

  if (insertError) throw insertError;

  const sourceAssets = Array.isArray(sourceRow.content_assets)
    ? [...sourceRow.content_assets].sort(
        (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
      )
    : [];

  if (sourceAssets.length > 0) {
    const duplicateAssets = sourceAssets.map((asset) => ({
      content_id: insertedRow.id,
      asset_type: asset.asset_type,
      file_name: asset.file_name,
      mime_type: asset.mime_type,
      storage_path: asset.storage_path,
      file_size: asset.file_size,
      sort_order: asset.sort_order,
      metadata_json: asset.metadata_json || {},
    }));

    const { error: assetError } = await supabase
      .from("content_assets")
      .insert(duplicateAssets);

    if (assetError) throw assetError;
  }

  const fullRow = await fetchContentRowWithAssets(insertedRow.id);
  return mapDbContentToClientItem(fullRow, currentUser);
};

export const saveDraftItem = async ({
  contentId = null,
  authorId,
  currentUser = null,
  mode,
  contentType,
  uploadType,
  form,
  filesInfo,
  coverImageInfo,
}) => {
  let workingContentId = contentId;
  let createdNewRow = false;
  const uploadedPaths = [];
  const uploadedCoverPaths = [];
  let oldCoverPathToDelete = null;

  try {
    if (workingContentId) {
      const { data: existingRow, error: existingRowError } = await supabase
        .from("content_items")
        .select("id, cover_image_path")
        .eq("id", workingContentId)
        .eq("author_id", authorId)
        .maybeSingle();

      if (existingRowError) throw existingRowError;
      if (!existingRow) {
        throw new Error("Draft nahi mila. Page refresh karke dubara try karo.");
      }

      const coverUpdate = await prepareCoverImageUpdate({
        contentId: workingContentId,
        authorId,
        coverImageInfo,
        existingCoverPath: existingRow.cover_image_path || null,
        uploadedCoverPaths,
      });

      oldCoverPathToDelete = coverUpdate.oldCoverPathToDelete;

      const payload = buildContentPayload({
        authorId,
        mode,
        contentType,
        uploadType,
        form,
        status: "draft",
        coverImagePath: coverUpdate.nextCoverPath,
      });

      const { data: updatedRow, error: updateError } = await supabase
        .from("content_items")
        .update(payload)
        .eq("id", workingContentId)
        .eq("author_id", authorId)
        .select()
        .single();

      if (updateError) throw updateError;
      if (!updatedRow) {
        throw new Error("Draft nahi mila. Page refresh karke dubara try karo.");
      }
    } else {
      const payload = buildContentPayload({
        authorId,
        mode,
        contentType,
        uploadType,
        form,
        status: "draft",
        coverImagePath: null,
      });

      const { data: insertedRow, error: insertError } = await supabase
        .from("content_items")
        .insert(payload)
        .select()
        .single();

      if (insertError) throw insertError;

      workingContentId = insertedRow.id;
      createdNewRow = true;

      const coverUpdate = await prepareCoverImageUpdate({
        contentId: workingContentId,
        authorId,
        coverImageInfo,
        existingCoverPath: null,
        uploadedCoverPaths,
      });

      oldCoverPathToDelete = coverUpdate.oldCoverPathToDelete;

      if (coverUpdate.nextCoverPath) {
        const { error: coverUpdateError } = await supabase
          .from("content_items")
          .update({
            cover_image_path: coverUpdate.nextCoverPath,
          })
          .eq("id", workingContentId)
          .eq("author_id", authorId);

        if (coverUpdateError) throw coverUpdateError;
      }
    }

    if (mode === "upload" && Array.isArray(filesInfo)) {
      await syncContentAssets({
        contentId: workingContentId,
        authorId,
        filesInfo,
        uploadedPaths,
      });
    }

    const fullRow = await fetchContentRowWithAssets(workingContentId);
    await cleanupOldCoverPathAfterSuccess(oldCoverPathToDelete);
    return mapDbContentToClientItem(fullRow, currentUser);
  } catch (error) {
    if (uploadedPaths.length > 0) {
      try {
        await supabase.storage.from(CONTENT_BUCKET).remove(uploadedPaths);
      } catch (cleanupError) {
        console.error("Content file rollback cleanup failed:", cleanupError);
      }
    }

    if (uploadedCoverPaths.length > 0) {
      try {
        await supabase.storage.from(COVER_BUCKET).remove(uploadedCoverPaths);
      } catch (cleanupError) {
        console.error("Cover rollback cleanup failed:", cleanupError);
      }
    }

    if (createdNewRow && workingContentId) {
      try {
        await supabase.from("content_items").delete().eq("id", workingContentId);
      } catch (cleanupError) {
        console.error("Draft row rollback cleanup failed:", cleanupError);
      }
    }

    throw error;
  }
};

export const publishExistingContentItem = async ({
  contentId,
  authorId,
  currentUser = null,
  mode,
  contentType,
  uploadType,
  form,
  filesInfo,
  coverImageInfo,
}) => {
  if (!contentId) {
    throw new Error("Publish karne ke liye contentId required hai.");
  }

  const uploadedPaths = [];
  const uploadedCoverPaths = [];
  let oldCoverPathToDelete = null;

  try {
    const { data: existingRow, error: existingRowError } = await supabase
      .from("content_items")
      .select("id, cover_image_path")
      .eq("id", contentId)
      .eq("author_id", authorId)
      .maybeSingle();

    if (existingRowError) throw existingRowError;
    if (!existingRow) {
      throw new Error("Content nahi mila. Page refresh karke dubara try karo.");
    }

    const coverUpdate = await prepareCoverImageUpdate({
      contentId,
      authorId,
      coverImageInfo,
      existingCoverPath: existingRow.cover_image_path || null,
      uploadedCoverPaths,
    });

    oldCoverPathToDelete = coverUpdate.oldCoverPathToDelete;

    const payload = buildContentPayload({
      authorId,
      mode,
      contentType,
      uploadType,
      form,
      status: "published",
      coverImagePath: coverUpdate.nextCoverPath,
    });

    const { data: updatedRow, error: updateError } = await supabase
      .from("content_items")
      .update(payload)
      .eq("id", contentId)
      .eq("author_id", authorId)
      .select()
      .single();

    if (updateError) throw updateError;
    if (!updatedRow) {
      throw new Error("Content nahi mila. Page refresh karke dubara try karo.");
    }

    if (mode === "upload" && Array.isArray(filesInfo)) {
      await syncContentAssets({
        contentId,
        authorId,
        filesInfo,
        uploadedPaths,
      });
    }

    const fullRow = await fetchContentRowWithAssets(contentId);
    await cleanupOldCoverPathAfterSuccess(oldCoverPathToDelete);
    return mapDbContentToClientItem(fullRow, currentUser);
  } catch (error) {
    if (uploadedPaths.length > 0) {
      try {
        await supabase.storage.from(CONTENT_BUCKET).remove(uploadedPaths);
      } catch (cleanupError) {
        console.error("Publish file rollback cleanup failed:", cleanupError);
      }
    }

    if (uploadedCoverPaths.length > 0) {
      try {
        await supabase.storage.from(COVER_BUCKET).remove(uploadedCoverPaths);
      } catch (cleanupError) {
        console.error("Publish cover rollback cleanup failed:", cleanupError);
      }
    }

    throw error;
  }
};

export const publishContentItem = async ({
  authorId,
  currentUser,
  mode,
  contentType,
  uploadType,
  form,
  filesInfo,
  coverImageInfo,
}) => {
  let createdItem = null;
  const uploadedPaths = [];
  const uploadedCoverPaths = [];
  let oldCoverPathToDelete = null;

  try {
    const contentPayload = buildContentPayload({
      authorId,
      mode,
      contentType,
      uploadType,
      form,
      status: "published",
      coverImagePath: null,
    });

    const { data: insertedRow, error: insertError } = await supabase
      .from("content_items")
      .insert(contentPayload)
      .select()
      .single();

    if (insertError) throw insertError;

    createdItem = insertedRow;

    const coverUpdate = await prepareCoverImageUpdate({
      contentId: createdItem.id,
      authorId,
      coverImageInfo,
      existingCoverPath: null,
      uploadedCoverPaths,
    });

    oldCoverPathToDelete = coverUpdate.oldCoverPathToDelete;

    if (coverUpdate.nextCoverPath) {
      const { error: coverUpdateError } = await supabase
        .from("content_items")
        .update({
          cover_image_path: coverUpdate.nextCoverPath,
        })
        .eq("id", createdItem.id)
        .eq("author_id", authorId);

      if (coverUpdateError) throw coverUpdateError;
    }

    if (mode === "upload" && Array.isArray(filesInfo)) {
      await syncContentAssets({
        contentId: createdItem.id,
        authorId,
        filesInfo,
        uploadedPaths,
      });
    }

    const fullRow = await fetchContentRowWithAssets(createdItem.id);
    await cleanupOldCoverPathAfterSuccess(oldCoverPathToDelete);
    return mapDbContentToClientItem(fullRow, currentUser);
  } catch (error) {
    if (uploadedPaths.length > 0) {
      try {
        await supabase.storage.from(CONTENT_BUCKET).remove(uploadedPaths);
      } catch (cleanupError) {
        console.error("Publish rollback file cleanup failed:", cleanupError);
      }
    }

    if (uploadedCoverPaths.length > 0) {
      try {
        await supabase.storage.from(COVER_BUCKET).remove(uploadedCoverPaths);
      } catch (cleanupError) {
        console.error("Publish rollback cover cleanup failed:", cleanupError);
      }
    }

    if (createdItem?.id) {
      try {
        await supabase.from("content_items").delete().eq("id", createdItem.id);
      } catch (cleanupError) {
        console.error("Publish rollback row cleanup failed:", cleanupError);
      }
    }

    throw error;
  }
};

export const deleteMyContentItem = async (contentId, authorId = null) => {
  if (!contentId) {
    throw new Error("Delete karne ke liye contentId required hai.");
  }

  const { data: existingRow, error: existingRowError } = await supabase
    .from("content_items")
    .select(
      `
      id,
      author_id,
      cover_image_path,
      content_assets (
        id,
        storage_path
      )
    `
    )
    .eq("id", contentId)
    .maybeSingle();

  if (existingRowError) throw existingRowError;
  if (!existingRow) return true;

  if (authorId && existingRow.author_id !== authorId) {
    throw new Error("Aap is content ko delete nahi kar sakte.");
  }

  const assetPaths = Array.isArray(existingRow.content_assets)
    ? existingRow.content_assets.map((asset) => asset.storage_path).filter(Boolean)
    : [];

  const coverPaths = existingRow.cover_image_path ? [existingRow.cover_image_path] : [];

  const { error } = await supabase
    .from("content_items")
    .delete()
    .eq("id", contentId);

  if (error) throw error;

  await Promise.allSettled([
    removeStoragePaths(CONTENT_BUCKET, assetPaths),
    removeStoragePaths(COVER_BUCKET, coverPaths),
  ]);

  return true;
};