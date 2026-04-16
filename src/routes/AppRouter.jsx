import { lazy, Suspense, useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import ProtectedRoute from "../components/auth/ProtectedRoute";
import { useAuth } from "../context/AuthContext";
import MainLayout from "../Layouts/MainLayout";

const CreatorProfile = lazy(() => import("../pages/CreatorProfile"));
const Explore = lazy(() => import("../pages/Explore"));
const Home = lazy(() => import("../pages/Home"));
const Login = lazy(() => import("../pages/Login"));
const MyContent = lazy(() => import("../pages/MyContent"));
const NotFound = lazy(() => import("../pages/NotFound"));
const Notifications = lazy(() => import("../pages/Notifications"));
const Profile = lazy(() => import("../pages/Profile"));
const Reader = lazy(() => import("../pages/Reader"));
const Saved = lazy(() => import("../pages/Saved"));
const Signup = lazy(() => import("../pages/Signup"));
const Upload = lazy(() => import("../pages/Upload"));

const CATEGORIES = [
  "Trending",
  "Books",
  "Notes",
  "Shayari",
  "Thoughts",
  "Stories",
];

const RouteLoader = () => (
  <div className="flex min-h-[50vh] items-center justify-center px-4">
    <div className="w-full max-w-md rounded-[28px] border border-slate-200/70 bg-white/85 p-8 text-center shadow-[0_15px_40px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_15px_60px_rgba(0,0,0,0.35)]">
      <div className="mx-auto h-12 w-12 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600 dark:border-white/10 dark:border-t-indigo-400" />
      <p className="mt-5 text-sm font-medium text-slate-700 dark:text-slate-200">
        Loading page...
      </p>
    </div>
  </div>
);

const AppRouter = () => {
  const { user } = useAuth();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Trending");
  const [selectedLanguage, setSelectedLanguage] = useState("English");
  const [sortBy, setSortBy] = useState("Trending");
  const [themePreference, setThemePreference] = useState(() => {
    try {
      return localStorage.getItem("theme") || "";
    } catch {
      return "";
    }
  });

  const effectiveTheme = themePreference || user?.preferences?.theme || "light";
  const darkMode = effectiveTheme === "dark";

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  const toggleDarkMode = () => {
    const nextMode = !darkMode;
    const nextTheme = nextMode ? "dark" : "light";

    setThemePreference(nextTheme);

    try {
      localStorage.setItem("theme", nextTheme);
    } catch {
      // ignore localStorage write failures
    }
  };

  return (
    <Suspense fallback={<RouteLoader />}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route
          path="/"
          element={
            <MainLayout
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              darkMode={darkMode}
              onToggleDarkMode={toggleDarkMode}
              categories={CATEGORIES}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              selectedLanguage={selectedLanguage}
              onSelectLanguage={setSelectedLanguage}
              sortBy={sortBy}
              onSortChange={setSortBy}
            />
          }
        >
          <Route
            index
            element={
              <Home
                searchQuery={searchQuery}
                selectedCategory={selectedCategory}
                selectedLanguage={selectedLanguage}
                sortBy={sortBy}
              />
            }
          />

          <Route
            path="explore"
            element={
              <Explore
                searchQuery={searchQuery}
                selectedCategory={selectedCategory}
                selectedLanguage={selectedLanguage}
                sortBy={sortBy}
              />
            }
          />
          <Route path="reader" element={<Reader />} />
          <Route path="reader/:id" element={<Reader />} />
          <Route path="creator/:username" element={<CreatorProfile />} />

          <Route
            path="upload"
            element={
              <ProtectedRoute>
                <Upload />
              </ProtectedRoute>
            }
          />

          <Route
            path="saved"
            element={
              <ProtectedRoute>
                <Saved />
              </ProtectedRoute>
            }
          />
          <Route
            path="notifications"
            element={
              <ProtectedRoute>
                <Notifications />
              </ProtectedRoute>
            }
          />

          <Route
            path="my-content"
            element={
              <ProtectedRoute>
                <MyContent />
              </ProtectedRoute>
            }
          />

          <Route
            path="profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
};

export default AppRouter;
