const CONTENT_THEMES = {
  Stories: [
    {
      bg1: "#0f172a",
      bg2: "#312e81",
      bg3: "#7c3aed",
      text: "#ffffff",
      soft: "rgba(255,255,255,0.74)",
      chipBg: "rgba(255,255,255,0.12)",
      chipBorder: "rgba(255,255,255,0.18)",
    },
    {
      bg1: "#111827",
      bg2: "#1d4ed8",
      bg3: "#0ea5e9",
      text: "#ffffff",
      soft: "rgba(255,255,255,0.76)",
      chipBg: "rgba(255,255,255,0.12)",
      chipBorder: "rgba(255,255,255,0.18)",
    },
  ],
  Shayari: [
    {
      bg1: "#1f1028",
      bg2: "#6d28d9",
      bg3: "#ec4899",
      text: "#ffffff",
      soft: "rgba(255,255,255,0.76)",
      chipBg: "rgba(255,255,255,0.12)",
      chipBorder: "rgba(255,255,255,0.18)",
    },
    {
      bg1: "#2a0b14",
      bg2: "#be185d",
      bg3: "#7c3aed",
      text: "#ffffff",
      soft: "rgba(255,255,255,0.76)",
      chipBg: "rgba(255,255,255,0.12)",
      chipBorder: "rgba(255,255,255,0.18)",
    },
  ],
  Books: [
    {
      bg1: "#111827",
      bg2: "#7c2d12",
      bg3: "#d97706",
      text: "#ffffff",
      soft: "rgba(255,255,255,0.76)",
      chipBg: "rgba(255,255,255,0.12)",
      chipBorder: "rgba(255,255,255,0.18)",
    },
    {
      bg1: "#172554",
      bg2: "#4338ca",
      bg3: "#8b5cf6",
      text: "#ffffff",
      soft: "rgba(255,255,255,0.76)",
      chipBg: "rgba(255,255,255,0.12)",
      chipBorder: "rgba(255,255,255,0.18)",
    },
  ],
  Notes: [
    {
      bg1: "#0f172a",
      bg2: "#0f766e",
      bg3: "#14b8a6",
      text: "#ffffff",
      soft: "rgba(255,255,255,0.76)",
      chipBg: "rgba(255,255,255,0.12)",
      chipBorder: "rgba(255,255,255,0.18)",
    },
    {
      bg1: "#082f49",
      bg2: "#0369a1",
      bg3: "#38bdf8",
      text: "#ffffff",
      soft: "rgba(255,255,255,0.76)",
      chipBg: "rgba(255,255,255,0.12)",
      chipBorder: "rgba(255,255,255,0.18)",
    },
  ],
  Thoughts: [
    {
      bg1: "#111827",
      bg2: "#334155",
      bg3: "#6366f1",
      text: "#ffffff",
      soft: "rgba(255,255,255,0.76)",
      chipBg: "rgba(255,255,255,0.12)",
      chipBorder: "rgba(255,255,255,0.18)",
    },
    {
      bg1: "#1e293b",
      bg2: "#475569",
      bg3: "#8b5cf6",
      text: "#ffffff",
      soft: "rgba(255,255,255,0.76)",
      chipBg: "rgba(255,255,255,0.12)",
      chipBorder: "rgba(255,255,255,0.18)",
    },
  ],
  Upload: [
    {
      bg1: "#111827",
      bg2: "#374151",
      bg3: "#6366f1",
      text: "#ffffff",
      soft: "rgba(255,255,255,0.76)",
      chipBg: "rgba(255,255,255,0.12)",
      chipBorder: "rgba(255,255,255,0.18)",
    },
    {
      bg1: "#172554",
      bg2: "#3730a3",
      bg3: "#7c3aed",
      text: "#ffffff",
      soft: "rgba(255,255,255,0.76)",
      chipBg: "rgba(255,255,255,0.12)",
      chipBorder: "rgba(255,255,255,0.18)",
    },
  ],
};

