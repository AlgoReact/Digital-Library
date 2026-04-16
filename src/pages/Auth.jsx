import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import usePageTitle from "../hooks/usePageTitle";

const SHOWCASE_SLIDES = [
  {
    key: "stories",
    label: "Stories",
    title: "Cinematic storytelling for modern readers.",
    description:
      "Long-form reading with signature covers, premium composition, and immersive editorial presentation.",
    accent: "from-indigo-700 via-violet-700 to-fuchsia-600",
    badge: "Narrative Edition",
    previewTitle: "The Silent Monsoon",
    previewMeta: "Story â€¢ English â€¢ Signature Edition",
    previewTone: "bg-white/10",
    panelGlow: "from-indigo-500/28 via-violet-500/22 to-fuchsia-500/24",
    cardType: "story",
  },
  {
    key: "books",
    label: "Books",
    title: "Elegant book presentation with collector-style depth.",
    description:
      "Hardcover-inspired covers, premium framing, and a more distinctive reading identity for digital books.",
    accent: "from-slate-800 via-amber-700 to-orange-600",
    badge: "Collector Edition",
    previewTitle: "Letters from Winter",
    previewMeta: "Book â€¢ English â€¢ Premium Hardcover Style",
    previewTone: "bg-white/10",
    panelGlow: "from-amber-500/28 via-orange-500/22 to-yellow-500/24",
    cardType: "book",
  },
  {
    key: "notes",
    label: "Notes",
    title: "Clean academic layouts for notes that still feel premium.",
    description:
      "Structured, useful, and sharp note publishing designed for study material, summaries, and document-first content.",
    accent: "from-cyan-700 via-sky-700 to-indigo-700",
    badge: "Study Edition",
    previewTitle: "Operating Systems â€” Unit Notes",
    previewMeta: "Notes â€¢ Study Edition â€¢ Clean Layout",
    previewTone: "bg-white/10",
    panelGlow: "from-cyan-500/28 via-sky-500/22 to-indigo-500/24",
    cardType: "notes",
  },
  {
    key: "shayari",
    label: "Shayari",
    title: "Poetic reading spaces with softness, mood, and presence.",
    description:
      "Beautiful visual rhythm for emotional writing, expressive language, and premium poetic presentation.",
    accent: "from-pink-700 via-fuchsia-700 to-violet-700",
    badge: "Poetic Edition",
    previewTitle: "Raat ke Baad Bhi",
    previewMeta: "Shayari â€¢ Hindi â€¢ Premium Mood Cover",
    previewTone: "bg-white/10",
    panelGlow: "from-pink-500/28 via-fuchsia-500/22 to-violet-500/24",
    cardType: "shayari",
  },
  {
    key: "thoughts",
    label: "Thoughts",
    title: "Minimal reflective publishing with a calm premium tone.",
    description:
      "Thoughts, reflections, and idea fragments presented with clarity, restraint, and visual maturity.",
    accent: "from-slate-700 via-indigo-800 to-violet-800",
    badge: "Reflection Edition",
    previewTitle: "The Weight of Quiet",
    previewMeta: "Thoughts â€¢ English â€¢ Reflection Edition",
    previewTone: "bg-white/10",
    panelGlow: "from-slate-500/24 via-indigo-500/18 to-violet-500/20",
    cardType: "thoughts",
  },
];

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5">
    <path
      d="M21.8 12.23c0-.72-.06-1.25-.19-1.8H12v3.47h5.64c-.11.86-.68 2.16-1.94 3.03l-.02.12 2.8 2.17.19.02c1.78-1.64 2.81-4.06 2.81-7.01Z"
      fill="#4285F4"
    />
    <path
      d="M12 22c2.76 0 5.07-.91 6.76-2.47l-3.22-2.5c-.86.6-2.02 1.02-3.54 1.02-2.7 0-4.99-1.78-5.8-4.24l-.11.01-2.92 2.25-.04.11A10 10 0 0 0 12 22Z"
      fill="#34A853"
    />
    <path
      d="M6.2 13.81A6.03 6.03 0 0 1 5.86 12c0-.63.11-1.24.32-1.81l-.01-.12L3.21 7.78l-.1.05A10.01 10.01 0 0 0 2 12c0 1.62.39 3.16 1.11 4.17l3.09-2.36Z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.95c1.91 0 3.2.83 3.94 1.53l2.88-2.81C17.06 3.04 14.76 2 12 2a10 10 0 0 0-8.89 5.83l3.2 2.48c.82-2.46 3.11-4.36 5.69-4.36Z"
      fill="#EA4335"
    />
  </svg>
);

