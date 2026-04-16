import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import usePageTitle from "../hooks/usePageTitle";
import {
  fetchCreatorFollowerCount,
  fetchFollowingCount,
  uploadAvatar,
} from "../lib/profile";

const CATEGORY_OPTIONS = ["Stories", "Shayari", "Books", "Notes", "Thoughts"];
const LANGUAGE_OPTIONS = ["English", "Hindi"];
const THEME_OPTIONS = ["light", "dark"];
const READING_MODE_OPTIONS = ["Paper", "Sepia", "Night"];
const FONT_SIZE_OPTIONS = ["Comfort", "Large", "XL"];
const LINE_HEIGHT_OPTIONS = ["Relaxed", "Spacious"];

const getCurrentTheme = () => {
  try {
    return localStorage.getItem("theme") || "";
  } catch {
    return "";
  }
};

const buildInitialForm = (user) => ({
  firstName: user?.firstName || "",
  lastName: user?.lastName || "",
  username: user?.username || "",
  email: user?.email || "",
  bio: user?.bio || "",
  phone: user?.phone || "",
  website: user?.website || "",
  location: user?.location || "",
  avatarUrl: user?.avatarUrl || user?.avatar || user?.profileImage || "",
  readingGoal: user?.readingGoal || "",
  roleLabel: user?.roleLabel || "Reader & Writer",
  preferences: {
    theme: getCurrentTheme() || user?.preferences?.theme || "light",
    readingMode: user?.preferences?.readingMode || "Paper",
    fontSize: user?.preferences?.fontSize || "Comfort",
    lineHeight: user?.preferences?.lineHeight || "Relaxed",
  },
  creatorSettings: {
    defaultCategory: user?.creatorSettings?.defaultCategory || "Stories",
    defaultLanguage: user?.creatorSettings?.defaultLanguage || "English",
    allowComments: user?.creatorSettings?.allowComments ?? true,
  },
});

const SectionCard = ({ title, description, children }) => (
  <section className="rounded-[28px] border border-slate-200/70 bg-white/85 p-6 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-slate-700 dark:bg-slate-950/85 dark:shadow-[0_10px_45px_rgba(0,0,0,0.4)]">
    <div className="mb-5">
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
        {title}
      </h2>
      {description ? (
        <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
          {description}
        </p>
      ) : null}
    </div>
    {children}
  </section>
);

const Field = ({ label, children }) => (
  <div>
    <label className="mb-2 block text-sm font-medium text-slate-800 dark:text-slate-200">
      {label}
    </label>
    {children}
  </div>
);

const SelectField = ({ label, value, onChange, options }) => (
  <Field label={label}>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:focus:border-indigo-500 dark:focus:ring-indigo-500/10"
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  </Field>
);

const StatCard = ({ label, value, subtle = false }) => (
  <div
    className={`rounded-2xl border p-4 ${
      subtle
        ? "border-slate-200/70 bg-white/80 dark:border-slate-700 dark:bg-slate-900/70"
        : "border-slate-200/70 bg-white/85 dark:border-white/10 dark:bg-white/[0.04]"
    }`}
  >
    <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
      {label}
    </p>
    <p className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">
      {value}
    </p>
  </div>
);

const Badge = ({ children }) => (
  <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-white/10 dark:text-slate-300">
    {children}
  </span>
);

