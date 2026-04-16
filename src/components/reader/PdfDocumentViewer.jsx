import { useEffect, useMemo, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import PdfToolbar from "./PdfToolbar";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

const getPdfStateKey = (documentId) => `pdf-viewer-state-${documentId}`;

const getStoredPdfViewerState = (documentId) => {
  if (!documentId) {
    return {
      pageNumber: 1,
      scale: 1.15,
      fitMode: "width",
    };
  }

  try {
    const raw = localStorage.getItem(getPdfStateKey(documentId));
    if (!raw) {
      return {
        pageNumber: 1,
        scale: 1.15,
        fitMode: "width",
      };
    }

    const parsed = JSON.parse(raw);

    return {
      pageNumber: parsed?.pageNumber || 1,
      scale: parsed?.scale || 1.15,
      fitMode: parsed?.fitMode || "width",
    };
  } catch {
    return {
      pageNumber: 1,
      scale: 1.15,
      fitMode: "width",
    };
  }
};

const clampPage = (page, numPages) => {
  if (!numPages) return 1;
  if (page < 1) return 1;
  if (page > numPages) return numPages;
  return page;
};

const PdfDocumentViewer = ({
  documentId,
  fileUrl,
  fileName,
  immersiveMode = false,
  onToggleImmersive,
  saved,
  onToggleSaved,
  saveBusy = false,
}) => {
  const containerRef = useRef(null);
  const initialViewerState = useMemo(
    () => getStoredPdfViewerState(documentId),
    [documentId]
  );

  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(() => initialViewerState.pageNumber);
  const [scale, setScale] = useState(() => initialViewerState.scale);
  const [fitMode, setFitMode] = useState(() => initialViewerState.fitMode);
  const [containerWidth, setContainerWidth] = useState(900);
  const [loadError, setLoadError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!documentId) return;

    localStorage.setItem(
      getPdfStateKey(documentId),
      JSON.stringify({
        pageNumber,
        scale,
        fitMode,
      })
    );
  }, [documentId, pageNumber, scale, fitMode]);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const updateWidth = () => {
      const nextWidth = Math.max(320, Math.floor(element.clientWidth));
      setContainerWidth(nextWidth);
    };

    updateWidth();

    const observer = new ResizeObserver(() => {
      updateWidth();
    });

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, []);

  const pageWidth = useMemo(() => {
    const gutter = immersiveMode ? 40 : 32;
    const usableWidth = Math.max(320, containerWidth - gutter);

    if (fitMode === "page") {
      return Math.min(usableWidth, 920);
    }

    return usableWidth;
  }, [containerWidth, fitMode, immersiveMode]);

  const handleLoadSuccess = ({ numPages: loadedPages }) => {
    setNumPages(loadedPages);
    setPageNumber((prev) => clampPage(prev, loadedPages));
    setIsLoading(false);
    setLoadError("");
  };

  const handleLoadError = (error) => {
    console.error("PDF load failed:", error);
    setLoadError("PDF load nahi ho pa rahi.");
    setIsLoading(false);
  };

  const handleJumpToPage = (nextPage) => {
    const parsed = Number(nextPage);
    if (!Number.isFinite(parsed)) return;
    setPageNumber(clampPage(parsed, numPages));
  };

  const handleZoomOut = () => {
    setFitMode("custom");
    setScale((prev) => Math.max(0.6, Number((prev - 0.1).toFixed(2))));
  };

  const handleZoomIn = () => {
    setFitMode("custom");
    setScale((prev) => Math.min(2.5, Number((prev + 0.1).toFixed(2))));
  };

  return (
    <div className="space-y-5">
      <PdfToolbar
        pageNumber={pageNumber}
        numPages={numPages}
        onPrevPage={() => setPageNumber((prev) => Math.max(1, prev - 1))}
        onNextPage={() =>
          setPageNumber((prev) => Math.min(numPages || prev, prev + 1))
        }
        onJumpToPage={handleJumpToPage}
        scale={scale}
        onZoomOut={handleZoomOut}
        onZoomIn={handleZoomIn}
        fitMode={fitMode}
        onSetFitMode={setFitMode}
        immersiveMode={immersiveMode}
        onToggleImmersive={onToggleImmersive}
        saved={saved}
        onToggleSaved={onToggleSaved}
        saveBusy={saveBusy}
      />

      <div
        ref={containerRef}
        className="overflow-hidden rounded-[32px] border border-slate-200/70 bg-slate-100/90 p-3 shadow-[0_12px_30px_rgba(15,23,42,0.08)] dark:border-white/10 dark:bg-slate-900/80 dark:shadow-[0_16px_40px_rgba(0,0,0,0.45)]"
      >
        <Document
          file={fileUrl}
          onLoadSuccess={handleLoadSuccess}
          onLoadError={handleLoadError}
          loading={
            <div className="flex min-h-[70vh] items-center justify-center rounded-[24px] bg-white/90 dark:bg-slate-950/80">
              <div className="text-center">
                <div className="mx-auto h-12 w-12 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600 dark:border-white/10 dark:border-t-indigo-400" />
                <p className="mt-4 text-sm font-medium text-slate-700 dark:text-slate-200">
                  PDF loading...
                </p>
              </div>
            </div>
          }
          error={
            <div className="flex min-h-[70vh] items-center justify-center rounded-[24px] bg-white/90 dark:bg-slate-950/80">
              <div className="max-w-md text-center">
                <p className="text-lg font-semibold text-slate-900 dark:text-white">
                  PDF unavailable
                </p>
                <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">
                  {loadError || "Document render nahi ho pa rahi."}
                </p>
              </div>
            </div>
          }
        >
          <div className="flex min-h-[70vh] items-center justify-center rounded-[24px] bg-slate-200/70 py-6 dark:bg-slate-950/70">
            <Page
              pageNumber={pageNumber}
              width={fitMode === "custom" ? undefined : pageWidth}
              scale={fitMode === "custom" ? scale : undefined}
              renderAnnotationLayer
              renderTextLayer
              className="overflow-hidden rounded-[18px] shadow-[0_20px_40px_rgba(15,23,42,0.15)]"
              loading={
                <div className="flex h-[70vh] w-[80vw] max-w-[920px] items-center justify-center rounded-[18px] bg-white">
                  <p className="text-sm text-slate-600">Rendering page...</p>
                </div>
              }
            />
          </div>
        </Document>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <span>{fileName || "PDF document"}</span>
        <span>
          {isLoading ? "Preparing document..." : `Page ${pageNumber} of ${numPages || 1}`}
        </span>
      </div>
    </div>
  );
};

export default PdfDocumentViewer;