const escapeXml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const hashString = (value = "") => {
  let hash = 0;
  const text = String(value);

  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }

  return hash;
};

const pickTheme = (contentType, seed) => {
  const group =
    CONTENT_THEMES[contentType] ||
    CONTENT_THEMES.Upload ||
    Object.values(CONTENT_THEMES)[0];

  return group[seed % group.length];
};

const truncate = (value = "", max = 44) => {
  const clean = String(value).replace(/\s+/g, " ").trim();
  if (!clean) return "";
  return clean.length > max ? `${clean.slice(0, max).trim()}â€¦` : clean;
};

const buildSubtitle = ({
  subtitle = "",
  language = "",
  authorName = "",
  username = "",
  series = "",
  chapter = "",
}) => {
  const preferred =
    truncate(subtitle, 72) ||
    [series, chapter].filter(Boolean).join(" â€¢ ") ||
    [language, authorName || username].filter(Boolean).join(" â€¢ ") ||
    "Premium reading edition";

  return preferred;
};

const normalizeKindLabel = ({ mode, contentType, uploadType }) => {
  if (mode === "write") {
    return contentType || "Content";
  }

  return uploadType || "Upload";
};

const buildPattern = (seed, theme) => {
  const x1 = 120 + (seed % 180);
  const y1 = 120 + (seed % 90);
  const x2 = 820 + (seed % 140);
  const y2 = 1160 - (seed % 140);
  const r1 = 180 + (seed % 60);
  const r2 = 240 + (seed % 80);

  return `
    <circle cx="${x1}" cy="${y1}" r="${r1}" fill="${theme.text}" fill-opacity="0.06"/>
    <circle cx="${x2}" cy="${y2}" r="${r2}" fill="${theme.text}" fill-opacity="0.05"/>
    <rect x="78" y="78" width="844" height="1204" rx="48" fill="${theme.text}" fill-opacity="0.04" stroke="${theme.text}" stroke-opacity="0.08"/>
    <rect x="122" y="122" width="756" height="1116" rx="38" fill="url(#glass-panel)" stroke="${theme.text}" stroke-opacity="0.08"/>
    <path d="M172 1086C320 980 430 1030 560 930C652 860 752 812 836 748" stroke="${theme.text}" stroke-opacity="0.10" stroke-width="18" stroke-linecap="round"/>
  `;
};