const Input = ({ className = "", ...props }) => (
  <input
    {...props}
    className={`w-full rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-indigo-500 dark:focus:ring-indigo-500/10 ${className}`}
  />
);

const Field = ({ label, children }) => (
  <div>
    <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
      {label}
    </label>
    {children}
  </div>
);

const SegmentedButton = ({ active, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className={`rounded-full px-4 py-2 text-sm font-medium transition ${
      active
        ? "bg-slate-900 text-white shadow-[0_10px_24px_rgba(15,23,42,0.14)] dark:bg-white dark:text-slate-900"
        : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
    }`}
  >
    {children}
  </button>
);

const MethodButton = ({ active, title, description, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`rounded-[22px] border p-4 text-left transition ${
      active
        ? "border-indigo-500/40 bg-indigo-50 shadow-[0_12px_30px_rgba(99,102,241,0.10)] dark:border-indigo-500/30 dark:bg-indigo-500/10"
        : "border-slate-200/70 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/[0.05]"
    }`}
  >
    <p className="text-sm font-semibold text-slate-900 dark:text-white">
      {title}
    </p>
    <p className="mt-1 text-xs leading-6 text-slate-500 dark:text-slate-400">
      {description}
    </p>
  </button>
);

const MessageBox = ({ tone = "success", children }) => {
  const toneClasses =
    tone === "error"
      ? "border-red-200 bg-red-50 text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
      : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300";

  return (
    <div className={`rounded-2xl border px-4 py-3 text-sm ${toneClasses}`}>
      {children}
    </div>
  );
};

const OtpInput = ({ value = "", onChange, length = 6 }) => {
  const inputRefs = useRef([]);

  const digits = Array.from({ length }, (_, index) => value[index] || "");

  const focusInput = (index) => {
    const nextInput = inputRefs.current[index];
    if (nextInput) {
      nextInput.focus();
      nextInput.select();
    }
  };

  const handleChange = (index, rawValue) => {
    const cleanValue = String(rawValue || "").replace(/\D+/g, "");

    if (!cleanValue) {
      const nextDigits = [...digits];
      nextDigits[index] = "";
      onChange(nextDigits.join(""));
      return;
    }

    const nextDigits = [...digits];
    const incoming = cleanValue.slice(0, length - index).split("");

    incoming.forEach((char, offset) => {
      const targetIndex = index + offset;
      if (targetIndex < length) {
        nextDigits[targetIndex] = char;
      }
    });

    onChange(nextDigits.join(""));

    const nextFocusIndex = Math.min(index + incoming.length, length - 1);
    focusInput(nextFocusIndex);
  };

  const handleKeyDown = (index, event) => {
    if (event.key === "Backspace") {
      if (digits[index]) {
        const nextDigits = [...digits];
        nextDigits[index] = "";
        onChange(nextDigits.join(""));
        return;
      }

      const previousIndex = Math.max(index - 1, 0);
      focusInput(previousIndex);

      const nextDigits = [...digits];
      nextDigits[previousIndex] = "";
      onChange(nextDigits.join(""));
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusInput(Math.max(index - 1, 0));
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      focusInput(Math.min(index + 1, length - 1));
    }
  };

  const handlePaste = (event) => {
    event.preventDefault();
    const pasted = event.clipboardData
      .getData("text")
      .replace(/\D+/g, "")
      .slice(0, length);

    if (!pasted) return;

    onChange(pasted);

    const targetIndex = Math.min(pasted.length - 1, length - 1);
    focusInput(targetIndex);
  };

  return (
    <div className="flex items-center justify-between gap-2 sm:gap-3">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(node) => {
            inputRefs.current[index] = node;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          maxLength={1}
          value={digit}
          onChange={(e) => handleChange(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          className="h-14 w-12 rounded-2xl border border-slate-200/80 bg-white text-center text-lg font-semibold text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:focus:border-indigo-500 dark:focus:ring-indigo-500/10 sm:h-16 sm:w-14 sm:text-xl"
        />
      ))}
    </div>
  );
};

const StoryTemplate = ({ slide }) => (
  <div className="relative overflow-hidden rounded-[34px] border border-white/14 bg-black/14 shadow-[0_28px_70px_rgba(15,23,42,0.30)] backdrop-blur-2xl">
    <div className="min-h-[520px] p-8 xl:min-h-[580px] xl:p-10">
      <div className="inline-flex rounded-full bg-white/12 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-xl">
        {slide.badge}
      </div>

      <h3 className="mt-10 max-w-[290px] text-4xl font-bold leading-[1.02] text-white xl:text-[3.1rem]">
        {slide.previewTitle}
      </h3>

      <p className="mt-5 max-w-[320px] text-sm leading-7 text-white/74">
        {slide.previewMeta}
      </p>

      <div className="mt-16 rounded-[26px] border border-white/12 bg-white/10 p-5 backdrop-blur-xl">
        <div className="h-2 rounded-full bg-white/18" />
        <div className="mt-3 h-2 w-4/5 rounded-full bg-white/14" />
        <div className="mt-6 h-40 rounded-[20px] bg-white/8" />
      </div>
    </div>
  </div>
);

const BookTemplate = ({ slide }) => (
  <div className="relative">
    <div className="absolute -inset-8 rounded-[44px] bg-black/22 blur-3xl" />
    <div className="relative mx-auto flex max-w-[420px] justify-center">
      <div className="w-[280px] rounded-[26px] border border-white/16 bg-white/[0.08] p-4 shadow-[0_30px_80px_rgba(0,0,0,0.34)] backdrop-blur-2xl">
        <div className="rounded-[22px] bg-gradient-to-br from-[#1e1b4b] via-[#7c2d12] to-[#ea580c] p-8">
          <div className="inline-flex rounded-full bg-white/14 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white">
            {slide.badge}
          </div>
          <h3 className="mt-12 text-4xl font-bold leading-[1.02] text-white">
            {slide.previewTitle}
          </h3>
          <p className="mt-6 text-sm leading-7 text-white/74">
            {slide.previewMeta}
          </p>
          <div className="mt-20 h-[1px] w-full bg-white/16" />
          <p className="mt-5 text-sm font-semibold text-white">
            Digital Library Books
          </p>
        </div>
      </div>
    </div>
  </div>
);

const NotesTemplate = ({ slide }) => (
  <div className="relative overflow-hidden rounded-[34px] border border-white/14 bg-white/[0.10] shadow-[0_28px_70px_rgba(15,23,42,0.30)] backdrop-blur-2xl">
    <div className="min-h-[520px] bg-white/95 p-8 text-slate-900 xl:min-h-[580px] xl:p-10">
      <div className="flex items-center justify-between">
        <div className="rounded-full bg-slate-900 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white">
          {slide.badge}
        </div>
        <div className="rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-500">
          Notes
        </div>
      </div>

      <h3 className="mt-10 max-w-[300px] text-4xl font-bold leading-[1.04] text-slate-900 xl:text-[3rem]">
        {slide.previewTitle}
      </h3>

      <p className="mt-5 max-w-[330px] text-sm leading-7 text-slate-600">
        {slide.previewMeta}
      </p>

      <div className="mt-12 space-y-4">
        <div className="h-2 rounded-full bg-slate-200" />
        <div className="h-2 w-5/6 rounded-full bg-slate-200" />
        <div className="h-2 w-2/3 rounded-full bg-slate-200" />
        <div className="pt-3" />
        <div className="h-20 rounded-[18px] border border-slate-200 bg-slate-50" />
        <div className="h-24 rounded-[18px] border border-slate-200 bg-slate-50" />
        <div className="h-20 rounded-[18px] border border-slate-200 bg-slate-50" />
      </div>
    </div>
  </div>
);

const ShayariTemplate = ({ slide }) => (
  <div className="relative overflow-hidden rounded-[34px] border border-white/14 bg-black/14 shadow-[0_28px_70px_rgba(15,23,42,0.30)] backdrop-blur-2xl">
    <div className="min-h-[520px] p-8 xl:min-h-[580px] xl:p-10">
      <div className="inline-flex rounded-full bg-white/12 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-xl">
        {slide.badge}
      </div>

      <div className="mt-14 flex h-[320px] items-center justify-center rounded-[28px] border border-white/12 bg-white/8 px-8 text-center backdrop-blur-xl">
        <div>
          <h3 className="text-4xl font-bold leading-[1.15] text-white xl:text-[3rem]">
            {slide.previewTitle}
          </h3>
          <p className="mt-6 text-base leading-8 text-white/76">
            {slide.previewMeta}
          </p>
        </div>
      </div>

      <div className="mt-10 flex justify-center">
        <div className="rounded-full bg-white/10 px-4 py-2 text-xs font-medium text-white/80 backdrop-blur-xl">
          Digital Library Shayari Edition
        </div>
      </div>
    </div>
  </div>
);

const ThoughtsTemplate = ({ slide }) => (
  <div className="relative overflow-hidden rounded-[34px] border border-white/14 bg-black/14 shadow-[0_28px_70px_rgba(15,23,42,0.30)] backdrop-blur-2xl">
    <div className="min-h-[520px] p-8 xl:min-h-[580px] xl:p-10">
      <div className="inline-flex rounded-full bg-white/12 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-xl">
        {slide.badge}
      </div>

      <div className="mt-16">
        <div className="h-[1px] w-24 bg-white/18" />
        <h3 className="mt-8 max-w-[320px] text-4xl font-bold leading-[1.08] text-white xl:text-[3rem]">
          {slide.previewTitle}
        </h3>
        <p className="mt-6 max-w-[330px] text-sm leading-8 text-white/76">
          {slide.previewMeta}
        </p>
      </div>

      <div className="mt-20 grid grid-cols-2 gap-4">
        <div className="rounded-[22px] border border-white/12 bg-white/8 p-5">
          <div className="h-2 rounded-full bg-white/18" />
          <div className="mt-3 h-2 w-4/5 rounded-full bg-white/14" />
          <div className="mt-6 h-16 rounded-[16px] bg-white/8" />
        </div>
        <div className="rounded-[22px] border border-white/12 bg-white/8 p-5">
          <div className="h-2 rounded-full bg-white/18" />
          <div className="mt-3 h-2 w-3/4 rounded-full bg-white/14" />
          <div className="mt-6 h-16 rounded-[16px] bg-white/8" />
        </div>
      </div>
    </div>
  </div>
);

const TemplatePreview = ({ slide }) => {
  if (slide.cardType === "book") return <BookTemplate slide={slide} />;
  if (slide.cardType === "notes") return <NotesTemplate slide={slide} />;
  if (slide.cardType === "shayari") return <ShayariTemplate slide={slide} />;
  if (slide.cardType === "thoughts") return <ThoughtsTemplate slide={slide} />;
  return <StoryTemplate slide={slide} />;
};

const ShowcasePanel = ({ slideIndex, setSlideIndex }) => {
  const slide = SHOWCASE_SLIDES[slideIndex];

  return (
    <section className="relative min-h-[760px] overflow-hidden rounded-[38px] border border-slate-200/70 bg-white/90 p-6 shadow-[0_18px_48px_rgba(15,23,42,0.06)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_18px_60px_rgba(0,0,0,0.40)] lg:p-8 xl:min-h-[840px]">
      <div className="absolute inset-0 bg-gradient-to-br from-slate-100 via-white to-slate-200 dark:from-slate-950 dark:via-[#08111c] dark:to-[#060d16]" />

      <div
        className={`absolute inset-0 bg-gradient-to-br ${slide.accent} opacity-[0.16] transition-all duration-[1800ms] dark:opacity-[0.24]`}
      />
      <div
        className={`absolute inset-0 bg-gradient-to-br ${slide.panelGlow} blur-3xl opacity-100 transition-all duration-[1800ms]`}
      />

      <div className="relative z-10 flex h-full flex-col">
        <div className="flex items-center justify-between">
          <span className="rounded-full border border-slate-200/70 bg-white/75 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-700 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200">
            Digital Library Showcase
          </span>

          <div className="flex gap-2">
            {SHOWCASE_SLIDES.map((item, index) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setSlideIndex(index)}
                className={`h-2.5 rounded-full transition-all duration-700 ${
                  slideIndex === index
                    ? "w-8 bg-slate-900 dark:bg-white"
                    : "w-2.5 bg-slate-300 dark:bg-white/20"
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>

        <div className="mt-6 grid flex-1 items-center gap-8 xl:grid-cols-[minmax(0,0.92fr)_minmax(360px,0.86fr)]">
          <div className="max-w-[560px] transition-all duration-[1400ms] ease-out">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-white/12 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-xl">
                {slide.label}
              </span>
              <span className="rounded-full bg-white/12 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-xl">
                Signature Cover
              </span>
            </div>

            <h2 className="mt-7 text-4xl font-bold leading-[1.05] tracking-tight text-white xl:text-[3.45rem]">
              {slide.title}
            </h2>

            <p className="mt-5 max-w-[500px] text-base leading-8 text-white/82">
              {slide.description}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <span className="rounded-full bg-white/12 px-4 py-2 text-sm font-medium text-white backdrop-blur-xl">
                Premium presentation
              </span>
              <span className="rounded-full bg-white/12 px-4 py-2 text-sm font-medium text-white backdrop-blur-xl">
                Smooth showcase
              </span>
            </div>
          </div>

          <div className="transition-all duration-[1600ms] ease-out">
            <TemplatePreview slide={slide} />
          </div>
        </div>

        <div className="mt-6 flex justify-center">
          <div className="rounded-full border border-white/14 bg-white/10 px-4 py-2 text-xs font-medium text-white/78 backdrop-blur-xl">
            Stories â€¢ Books â€¢ Notes â€¢ Shayari â€¢ Thoughts
          </div>
        </div>
      </div>
    </section>
  );
};

const Auth = ({ defaultMode = "login" }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    loading,
    isAuthenticated,
    signInWithGoogle,
    beginEmailPasswordSignup,
    verifySignupOtp,
    resendSignupOtp,
    sendLoginEmailOtp,
    verifyLoginEmailOtp,
    loginWithPassword,
  } = useAuth();

  const [authMode, setAuthMode] = useState(defaultMode);
  const [loginMethod, setLoginMethod] = useState("password");
  const [step, setStep] = useState("entry");
  const [slideIndex, setSlideIndex] = useState(0);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  usePageTitle(authMode === "signup" ? "Create account" : "Login");

  const redirectPath = useMemo(() => {
    const from = location.state?.from;
    if (typeof from === "string") return from;
    if (from?.pathname) return from.pathname;
    return "/";
  }, [location.state]);

  useEffect(() => {
    setAuthMode(defaultMode);
    setStep("entry");
  }, [defaultMode]);

  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate(redirectPath, { replace: true });
    }
  }, [loading, isAuthenticated, navigate, redirectPath]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % SHOWCASE_SLIDES.length);
    }, 4800);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setStep("entry");
    setOtpCode("");
    setMessage("");
    setErrorMessage("");

    if (authMode === "signup") {
      setLoginMethod("password");
    }
  }, [authMode]);

  const resetFeedback = () => {
    setMessage("");
    setErrorMessage("");
  };

  const handleGoogle = async () => {
    resetFeedback();
    setBusy(true);

    try {
      await signInWithGoogle();
    } catch (error) {
      console.error("Google auth failed:", error);
      setErrorMessage(error.message || "Google login failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleSignupSubmit = async (event) => {
    event.preventDefault();
    resetFeedback();

    if (!firstName.trim() || !username.trim() || !email.trim() || !password.trim()) {
      setErrorMessage("First name, username, email aur password sab daalo.");
      return;
    }

    if (password.trim().length < 6) {
      setErrorMessage("Password kam se kam 6 characters ka rakho.");
      return;
    }

    setBusy(true);

    try {
      const data = await beginEmailPasswordSignup({
        firstName,
        lastName,
        username,
        email,
        password,
      });

      if (data?.session) {
        navigate(redirectPath, { replace: true });
        return;
      }

      setStep("verify-signup");
      setMessage("Verification code email par send ho gaya.");
    } catch (error) {
      console.error("Signup failed:", error);
      setErrorMessage(error.message || "Account create nahi ho paaya.");
    } finally {
      setBusy(false);
    }
  };

  const handleLoginPasswordSubmit = async (event) => {
    event.preventDefault();
    resetFeedback();

    if (!email.trim() || !password.trim()) {
      setErrorMessage("Email aur password dono daalo.");
      return;
    }

    setBusy(true);

    try {
      await loginWithPassword({
        email,
        password,
      });

      navigate(redirectPath, { replace: true });
    } catch (error) {
      console.error("Password login failed:", error);
      setErrorMessage(error.message || "Login failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleSendLoginCode = async () => {
    resetFeedback();

    if (!email.trim()) {
      setErrorMessage("Email daalo.");
      return;
    }

    setBusy(true);

    try {
      await sendLoginEmailOtp({ email });
      setStep("verify-login");
      setMessage("Login code email par send ho gaya.");
    } catch (error) {
      console.error("Send login code failed:", error);
      setErrorMessage(error.message || "Code send nahi ho paaya.");
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyCode = async () => {
    resetFeedback();

    if (!email.trim() || !otpCode.trim()) {
      setErrorMessage("Email aur 6-digit OTP code dono daalo.");
      return;
    }

    setBusy(true);

    try {
      if (step === "verify-signup") {
        await verifySignupOtp({
          email,
          token: otpCode,
        });
      } else {
        await verifyLoginEmailOtp({
          email,
          token: otpCode,
        });
      }

      navigate(redirectPath, { replace: true });
    } catch (error) {
      console.error("OTP verify failed:", error);
      setErrorMessage(error.message || "OTP verify nahi ho paaya.");
    } finally {
      setBusy(false);
    }
  };

  const handleResendCode = async () => {
    resetFeedback();
    setBusy(true);

    try {
      if (step === "verify-signup") {
        await resendSignupOtp({ email });
      } else {
        await sendLoginEmailOtp({ email });
      }

      setMessage("Naya verification code send ho gaya.");
    } catch (error) {
      console.error("Resend code failed:", error);
      setErrorMessage(error.message || "Code resend nahi ho paaya.");
    } finally {
      setBusy(false);
    }
  };

  const renderSignupEntry = () => (
    <form className="mt-6 space-y-4" onSubmit={handleSignupSubmit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="First name">
          <Input
            type="text"
            placeholder="Sourabh"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />
        </Field>

        <Field label="Last name">
          <Input
            type="text"
            placeholder="Yadav"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
        </Field>
      </div>

      <Field label="Username">
        <Input
          type="text"
          placeholder="@yourname"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
      </Field>

      <Field label="Email address">
        <Input
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </Field>

      <Field label="Password">
        <Input
          type="password"
          placeholder="Create password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </Field>

      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-5 py-3.5 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(99,102,241,0.30)] transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {busy ? "Creating..." : "Create account"}
      </button>

      <p className="text-xs leading-6 text-slate-500 dark:text-slate-400">
        Next step me OTP verify karke account activate hoga.
      </p>
    </form>
  );

  const renderLoginEntry = () => {
    if (loginMethod === "password") {
      return (
        <form className="mt-6 space-y-4" onSubmit={handleLoginPasswordSubmit}>
          <Field label="Email address">
            <Input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>

          <Field label="Password">
            <Input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-5 py-3.5 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(99,102,241,0.30)] transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {busy ? "Logging in..." : "Log in"}
          </button>
        </form>
      );
    }

    return (
      <div className="mt-6 space-y-4">
        <Field label="Email address">
          <Input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>

        <button
          type="button"
          onClick={handleSendLoginCode}
          disabled={busy}
          className="w-full rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-5 py-3.5 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(99,102,241,0.30)] transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {busy ? "Sending..." : "Send login code"}
        </button>

        <p className="text-xs leading-6 text-slate-500 dark:text-slate-400">
          Existing users ke liye email verification code based fast login.
        </p>
      </div>
    );
  };

  const renderVerificationStep = () => (
    <div className="mt-6 space-y-4">
      <div>
        <p className="text-sm font-semibold text-slate-900 dark:text-white">
          {step === "verify-signup" ? "Verify your new account" : "Verify your login"}
        </p>
        <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-400">
          {step === "verify-signup"
            ? `Humne ${email} par verification code bheja hai. Code sahi hoga to account activate ho jayega.`
            : `Humne ${email} par login code bheja hai. Code sahi hoga to tum direct login ho jaoge.`}
        </p>
      </div>

      <Field label="6-digit verification code">
        <OtpInput value={otpCode} onChange={setOtpCode} length={6} />
      </Field>

      <button
        type="button"
        onClick={handleVerifyCode}
        disabled={busy}
        className="w-full rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-5 py-3.5 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(99,102,241,0.30)] transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {busy ? "Verifying..." : "Verify and continue"}
      </button>

      <button
        type="button"
        onClick={handleResendCode}
        disabled={busy}
        className="w-full rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-70 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.07]"
      >
        Resend code
      </button>

      <button
        type="button"
        onClick={() => {
          setStep("entry");
          setOtpCode("");
          setMessage("");
          setErrorMessage("");
        }}
        className="w-full rounded-2xl border border-transparent bg-transparent px-5 py-2.5 text-sm font-medium text-slate-500 transition hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
      >
        Go back
      </button>
    </div>
  );

  return (
    <div className="relative min-h-[calc(100vh-7rem)] px-4 py-6 sm:px-6 lg:px-8">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.10),transparent_24%),radial-gradient(circle_at_bottom,rgba(124,58,237,0.08),transparent_24%)]" />

      <div className="mx-auto grid max-w-7xl gap-6 xl:grid-cols-[minmax(0,1.22fr)_minmax(420px,0.78fr)]">
        <div className="order-2 xl:order-1">
          <ShowcasePanel slideIndex={slideIndex} setSlideIndex={setSlideIndex} />
        </div>

        <section className="order-1 rounded-[34px] border border-slate-200/70 bg-white/92 p-6 shadow-[0_16px_42px_rgba(15,23,42,0.06)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_18px_60px_rgba(0,0,0,0.38)] sm:p-8 xl:order-2">
          <div className="mb-6 flex flex-col items-center">
            <Link to="/" className="inline-flex items-center justify-center">
              <img
                src="/branding/digital-library-logo-light.png"
                alt="Digital Library"
                className="block h-16 w-auto object-contain dark:hidden sm:h-20"
                draggable="false"
              />
              <img
                src="/branding/digital-library-logo-dark.png"
                alt="Digital Library"
                className="hidden h-16 w-auto object-contain dark:block sm:h-20"
                draggable="false"
              />
            </Link>

            <p className="mt-3 text-center text-sm text-slate-500 dark:text-slate-400">
              Read â€¢ Write â€¢ Discover
            </p>
          </div>

          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400">
            Digital Library Access
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {authMode === "signup" ? "Create your account" : "Welcome back"}
          </h1>

          <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">
            Premium onboarding, smooth verification, and a much cleaner reading-first experience.
          </p>

          <div className="mt-6 inline-flex rounded-full border border-slate-200/70 bg-slate-100/80 p-1 dark:border-white/10 dark:bg-white/[0.04]">
            <SegmentedButton
              active={authMode === "login"}
              onClick={() => setAuthMode("login")}
            >
              Log in
            </SegmentedButton>
            <SegmentedButton
              active={authMode === "signup"}
              onClick={() => setAuthMode("signup")}
            >
              Create account
            </SegmentedButton>
          </div>

          <button
            type="button"
            onClick={handleGoogle}
            disabled={busy}
            className="mt-6 inline-flex w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-70 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.07]"
          >
            <GoogleIcon />
            Continue with Google
          </button>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
            <span className="text-xs uppercase tracking-[0.18em] text-slate-400">
              or
            </span>
            <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
          </div>

          {message ? <MessageBox>{message}</MessageBox> : null}
          {errorMessage ? (
            <div className="mt-3">
              <MessageBox tone="error">{errorMessage}</MessageBox>
            </div>
          ) : null}

          {step === "entry" ? (
            <>
              {authMode === "login" ? (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <MethodButton
                      active={loginMethod === "password"}
                      title="Password login"
                      description="Use your existing credentials"
                      onClick={() => setLoginMethod("password")}
                    />
                    <MethodButton
                      active={loginMethod === "code"}
                      title="Email code"
                      description="Fast OTP-style sign in"
                      onClick={() => setLoginMethod("code")}
                    />
                  </div>

                  {renderLoginEntry()}
                </>
              ) : (
                renderSignupEntry()
              )}
            </>
          ) : (
            renderVerificationStep()
          )}

          <div className="mt-7 text-center text-sm text-slate-500 dark:text-slate-400">
            {authMode === "login" ? (
              <>
                New here?{" "}
                <Link
                  to="/signup"
                  className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Create your account
                </Link>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Log in
                </Link>
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Auth;
