import { useEffect } from "react";

const BRAND_NAME = "Digital Library";

export const buildPageTitle = (title = "") => {
  const clean = String(title || "").trim();
  return clean
    ? `${clean} — ${BRAND_NAME}`
    : `${BRAND_NAME} — Premium Digital Library`;
};

const usePageTitle = (title) => {
  useEffect(() => {
    document.title = buildPageTitle(title);
  }, [title]);
};

export default usePageTitle;
