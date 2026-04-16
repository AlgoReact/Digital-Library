import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { supabase } from "../lib/supabase";

const AuthContext = createContext(null);

const getStoredThemePreference = () => {
  try {
    return localStorage.getItem("theme") || "";
  } catch {
    return "";
  }
};

const DEFAULT_CREATOR_SETTINGS = {
  defaultCategory: "Stories",
  defaultLanguage: "English",
  allowComments: true,
};

const DEFAULT_PREFERENCES = {
  theme: getStoredThemePreference() || "light",
  readingMode: "Paper",
  fontSize: "Comfort",
  lineHeight: "Relaxed",
};

const normalizeText = (value) => String(value ?? "").trim();
const normalizeEmail = (value) => normalizeText(value).toLowerCase();

const normalizeUsername = (value) => {
  const cleaned = normalizeText(value)
    .replace(/^@+/, "")
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return cleaned || null;
};

const normalizePreferences = (value = {}) => {
  const theme =
    value.theme ||
    value.appTheme?.toLowerCase?.() ||
    getStoredThemePreference() ||
    DEFAULT_PREFERENCES.theme;

  const readingMode =
    value.readingMode ||
    value.readerMode ||
    DEFAULT_PREFERENCES.readingMode;

  const fontSize = value.fontSize || DEFAULT_PREFERENCES.fontSize;

  const lineHeight =
    value.lineHeight ||
    value.lineSpacing ||
    DEFAULT_PREFERENCES.lineHeight;

  return {
    ...DEFAULT_PREFERENCES,
    ...value,
    theme,
    readingMode,
    fontSize,
    lineHeight,
  };
};

const normalizeCreatorSettings = (value = {}) => {
  return {
    ...DEFAULT_CREATOR_SETTINGS,
    ...(value || {}),
  };
};

const splitFullName = (value = "") => {
  const clean = normalizeText(value);
  if (!clean) {
    return {
      firstName: "",
      lastName: "",
    };
  }

  const parts = clean.split(/\s+/);
  return {
    firstName: parts[0] || "",
    lastName: parts.slice(1).join(" "),
  };
};

const getMetadataNameParts = (metadata = {}) => {
  const directFirst =
    normalizeText(metadata.first_name) || normalizeText(metadata.given_name);
  const directLast =
    normalizeText(metadata.last_name) || normalizeText(metadata.family_name);

  if (directFirst || directLast) {
    return {
      firstName: directFirst,
      lastName: directLast,
    };
  }

  return splitFullName(metadata.full_name || metadata.name || "");
};

const buildProfileSeed = (authUser) => {
  const metadata = authUser?.user_metadata || {};
  const nameParts = getMetadataNameParts(metadata);

  const email = normalizeEmail(authUser?.email || "");
  const emailLocalPart = email.split("@")[0] || "";

  return {
    id: authUser.id,
    email,
    first_name: normalizeText(nameParts.firstName),
    last_name: normalizeText(nameParts.lastName),
    username: normalizeUsername(
      metadata.username ||
        metadata.user_name ||
        metadata.preferred_username ||
        emailLocalPart
    ),
    bio: "",
    phone: "",
    website: "",
    location: "",
    avatar_url: normalizeText(
      metadata.avatar_url || metadata.picture || metadata.avatar || ""
    ),
    reading_goal: "",
    role_label: "Reader & Writer",
    preferences_json: normalizePreferences({}),
    creator_settings_json: normalizeCreatorSettings({}),
  };
};

