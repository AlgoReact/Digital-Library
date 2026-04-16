import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const SearchIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="m20 20-4-4m1-5a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z"
    />
  </svg>
);

const UploadIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="M12 16V5m0 0-4 4m4-4 4 4M5 19h14"
    />
  </svg>
);

const LibraryIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="M4 6.5A1.5 1.5 0 0 1 5.5 5H9v14H5.5A1.5 1.5 0 0 1 4 17.5v-11ZM10.5 5H14v14h-3.5V5ZM15.5 5H19a1.5 1.5 0 0 1 1.5 1.5v11A1.5 1.5 0 0 1 19 19h-3.5V5Z"
    />
  </svg>
);

const SunIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="M12 3v2.5M12 18.5V21M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M3 12h2.5M18.5 12H21M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
    />
  </svg>
);

const MoonIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"
    />
  </svg>
);

const BellIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="M14.5 18.5h-5m9-1.5H5.5l1.6-1.8a2 2 0 0 0 .5-1.32V10a4.4 4.4 0 1 1 8.8 0v3.88c0 .49.18.96.5 1.32l1.6 1.8ZM14 18.5a2 2 0 1 1-4 0"
    />
  </svg>
);

const ChevronDownIcon = ({ open = false }) => (
  <svg
    className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="m6 9 6 6 6-6"
    />
  </svg>
);

const UserIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="M15 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm5 13a7 7 0 1 0-14 0"
    />
  </svg>
);

const BookmarkIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="M7 4.5A1.5 1.5 0 0 1 8.5 3h7A1.5 1.5 0 0 1 17 4.5V20l-5-3-5 3V4.5Z"
    />
  </svg>
);

const LogOutIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="M15 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3"
    />
  </svg>
);

const navLinkClass = ({ isActive }) =>
  `relative rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ${
    isActive
      ? "bg-slate-900 text-white shadow-[0_8px_20px_rgba(15,23,42,0.18)] dark:bg-white dark:text-slate-900"
      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
  }`;

const menuItemBaseClass =
  "flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-white/[0.06] dark:hover:text-white";