const Profile = () => {
  const navigate = useNavigate();
  const { user, loading, updateProfile, refreshProfile, logout } = useAuth();
  usePageTitle("Profile");

  const [form, setForm] = useState(() => buildInitialForm(user));
  const [localAvatarPreview, setLocalAvatarPreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [followerCount, setFollowerCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [statsLoading, setStatsLoading] = useState(false);
  const [logoutBusy, setLogoutBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    setForm(buildInitialForm(user));
  }, [user]);

  useEffect(() => {
    if (!user?.id) return;

    let active = true;

    const loadStats = async () => {
      setStatsLoading(true);

      try {
        const [followers, following] = await Promise.all([
          fetchCreatorFollowerCount(user.id),
          fetchFollowingCount(user.id),
        ]);

        if (!active) return;

        setFollowerCount(followers || 0);
        setFollowingCount(following || 0);
      } catch (error) {
        console.error("Profile stats load failed:", error);
      } finally {
        if (active) {
          setStatsLoading(false);
        }
      }
    };

    void loadStats();

    return () => {
      active = false;
    };
  }, [user?.id]);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 2200);
    return () => clearTimeout(timer);
  }, [message]);

  useEffect(() => {
    if (!errorMessage) return;
    const timer = setTimeout(() => setErrorMessage(""), 2600);
    return () => clearTimeout(timer);
  }, [errorMessage]);

  useEffect(() => {
    return () => {
      if (localAvatarPreview) {
        URL.revokeObjectURL(localAvatarPreview);
      }
    };
  }, [localAvatarPreview]);

  const avatarPreview = useMemo(() => {
    return localAvatarPreview || form.avatarUrl || "";
  }, [localAvatarPreview, form.avatarUrl]);

  const displayName = useMemo(() => {
    const fullName = `${form.firstName || ""} ${form.lastName || ""}`.trim();
    return fullName || user?.name || form.username || "Reader User";
  }, [form.firstName, form.lastName, form.username, user?.name]);

  const updateField = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const updatePreference = (key, value) => {
    setForm((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        [key]: value,
      },
    }));
  };

  const updateCreatorSetting = (key, value) => {
    setForm((prev) => ({
      ...prev,
      creatorSettings: {
        ...prev.creatorSettings,
        [key]: value,
      },
    }));
  };

  const applyThemeImmediately = (theme) => {
    const shouldUseDark = theme === "dark";
    localStorage.setItem("theme", shouldUseDark ? "dark" : "light");
    document.documentElement.classList.toggle("dark", shouldUseDark);
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file || !user?.id) return;

    setErrorMessage("");
    setMessage("");

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Please choose an image file.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setErrorMessage("Avatar image should be under 2 MB.");
      return;
    }

    if (localAvatarPreview) {
      URL.revokeObjectURL(localAvatarPreview);
    }

    const preview = URL.createObjectURL(file);
    setLocalAvatarPreview(preview);
    setAvatarUploading(true);

    try {
      const uploadResult = await uploadAvatar({
        userId: user.id,
        file,
      });

      const finalAvatarUrl = uploadResult.publicUrl || "";

      await updateProfile({
        avatarUrl: finalAvatarUrl,
      });

      await refreshProfile();

      setForm((prev) => ({
        ...prev,
        avatarUrl: finalAvatarUrl,
      }));

      URL.revokeObjectURL(preview);
      setLocalAvatarPreview("");
      setMessage("Avatar updated successfully.");
    } catch (error) {
      console.error("Avatar upload failed:", error);
      setErrorMessage(error.message || "Avatar upload failed.");
    } finally {
      setAvatarUploading(false);
      event.target.value = "";
    }
  };

  const handleRemoveAvatar = async () => {
    if (!user?.id) return;

    setErrorMessage("");
    setMessage("");
    setAvatarUploading(true);

    try {
      await updateProfile({
        avatarUrl: "",
      });

      await refreshProfile();

      if (localAvatarPreview) {
        URL.revokeObjectURL(localAvatarPreview);
      }

      setLocalAvatarPreview("");
      setForm((prev) => ({
        ...prev,
        avatarUrl: "",
      }));

      setMessage("Avatar removed successfully.");
    } catch (error) {
      console.error("Avatar remove failed:", error);
      setErrorMessage(error.message || "Avatar remove failed.");
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleSave = async () => {
    if (!user?.id) return;

    setSaving(true);
    setMessage("");
    setErrorMessage("");

    try {
      await updateProfile({
        firstName: form.firstName,
        lastName: form.lastName,
        username: form.username,
        email: form.email,
        bio: form.bio,
        phone: form.phone,
        website: form.website,
        location: form.location,
        avatarUrl: form.avatarUrl,
        readingGoal: form.readingGoal,
        roleLabel: form.roleLabel,
        preferences: form.preferences,
        creatorSettings: form.creatorSettings,
      });

      await refreshProfile();
      applyThemeImmediately(form.preferences.theme);
      setMessage("Profile updated successfully.");
    } catch (error) {
      console.error("Profile save failed:", error);
      setErrorMessage(error.message || "Profile save failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    if (logoutBusy) return;

    setLogoutBusy(true);
    setErrorMessage("");

    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
      setErrorMessage(error.message || "Logout failed.");
    } finally {
      setLogoutBusy(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-[28px] border border-slate-200/70 bg-white/85 p-8 text-center shadow-[0_15px_40px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_15px_60px_rgba(0,0,0,0.35)]">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600 dark:border-white/10 dark:border-t-indigo-400" />
          <p className="mt-5 text-sm font-medium text-slate-700 dark:text-slate-200">
            Profile load ho raha hai...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-[32px] border border-slate-200/70 bg-white/90 shadow-[0_15px_40px_rgba(15,23,42,0.06)] backdrop-blur-2xl dark:border-slate-700 dark:bg-slate-950/90 dark:shadow-[0_15px_60px_rgba(0,0,0,0.45)]">
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-br from-slate-100 via-white to-slate-200 dark:from-slate-950 dark:via-[#09111a] dark:to-[#071019]" />
          {avatarPreview ? (
            <>
              <img
                src={avatarPreview}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full scale-110 object-cover blur-3xl opacity-35"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-white/35 via-white/12 to-white/80 dark:from-black/30 dark:via-black/10 dark:to-slate-950/80" />
            </>
          ) : null}

          <div className="relative z-10 p-6 lg:p-8">
            <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
              Profile settings
            </p>

            <div className="mt-6 grid gap-8 lg:grid-cols-[180px_minmax(0,1fr)] lg:items-center">
              <div className="flex justify-center lg:justify-start">
                <div className="flex h-36 w-36 items-center justify-center overflow-hidden rounded-[28px] border border-slate-200/70 bg-white shadow-[0_16px_34px_rgba(15,23,42,0.08)] dark:border-white/10 dark:bg-white/[0.05]">
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt={displayName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-4xl font-bold text-slate-500 dark:text-slate-300">
                      {(displayName || "U").slice(0, 1).toUpperCase()}
                    </span>
                  )}
                </div>
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap gap-2">
                  <Badge>{form.roleLabel || "Reader & Writer"}</Badge>
                  <Badge>{form.creatorSettings.defaultCategory}</Badge>
                  {form.location ? <Badge>{form.location}</Badge> : null}
                  {statsLoading ? <Badge>Loading stats...</Badge> : null}
                </div>

                <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                  {displayName}
                </h1>

                <p className="mt-2 text-sm font-medium text-indigo-600 dark:text-indigo-400">
                  @{form.username || "username"}
                </p>

                <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-400 sm:text-base">
                  {form.bio || "Add a short bio so readers and creators can know more about you."}
                </p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  <StatCard label="Followers" value={followerCount} />
                  <StatCard label="Following" value={followingCount} />
                  <StatCard label="Role" value={form.roleLabel || "Reader & Writer"} />
                  <StatCard
                    label="Default category"
                    value={form.creatorSettings.defaultCategory}
                  />
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                 <div className="mt-6 flex flex-wrap gap-3">
  <button
    type="button"
    onClick={() => navigate("/my-content")}
    className="rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-medium text-white shadow-[0_8px_25px_rgba(99,102,241,0.35)] transition hover:scale-[1.02]"
  >
    Open my content
  </button>

  <button
    type="button"
    onClick={() => navigate("/upload")}
    className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]"
  >
    Create new post
  </button>
</div>

                  <button
                    type="button"
                    onClick={() => navigate("/my-content")}
                    className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]"
                  >
                    Open my content
                  </button>
                </div>
              </div>
            </div>

            {message ? (
              <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
                {message}
              </div>
            ) : null}

            {errorMessage ? (
              <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
                {errorMessage}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-6">
          <SectionCard
            title="Avatar"
            description="Image select karte hi avatar instantly upload aur save ho jayegi."
          >
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100 dark:border-white/10 dark:bg-white/[0.06]">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt="Profile avatar"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-2xl font-bold text-slate-500 dark:text-slate-300">
                    {(form.firstName || user.name || "U").slice(0, 1).toUpperCase()}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-3">
                <label className="cursor-pointer rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]">
                  {avatarUploading ? "Uploading..." : "Upload avatar"}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleAvatarChange}
                    className="hidden"
                    disabled={avatarUploading}
                  />
                </label>

                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  disabled={avatarUploading}
                  className="rounded-full border border-red-200 bg-red-50 px-5 py-3 text-sm font-medium text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-70 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
                >
                  Remove avatar
                </button>
              </div>
            </div>
          </SectionCard>

          <SectionCard
            title="Reading preferences"
            description="These defaults are used to personalize your reading experience."
          >
            <div className="grid gap-4 md:grid-cols-2">
              <SelectField
                label="Theme preference"
                value={form.preferences.theme}
                onChange={(value) => updatePreference("theme", value)}
                options={THEME_OPTIONS}
              />

              <SelectField
                label="Default reading mode"
                value={form.preferences.readingMode}
                onChange={(value) => updatePreference("readingMode", value)}
                options={READING_MODE_OPTIONS}
              />

              <SelectField
                label="Default font size"
                value={form.preferences.fontSize}
                onChange={(value) => updatePreference("fontSize", value)}
                options={FONT_SIZE_OPTIONS}
              />

              <SelectField
                label="Default line spacing"
                value={form.preferences.lineHeight}
                onChange={(value) => updatePreference("lineHeight", value)}
                options={LINE_HEIGHT_OPTIONS}
              />

              <div className="md:col-span-2">
                <Field label="Reading goal">
                  <input
                    type="text"
                    value={form.readingGoal}
                    onChange={(e) => updateField("readingGoal", e.target.value)}
                    placeholder="e.g. 20 mins daily"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:focus:border-indigo-500 dark:focus:ring-indigo-500/10"
                  />
                </Field>
              </div>
            </div>
          </SectionCard>

          <SectionCard
            title="Account"
            description="Session aur account access yahin se control karo."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <StatCard label="Username" value={user.username || "—"} subtle />
              <StatCard label="Email" value={form.email || "—"} subtle />
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleLogout}
                disabled={logoutBusy}
                className="rounded-full border border-red-200 bg-red-50 px-5 py-3 text-sm font-medium text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-70 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
              >
                {logoutBusy ? "Logging out..." : "Logout"}
              </button>
            </div>
          </SectionCard>
        </div>

        <div className="space-y-6">
          <SectionCard
            title="Account details"
            description="Basic information for your public and personal profile."
          >
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="First name">
                <input
                  type="text"
                  value={form.firstName}
                  onChange={(e) => updateField("firstName", e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:focus:border-indigo-500 dark:focus:ring-indigo-500/10"
                />
              </Field>

              <Field label="Last name">
                <input
                  type="text"
                  value={form.lastName}
                  onChange={(e) => updateField("lastName", e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:focus:border-indigo-500 dark:focus:ring-indigo-500/10"
                />
              </Field>

              <Field label="Username">
                <input
                  type="text"
                  value={form.username}
                  onChange={(e) => updateField("username", e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:focus:border-indigo-500 dark:focus:ring-indigo-500/10"
                />
              </Field>

              <Field label="Email">
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:focus:border-indigo-500 dark:focus:ring-indigo-500/10"
                />
              </Field>

              <Field label="Phone">
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:focus:border-indigo-500 dark:focus:ring-indigo-500/10"
                />
              </Field>

              <Field label="Website">
                <input
                  type="text"
                  value={form.website}
                  onChange={(e) => updateField("website", e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:focus:border-indigo-500 dark:focus:ring-indigo-500/10"
                />
              </Field>

              <div className="md:col-span-2">
                <Field label="Location">
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => updateField("location", e.target.value)}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:focus:border-indigo-500 dark:focus:ring-indigo-500/10"
                  />
                </Field>
              </div>

              <div className="md:col-span-2">
                <Field label="Role label">
                  <input
                    type="text"
                    value={form.roleLabel}
                    onChange={(e) => updateField("roleLabel", e.target.value)}
                    placeholder="Reader & Writer"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:focus:border-indigo-500 dark:focus:ring-indigo-500/10"
                  />
                </Field>
              </div>

              <div className="md:col-span-2">
                <Field label="Bio">
                  <textarea
                    rows={5}
                    value={form.bio}
                    onChange={(e) => updateField("bio", e.target.value)}
                    className="w-full rounded-[24px] border border-slate-200 bg-white px-4 py-4 text-sm leading-7 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:focus:border-indigo-500 dark:focus:ring-indigo-500/10"
                  />
                </Field>
              </div>
            </div>
          </SectionCard>

          <SectionCard
            title="Creator defaults"
            description="These defaults are used when you open the upload workspace."
          >
            <div className="grid gap-4 md:grid-cols-2">
              <SelectField
                label="Default category"
                value={form.creatorSettings.defaultCategory}
                onChange={(value) =>
                  updateCreatorSetting("defaultCategory", value)
                }
                options={CATEGORY_OPTIONS}
              />

              <SelectField
                label="Default language"
                value={form.creatorSettings.defaultLanguage}
                onChange={(value) =>
                  updateCreatorSetting("defaultLanguage", value)
                }
                options={LANGUAGE_OPTIONS}
              />

              <div className="md:col-span-2">
                <label className="inline-flex items-center gap-3 text-sm font-medium text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={form.creatorSettings.allowComments}
                    onChange={(e) =>
                      updateCreatorSetting("allowComments", e.target.checked)
                    }
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  Enable comments by default for new posts
                </label>
              </div>
            </div>
          </SectionCard>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || avatarUploading}
              className="rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-medium text-white shadow-[0_8px_25px_rgba(99,102,241,0.35)] transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {saving ? "Saving..." : "Save profile"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;