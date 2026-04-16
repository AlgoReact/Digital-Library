import { useState } from "react";

const ToolbarButton = ({ children, onClick, disabled = false, active = false }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`rounded-full px-4 py-2 text-sm font-medium transition ${
        active
          ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-[0_8px_20px_rgba(99,102,241,0.35)]"
          : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]"
      }`}
    >
      {children}
    </button>
  );
};

const PdfToolbar = ({
  pageNumber,
  numPages,
  onPrevPage,
  onNextPage,
  onJumpToPage,
  scale,
  onZoomOut,
  onZoomIn,
  fitMode,
  onSetFitMode,
  immersiveMode,
  onToggleImmersive,
  saved,
  onToggleSaved,
  saveBusy = false,
}) => {
  const [draftPageInput, setDraftPageInput] = useState(null);
  const pageInput = draftPageInput ?? String(pageNumber || 1);

  const handlePageSubmit = () => {
    const nextValue = draftPageInput ?? String(pageNumber || 1);
    const parsed = Number(nextValue);

    setDraftPageInput(null);

    if (nextValue === "") {
      return;
    }

    if (!Number.isFinite(parsed)) {
      return;
    }

    onJumpToPage(parsed);
  };

  return (
    <div className="sticky top-4 z-40 rounded-[28px] border border-slate-200/70 bg-white/90 p-3 shadow-[0_16px_40px_rgba(15,23,42,0.1)] backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/85 dark:shadow-[0_18px_50px_rgba(0,0,0,0.45)]">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <ToolbarButton onClick={onPrevPage} disabled={pageNumber <= 1}>
            Prev
          </ToolbarButton>

          <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 dark:border-white/10 dark:bg-white/[0.04]">
            <input
              type="number"
              min={1}
              max={numPages || 1}
              value={pageInput}
              onFocus={() => setDraftPageInput(String(pageNumber || 1))}
              onChange={(e) => setDraftPageInput(e.target.value)}
              onBlur={handlePageSubmit}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handlePageSubmit();
                }
              }}
              className="w-16 bg-transparent text-center text-sm font-medium text-slate-800 outline-none dark:text-white"
            />
            <span className="text-xs text-slate-500 dark:text-slate-400">
              / {numPages || 1}
            </span>
          </div>

          <ToolbarButton
            onClick={onNextPage}
            disabled={!numPages || pageNumber >= numPages}
          >
            Next
          </ToolbarButton>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ToolbarButton onClick={onZoomOut}>-</ToolbarButton>
          <div className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200">
            {Math.round(scale * 100)}%
          </div>
          <ToolbarButton onClick={onZoomIn}>+</ToolbarButton>

          <ToolbarButton
            active={fitMode === "width"}
            onClick={() => onSetFitMode("width")}
          >
            Fit width
          </ToolbarButton>

          <ToolbarButton
            active={fitMode === "page"}
            onClick={() => onSetFitMode("page")}
          >
            Fit page
          </ToolbarButton>

          <ToolbarButton onClick={onToggleImmersive}>
            {immersiveMode ? "Exit focus" : "Focus"}
          </ToolbarButton>

          <ToolbarButton
            onClick={() => onToggleSaved((prev) => !prev)}
            disabled={saveBusy}
            active={saved}
          >
            {saved ? "Saved" : "Save"}
          </ToolbarButton>
        </div>
      </div>
    </div>
  );
};

export default PdfToolbar;
