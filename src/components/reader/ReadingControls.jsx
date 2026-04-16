const HeartIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="M12 20s-7-4.35-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 5.65-7 10-7 10Z"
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

const ShareIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="M7 12 17 5m-10 7 10 7M18 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM6 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm12 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"
    />
  </svg>
);

const FocusIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="M8 3H5a2 2 0 0 0-2 2v3m16 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M8 21H5a2 2 0 0 1-2-2v-3"
    />
  </svg>
);

const ResetIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="M3 12a9 9 0 1 0 3.2-6.9M3 4v5h5"
    />
  </svg>
);

const ToggleGroup = ({ label, items, activeItem, onChange }) => {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {items.map((item) => {
          const isActive = activeItem === item;

          return (
            <button
              key={item}
              type="button"
              onClick={() => onChange(item)}
              className={`rounded-full px-3 py-2 text-xs font-medium transition-all duration-300 ${
                isActive
                  ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-[0_8px_20px_rgba(99,102,241,0.35)]"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:bg-white/[0.08]"
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
    </div>
  );
};

const ActionButton = ({ active, onClick, icon, label }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all duration-300 ${
        active
          ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300"
          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]"
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
};

const ReadingControls = ({
  readingMode,
  setReadingMode,
  fontSize,
  setFontSize,
  lineHeight,
  setLineHeight,
  liked,
  setLiked,
  saved,
  setSaved,
  showSocialActions = true,
  showTypographyControls = true,
  immersiveMode = false,
  onToggleImmersive,
  compactTitle = "Reading controls",
}) => {
  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: document.title,
          url: window.location.href,
        });
        return;
      }

      await navigator.clipboard.writeText(window.location.href);
      window.alert("Preview link copied to clipboard.");
    } catch {
      // silent fallback
    }
  };

  const handleReset = () => {
    setReadingMode("Paper");
    setFontSize("Comfort");
    setLineHeight("Relaxed");
  };

  return (
    <div className="rounded-[28px] border border-slate-200/70 bg-white/80 p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_10px_45px_rgba(0,0,0,0.35)]">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            {compactTitle}
          </p>
          <p className="mt-1 text-xs leading-6 text-slate-500 dark:text-slate-400">
            Focus mode: press <span className="font-semibold">F</span> • Exit:
            <span className="font-semibold"> Esc</span>
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          {showSocialActions ? (
            <>
              <ActionButton
                active={liked}
                onClick={() => setLiked((prev) => !prev)}
                icon={<HeartIcon />}
                label={liked ? "Liked" : "Like"}
              />
              <ActionButton
                active={saved}
                onClick={() => setSaved((prev) => !prev)}
                icon={<BookmarkIcon />}
                label={saved ? "Saved" : "Save"}
              />
              <ActionButton
                active={false}
                onClick={handleShare}
                icon={<ShareIcon />}
                label="Share"
              />
            </>
          ) : null}

          {onToggleImmersive ? (
            <ActionButton
              active={immersiveMode}
              onClick={onToggleImmersive}
              icon={<FocusIcon />}
              label={immersiveMode ? "Exit focus" : "Focus mode"}
            />
          ) : null}

          {showTypographyControls ? (
            <ActionButton
              active={false}
              onClick={handleReset}
              icon={<ResetIcon />}
              label="Reset"
            />
          ) : null}
        </div>
      </div>

      {showTypographyControls ? (
        <div className="mt-6 space-y-6">
          <ToggleGroup
            label="Reading mode"
            items={["Paper", "Sepia", "Night"]}
            activeItem={readingMode}
            onChange={setReadingMode}
          />

          <ToggleGroup
            label="Font size"
            items={["Comfort", "Large", "XL"]}
            activeItem={fontSize}
            onChange={setFontSize}
          />

          <ToggleGroup
            label="Line spacing"
            items={["Relaxed", "Spacious"]}
            activeItem={lineHeight}
            onChange={setLineHeight}
          />
        </div>
      ) : null}
    </div>
  );
};

export default ReadingControls;
