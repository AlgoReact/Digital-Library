import { NavLink } from "react-router-dom";

const HomeIcon = () => (
  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1v-9.5Z"
    />
  </svg>
);

const ExploreIcon = () => (
  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="m14.5 9.5-4 4m1.5-6.5c4.4 0 8 3.6 8 8s-3.6 8-8 8-8-3.6-8-8 3.6-8 8-8Zm0 0L20 4"
    />
  </svg>
);

const UploadIcon = () => (
  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="M12 16V5m0 0-4 4m4-4 4 4M5 19h14"
    />
  </svg>
);

const BookmarkIcon = () => (
  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="M7 4.5A1.5 1.5 0 0 1 8.5 3h7A1.5 1.5 0 0 1 17 4.5V20l-5-3-5 3V4.5Z"
    />
  </svg>
);

const LibraryIcon = () => (
  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="M4 6.5A1.5 1.5 0 0 1 5.5 5H9v14H5.5A1.5 1.5 0 0 1 4 17.5v-11ZM10.5 5H14v14h-3.5V5ZM15.5 5H19a1.5 1.5 0 0 1 1.5 1.5v11A1.5 1.5 0 0 1 19 19h-3.5V5Z"
    />
  </svg>
);

const ProfileIcon = () => (
  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="M15 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm5 13a7 7 0 1 0-14 0"
    />
  </svg>
);

const items = [
  { label: "Home", icon: <HomeIcon />, to: "/" },
  { label: "Explore", icon: <ExploreIcon />, to: "/explore" },
  { label: "Upload", icon: <UploadIcon />, to: "/upload" },
  { label: "Content", icon: <LibraryIcon />, to: "/my-content" },
  { label: "Saved", icon: <BookmarkIcon />, to: "/saved" },
  { label: "Profile", icon: <ProfileIcon />, to: "/profile" },
];

const MobileBottomNav = () => {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200/70 bg-white/80 backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/80 lg:hidden">
      <div className="mx-auto grid max-w-xl grid-cols-6 px-2 py-2">
        {items.map((item) => (
          <NavLink
            key={item.label}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-[11px] transition ${
                isActive
                  ? "text-indigo-600 dark:text-indigo-400"
                  : "text-slate-500 dark:text-slate-400"
              }`
            }
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </div>
    </div>
  );
};

export default MobileBottomNav;