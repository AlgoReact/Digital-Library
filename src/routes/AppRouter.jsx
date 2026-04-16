import { useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import ProtectedRoute from "../components/auth/ProtectedRoute";
import { useAuth } from "../context/AuthContext";
import MainLayout from "../layouts/MainLayout";
import CreatorProfile from "../pages/CreatorProfile";
import Explore from "../pages/Explore";
import Home from "../pages/Home";
import Login from "../pages/Login";
import MyContent from "../pages/MyContent";
import NotFound from "../pages/NotFound";
import Profile from "../pages/Profile";
import Reader from "../pages/Reader";
import Saved from "../pages/Saved";
import Signup from "../pages/Signup";
import Upload from "../pages/Upload";
import Notifications from "../pages/Notifications";

const CATEGORIES = [
  "Trending",
  "Books",
  "Notes",
  "Shayari",
  "Thoughts",
  "Stories",
];

const AppRouter = () => {
  const { user } = useAuth();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Trending");
  const [selectedLanguage, setSelectedLanguage] = useState("English");
  const [sortBy, setSortBy] = useState("Trending");
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    const profileTheme = user?.preferences?.theme;
    const effectiveTheme = savedTheme || profileTheme || "light";
    const shouldUseDark = effectiveTheme === "dark";

    setDarkMode(shouldUseDark);
    document.documentElement.classList.toggle("dark", shouldUseDark);
  }, [user?.preferences?.theme]);

  const toggleDarkMode = () => {
    const nextMode = !darkMode;
    setDarkMode(nextMode);
    document.documentElement.classList.toggle("dark", nextMode);
    localStorage.setItem("theme", nextMode ? "dark" : "light");
  };

  return (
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
  path="/notifications"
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
  );
};

export default AppRouter;