const mapProfileToAppUser = (authUser, profileRow) => {
  const metadata = authUser?.user_metadata || {};
  const metadataNames = getMetadataNameParts(metadata);

  const firstName = profileRow?.first_name || metadataNames.firstName || "";
  const lastName = profileRow?.last_name || metadataNames.lastName || "";
  const fullName = `${firstName} ${lastName}`.trim();

  const avatarUrl =
    profileRow?.avatar_url ||
    normalizeText(metadata.avatar_url || metadata.picture || metadata.avatar) ||
    "";

  const preferences = normalizePreferences(profileRow?.preferences_json || {});
  const creatorSettings = normalizeCreatorSettings(
    profileRow?.creator_settings_json || {}
  );

  return {
    id: authUser?.id || "",
    email: profileRow?.email || authUser?.email || "",
    name: fullName || authUser?.email || "Reader User",
    firstName,
    lastName,
    username:
      profileRow?.username ||
      normalizeUsername(
        metadata.username ||
          metadata.user_name ||
          metadata.preferred_username ||
          authUser?.email?.split("@")?.[0]
      ) ||
      "",
    bio: profileRow?.bio || "",
    phone: profileRow?.phone || "",
    website: profileRow?.website || "",
    location: profileRow?.location || "",
    avatarUrl,
    avatar: avatarUrl,
    profileImage: avatarUrl,
    photoURL: avatarUrl,
    readingGoal: profileRow?.reading_goal || "",
    roleLabel: profileRow?.role_label || "Reader & Writer",
    preferences,
    creatorSettings,
  };
};

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProfileRow = useCallback(async (userId) => {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (error) throw error;
    return data;
  }, []);

  const insertProfileWithFallbackUsername = useCallback(async (payload) => {
    const usernameBase =
      payload.username ||
      normalizeUsername(payload.email?.split("@")?.[0]) ||
      `reader-${payload.id.slice(0, 6)}`;

    const attempts = [
      usernameBase,
      `${usernameBase}-${payload.id.slice(0, 4)}`,
      `${usernameBase}-${payload.id.slice(0, 6)}`,
      `reader-${payload.id.slice(0, 8)}`,
    ];

    let lastError = null;

    for (const candidate of attempts) {
      const nextPayload = {
        ...payload,
        username: normalizeUsername(candidate),
      };

      const { data, error } = await supabase
        .from("profiles")
        .insert(nextPayload)
        .select()
        .single();

      if (!error) return data;
      lastError = error;

      const message = String(error.message || "").toLowerCase();
      const isUsernameConflict =
        error.code === "23505" && message.includes("username");

      if (!isUsernameConflict) {
        throw error;
      }
    }

    throw lastError || new Error("Profile create nahi ho paayi.");
  }, []);

  const ensureProfileRow = useCallback(async (authUser) => {
    const existing = await fetchProfileRow(authUser.id);

    if (existing) {
      const seed = buildProfileSeed(authUser);
      const patch = {};

      if (!existing.email && seed.email) patch.email = seed.email;
      if (!existing.first_name && seed.first_name) patch.first_name = seed.first_name;
      if (!existing.last_name && seed.last_name) patch.last_name = seed.last_name;
      if (!existing.username && seed.username) patch.username = seed.username;
      if (!existing.avatar_url && seed.avatar_url) patch.avatar_url = seed.avatar_url;
      if (!existing.preferences_json) patch.preferences_json = seed.preferences_json;
      if (!existing.creator_settings_json) {
        patch.creator_settings_json = seed.creator_settings_json;
      }

      if (Object.keys(patch).length > 0) {
        const { error } = await supabase
          .from("profiles")
          .update(patch)
          .eq("id", authUser.id);

        if (error) throw error;

        return fetchProfileRow(authUser.id);
      }

      return existing;
    }

    const payload = buildProfileSeed(authUser);
    return insertProfileWithFallbackUsername(payload);
  }, [fetchProfileRow, insertProfileWithFallbackUsername]);

  const syncAuthUser = useCallback(async (authUser) => {
    const ensured = await ensureProfileRow(authUser);
    const finalProfile = ensured || (await fetchProfileRow(authUser.id));
    const mappedUser = mapProfileToAppUser(authUser, finalProfile);

    setProfile(finalProfile);
    setUser(mappedUser);

    return finalProfile;
  }, [ensureProfileRow, fetchProfileRow]);

  useEffect(() => {
    let active = true;

    const bootstrap = async () => {
      try {
        const {
          data: { session: currentSession },
          error,
        } = await supabase.auth.getSession();

        if (error) throw error;
        if (!active) return;

        setSession(currentSession ?? null);

        if (currentSession?.user) {
          await syncAuthUser(currentSession.user);
          if (!active) return;
        } else {
          setUser(null);
          setProfile(null);
        }
      } catch (error) {
        console.error("Auth bootstrap failed:", error);
        if (active) {
          setUser(null);
          setProfile(null);
          setSession(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void bootstrap();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;

      setSession(nextSession ?? null);

      if (!nextSession?.user) {
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      setLoading(true);

      void (async () => {
        try {
          await syncAuthUser(nextSession.user);
        } catch (error) {
          console.error("Auth state sync failed:", error);
        } finally {
          if (active) setLoading(false);
        }
      })();
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [syncAuthUser]);

  const beginEmailPasswordSignup = useCallback(async ({
    firstName = "",
    lastName = "",
    username = "",
    email,
    password,
  }) => {
    const { data, error } = await supabase.auth.signUp({
      email: normalizeEmail(email),
      password,
      options: {
        data: {
          first_name: normalizeText(firstName),
          last_name: normalizeText(lastName),
          username: normalizeUsername(username),
        },
        emailRedirectTo: window.location.origin,
      },
    });

    if (error) throw error;
    return data;
  }, []);

  const verifySignupOtp = useCallback(async ({ email, token }) => {
    const {
      data: { session: nextSession },
      error,
    } = await supabase.auth.verifyOtp({
      email: normalizeEmail(email),
      token: normalizeText(token),
      type: "signup",
    });

    if (error) throw error;

    if (nextSession?.user) {
      await syncAuthUser(nextSession.user);
    }

    return nextSession;
  }, [syncAuthUser]);

  const resendSignupOtp = useCallback(async ({ email }) => {
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: normalizeEmail(email),
      options: {
        emailRedirectTo: window.location.origin,
      },
    });

    if (error) throw error;
    return true;
  }, []);

  const sendLoginEmailOtp = useCallback(async ({ email }) => {
    const { error } = await supabase.auth.signInWithOtp({
      email: normalizeEmail(email),
      options: {
        shouldCreateUser: false,
        emailRedirectTo: window.location.origin,
      },
    });

    if (error) throw error;
    return true;
  }, []);

  const verifyLoginEmailOtp = useCallback(async ({ email, token }) => {
    const {
      data: { session: nextSession },
      error,
    } = await supabase.auth.verifyOtp({
      email: normalizeEmail(email),
      token: normalizeText(token),
      type: "email",
    });

    if (error) throw error;

    if (nextSession?.user) {
      await syncAuthUser(nextSession.user);
    }

    return nextSession;
  }, [syncAuthUser]);

  const loginWithPassword = useCallback(async ({ email, password }) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizeEmail(email),
      password,
    });

    if (error) throw error;
    return data;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin,
      },
    });

    if (error) throw error;
    return true;
  }, []);

  const sendPasswordResetEmail = useCallback(async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(
      normalizeEmail(email),
      {
        redirectTo: window.location.origin,
      }
    );

    if (error) throw error;
    return true;
  }, []);

  const logout = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;

    setUser(null);
    setProfile(null);
    setSession(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    const {
      data: { user: freshAuthUser },
      error,
    } = await supabase.auth.getUser();

    if (error) throw error;
    if (!freshAuthUser) return null;

    return syncAuthUser(freshAuthUser);
  }, [syncAuthUser]);

  const updateProfile = useCallback(async (updates = {}) => {
    if (!session?.user) {
      throw new Error("No authenticated user found.");
    }

    const currentAuthUser = session.user;

    const metadataUpdates = {};
    if ("firstName" in updates) metadataUpdates.first_name = normalizeText(updates.firstName);
    if ("lastName" in updates) metadataUpdates.last_name = normalizeText(updates.lastName);
    if ("username" in updates) metadataUpdates.username = normalizeUsername(updates.username);
    if ("avatarUrl" in updates) {
      metadataUpdates.avatar_url = normalizeText(updates.avatarUrl);
      metadataUpdates.avatar = normalizeText(updates.avatarUrl);
    }

    const authPayload = {};
    if (
      "email" in updates &&
      normalizeEmail(updates.email) &&
      normalizeEmail(updates.email) !== normalizeEmail(currentAuthUser.email)
    ) {
      authPayload.email = normalizeEmail(updates.email);
    }

    if (Object.keys(metadataUpdates).length > 0) {
      authPayload.data = metadataUpdates;
    }

    let nextAuthUser = currentAuthUser;

    if (Object.keys(authPayload).length > 0) {
      const { data, error } = await supabase.auth.updateUser(authPayload);
      if (error) throw error;
      nextAuthUser = data?.user || nextAuthUser;
      setSession((prev) => (prev ? { ...prev, user: nextAuthUser } : prev));
    }

    const profilePayload = {};

    if ("firstName" in updates) profilePayload.first_name = normalizeText(updates.firstName);
    if ("lastName" in updates) profilePayload.last_name = normalizeText(updates.lastName);
    if ("username" in updates) profilePayload.username = normalizeUsername(updates.username);
    if ("bio" in updates) profilePayload.bio = normalizeText(updates.bio);
    if ("phone" in updates) profilePayload.phone = normalizeText(updates.phone);
    if ("website" in updates) profilePayload.website = normalizeText(updates.website);
    if ("location" in updates) profilePayload.location = normalizeText(updates.location);
    if ("avatarUrl" in updates) profilePayload.avatar_url = normalizeText(updates.avatarUrl);
    if ("readingGoal" in updates) profilePayload.reading_goal = normalizeText(updates.readingGoal);
    if ("roleLabel" in updates) {
      profilePayload.role_label = normalizeText(updates.roleLabel) || "Reader & Writer";
    }
    if ("email" in updates) profilePayload.email = normalizeEmail(updates.email);
    if ("preferences" in updates) {
      profilePayload.preferences_json = normalizePreferences(updates.preferences || {});
    }
    if ("creatorSettings" in updates) {
      profilePayload.creator_settings_json = normalizeCreatorSettings(
        updates.creatorSettings || {}
      );
    }

    if (Object.keys(profilePayload).length > 0) {
      const { error } = await supabase
        .from("profiles")
        .update(profilePayload)
        .eq("id", currentAuthUser.id);

      if (error) throw error;
    }

    await syncAuthUser(nextAuthUser);
    return true;
  }, [session?.user, syncAuthUser]);

  const value = useMemo(
    () => ({
      session,
      profile,
      user,
      loading,
      isAuthenticated: !!session?.user,

      signup: beginEmailPasswordSignup,
      login: loginWithPassword,

      beginEmailPasswordSignup,
      verifySignupOtp,
      resendSignupOtp,
      sendLoginEmailOtp,
      verifyLoginEmailOtp,
      loginWithPassword,
      signInWithGoogle,
      sendPasswordResetEmail,

      logout,
      updateProfile,
      refreshProfile,
    }),
    [
      session,
      profile,
      user,
      loading,
      beginEmailPasswordSignup,
      loginWithPassword,
      verifySignupOtp,
      resendSignupOtp,
      sendLoginEmailOtp,
      verifyLoginEmailOtp,
      signInWithGoogle,
      sendPasswordResetEmail,
      logout,
      updateProfile,
      refreshProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