const Navbar = ({ searchQuery, onSearchChange, darkMode, onToggleDarkMode }) => {
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const displayName = user?.firstName || user?.name || "User";
  const avatarLabel = `${user?.firstName?.[0] || user?.name?.[0] || "U"}${
    user?.lastName?.[0] || ""
  }`.toUpperCase();

  const normalizedPath = location.pathname.replace(/\/+$/, "") || "/";
  const showSearch = normalizedPath === "/" || normalizedPath === "/explore";
  const brandLogo = darkMode
    ? "/branding/digital-library-logo-dark.png"
    : "/branding/digital-library-logo-light.png";

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (event) => {
      if (!menuRef.current?.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  const handleLogout = async () => {
    setMenuOpen(false);

    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      navigate("/login");
    }
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-black/5 bg-white/72 backdrop-blur-2xl transition-all duration-500 dark:border-white/10 dark:bg-slate-950/68">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="group flex shrink-0 items-center transition-transform duration-300 hover:scale-[1.01]"
        >
          <img
            src={brandLogo}
            alt="Digital Library"
            className="h-11 w-auto object-contain sm:h-12"
            draggable="false"
          />
        </Link>

        <nav className="hidden items-center gap-1 rounded-full border border-slate-200/70 bg-white/75 p-1 shadow-[0_8px_24px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.03] dark:shadow-[0_8px_30px_rgba(0,0,0,0.28)] lg:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/explore" className={navLinkClass}>
            Explore
          </NavLink>

          {isAuthenticated ? (
            <>
              <NavLink to="/saved" className={navLinkClass}>
                Saved
              </NavLink>
              <NavLink to="/my-content" className={navLinkClass}>
                My Content
              </NavLink>
            </>
          ) : null}
        </nav>

        <div className="flex-1">
          {showSearch ? (
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400 transition-colors duration-300 dark:text-slate-500">
                <SearchIcon />
              </span>

              <input
                type="text"
                value={searchQuery || ""}
                onChange={(e) => onSearchChange?.(e.target.value)}
                placeholder="Search books, notes, shayari, stories..."
                className="w-full rounded-full border border-slate-200/70 bg-white/85 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition-all duration-300 placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:placeholder:text-slate-500 dark:hover:bg-white/[0.06] dark:focus:border-indigo-500 dark:focus:bg-white/[0.07] dark:focus:ring-indigo-500/10"
              />
            </div>
          ) : (
            <div className="hidden lg:block" />
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition-all duration-300 hover:scale-105 hover:bg-slate-50 hover:shadow-md active:scale-95 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
          >
            {darkMode ? <SunIcon /> : <MoonIcon />}
          </button>

          {isAuthenticated ? (
            <>
              <Link
                to="/notifications"
                className={`inline-flex h-10 w-10 items-center justify-center rounded-full border shadow-sm transition-all duration-300 hover:scale-105 hover:shadow-md active:scale-95 ${
                  location.pathname === "/notifications"
                    ? "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
                }`}
                aria-label="Notifications"
                title="Notifications"
              >
                <BellIcon />
              </Link>

              <Link
                to="/upload"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-medium text-white shadow-[0_8px_25px_rgba(99,102,241,0.35)] transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_12px_35px_rgba(99,102,241,0.45)] active:scale-[0.98]"
              >
                <UploadIcon />
                <span className="hidden sm:inline">Upload</span>
              </Link>

              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-label="Open account menu"
                  title={displayName}
                  className="flex items-center gap-2 rounded-full border border-slate-200/70 bg-white/85 py-1 pl-1 pr-3 shadow-[0_8px_24px_rgba(15,23,42,0.06)] transition hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.06]"
                >
                  <span
                    className={`flex h-9 w-9 items-center justify-center overflow-hidden rounded-full text-sm font-semibold text-white shadow-md ring-2 ring-white transition-all duration-300 dark:ring-slate-950 ${
                      location.pathname === "/profile"
                        ? "bg-gradient-to-br from-indigo-600 to-violet-600 shadow-[0_10px_28px_rgba(99,102,241,0.35)]"
                        : "bg-gradient-to-br from-pink-500 to-orange-500"
                    }`}
                  >
                    {user?.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={displayName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      avatarLabel
                    )}
                  </span>

                  <span className="hidden max-w-[120px] truncate text-sm font-medium text-slate-700 dark:text-slate-200 sm:block">
                    {displayName}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    <ChevronDownIcon open={menuOpen} />
                  </span>
                </button>

                {menuOpen ? (
                  <div className="absolute right-0 top-[calc(100%+12px)] z-[70] w-[280px] overflow-hidden rounded-[28px] border border-slate-200/70 bg-white/95 p-3 shadow-[0_20px_60px_rgba(15,23,42,0.16)] backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/95 dark:shadow-[0_24px_70px_rgba(0,0,0,0.48)]">
                    <div className="rounded-[22px] border border-slate-200/70 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-white/[0.04]">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-sm font-semibold text-white">
                          {user?.avatarUrl ? (
                            <img
                              src={user.avatarUrl}
                              alt={displayName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            avatarLabel
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                            {displayName}
                          </p>
                          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                            @{user?.username || "username"}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 space-y-1">
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          navigate("/notifications");
                        }}
                        className={menuItemBaseClass}
                      >
                        <BellIcon />
                        <span>Notifications</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          navigate("/profile");
                        }}
                        className={menuItemBaseClass}
                      >
                        <UserIcon />
                        <span>Profile</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          navigate("/my-content");
                        }}
                        className={menuItemBaseClass}
                      >
                        <LibraryIcon />
                        <span>My Content</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          navigate("/saved");
                        }}
                        className={menuItemBaseClass}
                      >
                        <BookmarkIcon />
                        <span>Saved</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          navigate("/upload");
                        }}
                        className={menuItemBaseClass}
                      >
                        <UploadIcon />
                        <span>Upload</span>
                      </button>
                    </div>

                    <div className="my-3 h-px bg-slate-200/70 dark:bg-white/10" />

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-500/10"
                    >
                      <LogOutIcon />
                      <span>Logout</span>
                    </button>
                  </div>
                ) : null}
              </div>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
              >
                Login
              </Link>

              <Link
                to="/signup"
                className="rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-medium text-white shadow-[0_8px_25px_rgba(99,102,241,0.35)] transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_12px_35px_rgba(99,102,241,0.45)]"
              >
                Create account
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
