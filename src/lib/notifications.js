import { supabase } from "./supabase";

function normalizeActorProfile(profile) {
  if (!profile) return null;

  const fullName =
    profile.full_name ||
    profile.name ||
    [profile.first_name, profile.last_name].filter(Boolean).join(" ").trim() ||
    profile.username ||
    "User";

  return {
    ...profile,
    full_name: fullName,
    name: profile.name || fullName,
    username: profile.username || null,
    avatar_url: profile.avatar_url || profile.avatarUrl || null,
  };
}

function normalizeContentItem(content) {
  if (!content) return null;

  return {
    ...content,
    id: content.id,
    title: content.title || content.name || "Untitled",
    cover_image_path: content.cover_image_path || null,
    slug: content.slug || null,
  };
}

async function getCurrentUser() {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) throw error;
  return user || null;
}

export async function createNotification({
  userId,
  actorId,
  type,
  contentId = null,
}) {
  if (!userId || !actorId || !type) {
    throw new Error("Missing notification fields");
  }

  if (userId === actorId) {
    return null;
  }

  if (!["follow", "like"].includes(type)) {
    throw new Error(`Unsupported notification type: ${type}`);
  }

  const { error } = await supabase.from("notifications").insert([
    {
      user_id: userId,
      actor_id: actorId,
      type,
      content_id: contentId,
    },
  ]);

  if (error) {
    if (error.code === "23505") {
      return null;
    }
    throw error;
  }

  return true;
}

export async function getMyNotifications(limit = 50) {
  const user = await getCurrentUser();

  if (!user) {
    return [];
  }

  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw error;
  }

  const notifications = data || [];

  if (!notifications.length) {
    return [];
  }

  const actorIds = [...new Set(notifications.map((item) => item.actor_id).filter(Boolean))];
  const contentIds = [...new Set(notifications.map((item) => item.content_id).filter(Boolean))];

  let actorProfiles = [];
  let contentItems = [];

  if (actorIds.length > 0) {
    try {
      const { data: profilesData, error: profilesError } = await supabase
        .from("profiles")
        .select("*")
        .in("id", actorIds);

      if (!profilesError) {
        actorProfiles = profilesData || [];
      } else {
        console.error("Failed to enrich actor profiles:", profilesError);
      }
    } catch (error) {
      console.error("Unexpected actor profile enrichment error:", error);
    }
  }

  if (contentIds.length > 0) {
    try {
      const { data: contentData, error: contentError } = await supabase
        .from("content_items")
        .select("*")
        .in("id", contentIds);

      if (!contentError) {
        contentItems = contentData || [];
      } else {
        console.error("Failed to enrich content notifications:", contentError);
      }
    } catch (error) {
      console.error("Unexpected content enrichment error:", error);
    }
  }

  const actorMap = new Map(
    actorProfiles.map((profile) => [profile.id, normalizeActorProfile(profile)])
  );

  const contentMap = new Map(
    contentItems.map((content) => [content.id, normalizeContentItem(content)])
  );

  return notifications.map((item) => ({
    ...item,
    actorProfile: actorMap.get(item.actor_id) || null,
    content: contentMap.get(item.content_id) || null,
  }));
}

export async function getUnreadNotificationsCount() {
  const user = await getCurrentUser();

  if (!user) {
    return 0;
  }

  const { count, error } = await supabase
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("is_read", false);

  if (error) {
    throw error;
  }

  return count || 0;
}

export async function markNotificationRead(notificationId) {
  if (!notificationId) {
    throw new Error("Notification id is required");
  }

  const { data, error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("id", notificationId)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function markAllNotificationsRead() {
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", user.id)
    .eq("is_read", false);

  if (error) {
    throw error;
  }

  return true;
}

export function subscribeToMyNotificationsRealtime({ userId, onChange }) {
  if (!userId || typeof onChange !== "function") {
    return () => {};
  }

  const channel = supabase
    .channel(`notifications-realtime:${userId}`)
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "notifications",
        filter: `user_id=eq.${userId}`,
      },
      (payload) => {
        onChange(payload);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}