export const createSignatureCoverSvg = ({
  mode = "write",
  contentType = "Stories",
  uploadType = "Upload",
  title = "",
  subtitle = "",
  language = "English",
  authorName = "",
  username = "",
  series = "",
  chapter = "",
  seed = "",
}) => {
  const kindLabel = normalizeKindLabel({ mode, contentType, uploadType });
  const stableSeed = hashString(
    `${seed}|${title}|${kindLabel}|${language}|${username}|${series}|${chapter}`
  );
  const themeKey =
    mode === "write" ? contentType || "Stories" : "Upload";
  const theme = pickTheme(themeKey, stableSeed);

  const safeTitle = escapeXml(
    truncate(title || `Untitled ${kindLabel}`, 42)
  );
  const safeSubtitle = escapeXml(
    buildSubtitle({
      subtitle,
      language,
      authorName,
      username: username ? `@${username}` : "",
      series,
      chapter,
    })
  );
  const safeKind = escapeXml(kindLabel);
  const safeLanguage = escapeXml(language || "English");
  const safeAuthor = escapeXml(authorName || (username ? `@${username}` : "Digital Library Creator"));
  const safeSeries = escapeXml(truncate([series, chapter].filter(Boolean).join(" â€¢ "), 44));
  const editionLabel = mode === "write" ? "Original Edition" : "Digital Document";

  return `
  <svg width="1000" height="1400" viewBox="0 0 1000 1400" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bg-main" x1="40" y1="30" x2="930" y2="1320" gradientUnits="userSpaceOnUse">
        <stop stop-color="${theme.bg1}"/>
        <stop offset="0.54" stop-color="${theme.bg2}"/>
        <stop offset="1" stop-color="${theme.bg3}"/>
      </linearGradient>

      <linearGradient id="glass-panel" x1="170" y1="150" x2="830" y2="1220" gradientUnits="userSpaceOnUse">
        <stop stop-color="rgba(255,255,255,0.10)"/>
        <stop offset="1" stop-color="rgba(255,255,255,0.04)"/>
      </linearGradient>
    </defs>

    <rect width="1000" height="1400" rx="56" fill="url(#bg-main)"/>
    ${buildPattern(stableSeed, theme)}

    <rect x="150" y="174" width="214" height="54" rx="27" fill="${theme.chipBg}" stroke="${theme.chipBorder}"/>
    <text x="257" y="208" text-anchor="middle" fill="${theme.text}" font-family="Inter, Arial, sans-serif" font-size="20" font-weight="700">${safeKind}</text>

    <rect x="382" y="174" width="156" height="54" rx="27" fill="${theme.chipBg}" stroke="${theme.chipBorder}"/>
    <text x="460" y="208" text-anchor="middle" fill="${theme.text}" font-family="Inter, Arial, sans-serif" font-size="20" font-weight="600">${safeLanguage}</text>

    <rect x="556" y="174" width="220" height="54" rx="27" fill="${theme.chipBg}" stroke="${theme.chipBorder}"/>
    <text x="666" y="208" text-anchor="middle" fill="${theme.text}" font-family="Inter, Arial, sans-serif" font-size="20" font-weight="600">${escapeXml(editionLabel)}</text>

    <text x="148" y="356" fill="${theme.text}" font-family="Inter, Arial, sans-serif" font-size="82" font-weight="800">${safeTitle}</text>

    <text x="150" y="440" fill="${theme.soft}" font-family="Inter, Arial, sans-serif" font-size="28" font-weight="500">
      ${safeSubtitle}
    </text>

    ${
      safeSeries
        ? `<text x="150" y="514" fill="${theme.text}" fill-opacity="0.92" font-family="Inter, Arial, sans-serif" font-size="24" font-weight="600">${safeSeries}</text>`
        : ""
    }

    <rect x="150" y="1118" width="700" height="1.5" fill="rgba(255,255,255,0.16)"/>
    <text x="150" y="1180" fill="${theme.text}" font-family="Inter, Arial, sans-serif" font-size="26" font-weight="700">${safeAuthor}</text>
    <text x="150" y="1228" fill="${theme.soft}" font-family="Inter, Arial, sans-serif" font-size="21" font-weight="500">Generated signature cover • Digital Library</text>

    <rect x="150" y="934" width="182" height="182" rx="34" fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.14)"/>
    <text x="241" y="1024" text-anchor="middle" fill="${theme.text}" font-family="Inter, Arial, sans-serif" font-size="72" font-weight="800">
      ${escapeXml((safeKind || "C").slice(0, 1))}
    </text>
  </svg>
  `.trim();
};

const svgToFile = (svgString, filename) => {
  const blob = new Blob([svgString], {
    type: "image/svg+xml;charset=utf-8",
  });

  return new File([blob], filename, {
    type: "image/svg+xml",
  });
};

export const generateSignatureCoverImageInfo = ({
  mode = "write",
  contentType = "Stories",
  uploadType = "Upload",
  title = "",
  subtitle = "",
  language = "English",
  authorName = "",
  username = "",
  series = "",
  chapter = "",
  seed = "",
}) => {
  const svg = createSignatureCoverSvg({
    mode,
    contentType,
    uploadType,
    title,
    subtitle,
    language,
    authorName,
    username,
    series,
    chapter,
    seed,
  });

  const safeBaseName = String(title || contentType || uploadType || "digital-library-cover")
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);

  const file = svgToFile(svg, `${safeBaseName || "digital-library-cover"}.svg`);

  return {
    name: file.name,
    type: file.type,
    file,
    previewUrl: URL.createObjectURL(file),
    persistedPath: "",
    source: "auto-signature-cover",
    isValid: true,
  };
};
