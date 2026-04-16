import { mapDbContentToClientItem } from "./content";
import { supabase } from "./supabase";
import { createNotification } from "./notifications";
const AVATAR_BUCKET = "avatars";

const sanitizeFilename = (value = "") =>
  String(value)
    .toLowerCase()
    .replace(/[^a-z0-9.\-_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

const normalizeUsernameInput = (value = "") =>
  String(value).trim().replace(/^@+/, "").toLowerCase();

const normalizeProfile = (row) => {
  if (!row) return null;

  const fullName = `${row.first_name || ""} ${row.last_name || ""}`.trim();

  return {
    id: row.id,
    firstName: row.first_name || "",
    lastName: row.last_name || "",
    name: fullName || row.username || "Reader User",
    username: row.username || "",
    avatarUrl: row.avatar_url || "",
    roleLabel: row.role_label || "Creator",
    bio: row.bio || "",
    location: row.location || "",
  };
};

export const uploadAvatar = async ({ userId, file }) => {
  if (!userId) {
    throw new Error("Missing user id.");
  }

  if (!(file instanceof File)) {
    throw new Error("Please choose a valid image file.");
  }

  const originalName = file.name || "avatar.png";
  const safeName = sanitizeFilename(originalName);
  const fileExt = safeName.includes(".")
    ? safeName.split(".").pop()
    : "png";

  const storagePath = `${userId}/avatar.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from(AVATAR_BUCKET)
    .upload(storagePath, file, {
      cacheControl: "3600",
      upsert: true,
      contentType: file.type || undefined,
    });

  if (uploadError) {
    throw uploadError;
  }

  const { data } = supabase.storage
    .from(AVATAR_BUCKET)
    .getPublicUrl(storagePath);

  return {
    path: storagePath,
    publicUrl: `${data?.publicUrl || ""}?t=${Date.now()}`,
  };
};

export const fetchPublicCreatorProfileByUsername = async (username) => {
  const safeUsername = normalizeUsernameInput(username);

  if (!safeUsername || safeUsername === "username") {
    return null;
  }

  const baseSelect =
    "id, first_name, last_name, username, avatar_url, role_label, bio, location";

  const { data: exactMatch, error: exactError } = await supabase
    .from("profiles")
    .select(baseSelect)
    .eq("username", safeUsername)
    .maybeSingle();

  if (exactError) throw exactError;

  if (exactMatch) {
    return normalizeProfile(exactMatch);
  }

  const { data: looseMatch, error: looseError } = await supabase
    .from("profiles")
    .select(baseSelect)
    .ilike("username", safeUsername)
    .limit(1);

  if (looseError) throw looseError;

  const row = Array.isArray(looseMatch) ? looseMatch[0] : null;

  return row ? normalizeProfile(row) : null;
};

export const fetchPublicCreatorLibraryByUsername = async (username) => {
  const creator = await fetchPublicCreatorProfileByUsername(username);

  if (!creator?.id) {
    return {
      creator: null,
      items: [],
    };
  }

  const { data, error } = await supabase
    .from("content_items")
    .select(
      `
      *,
      content_assets (*)
    `
    )
    .eq("author_id", creator.id)
    .eq("status", "published")
    .eq("visibility", "public")
    .order("created_at", { ascending: false });

  if (error) throw error;

  const mappedItems = await Promise.all(
    (data || []).map((row) => mapDbContentToClientItem(row, null))
  );

  return {
    creator,
    items: mappedItems,
  };
};

export const fetchCreatorFollowerCount = async (creatorId) => {
  if (!creatorId) return 0;

  const { count, error } = await supabase
    .from("creator_follows")
    .select("*", { count: "exact", head: true })
    .eq("creator_id", creatorId);

  if (error) throw error;
  return count || 0;
};

export const fetchFollowingCount = async (viewerId) => {
  if (!viewerId) return 0;

  const { count, error } = await supabase
    .from("creator_follows")
    .select("*", { count: "exact", head: true })
    .eq("follower_id", viewerId);

  if (error) throw error;
  return count || 0;
};

export const fetchFollowingCreatorIdSet = async (viewerId) => {
  if (!viewerId) return new Set();

  const { data, error } = await supabase
    .from("creator_follows")
    .select("creator_id")
    .eq("follower_id", viewerId);

  if (error) throw error;

  return new Set((data || []).map((row) => row.creator_id).filter(Boolean));
};

export const isFollowingCreator = async ({ viewerId, creatorId }) => {
  if (!viewerId || !creatorId || viewerId === creatorId) return false;

  const { data, error } = await supabase
    .from("creator_follows")
    .select("id")
    .eq("follower_id", viewerId)
    .eq("creator_id", creatorId)
    .maybeSingle();

  if (error) throw error;
  return !!data;
};

export const followCreator = async ({ viewerId, creatorId }) => {
  if (!viewerId || !creatorId) {
    throw new Error("Missing follow ids.");
  }

  if (viewerId === creatorId) {
    throw new Error("You cannot follow yourself.");
  }

  const { error } = await supabase.from("creator_follows").insert({
    follower_id: viewerId,
    creator_id: creatorId,
  });

  if (error) {
    if (error.code === "23505") {
      return true;
    }
    throw error;
  }

  try {
    await createNotification({
      userId: creatorId,
      actorId: viewerId,
      type: "follow",
    });
  } catch (notificationError) {
    console.error("Follow notification failed:", notificationError);
  }

  return true;
};

export const unfollowCreator = async ({ viewerId, creatorId }) => {
  if (!viewerId || !creatorId) {
    throw new Error("Missing follow ids.");
  }

  const { error } = await supabase
    .from("creator_follows")
    .delete()
    .eq("follower_id", viewerId)
    .eq("creator_id", creatorId);

  if (error) throw error;

  return true;
};