import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import CategoryBar from "../components/layout/CategoryBar";
import MobileBottomNav from "../components/layout/MobileBottomNav";

const MainLayout = ({
  searchQuery,
  onSearchChange,
  darkMode,
  onToggleDarkMode,
  categories,
  selectedCategory,
  onSelectCategory,
  selectedLanguage,
  onSelectLanguage,
  sortBy,
  onSortChange,
}) => {
  const location = useLocation();

  const normalizedPath =
    location.pathname.replace(/\/+$/, "") || "/";

  const showDiscoveryControls =
    normalizedPath === "/" || normalizedPath === "/explore";

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-50 text-slate-900 transition-all duration-700 dark:bg-[#020617] dark:text-white">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        darkMode={darkMode}
        onToggleDarkMode={onToggleDarkMode}
      />

      <div className="pt-16 pb-24 lg:pb-6">
        {showDiscoveryControls ? (
          <CategoryBar
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={onSelectCategory}
            selectedLanguage={selectedLanguage}
            onSelectLanguage={onSelectLanguage}
            sortBy={sortBy}
            onSortChange={onSortChange}
          />
        ) : null}

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>

      <MobileBottomNav />
    </div>
  );
};

export default MainLayout;