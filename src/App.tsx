import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Moon,
  Search,
  Sun,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { CommandPalette } from "./components/CommandPalette";
import { EngineerTerminal } from "./components/EngineerTerminal";
import { LiveModelSandbox } from "./components/LiveModelSandbox";
import { LossLandscapeCanvas } from "./components/LossLandscapeCanvas";
import {
  ACHIEVEMENTS,
  CERTIFICATIONS,
  type CertCategory,
  EDUCATION,
  FEATURED_PROJECTS,
  MORE_PROJECTS,
  PROFILE,
  SKILL_GROUPS,
  TRAINING,
} from "./data/portfolio";

type ViewMode = "recruiter" | "engineer";

const PIPELINE_STEPS: Record<string, string[]> = {
  "Fake Profile Detection System": [
    "Public APIs",
    "10 Ratios",
    "5-Model CV",
    "RF · 0.9947 F1",
    "Streamlit + MV3",
  ],
  "Smart City Public Feedback Analysis": [
    "EN / Hinglish / HI",
    "Negation",
    "P1–P4 SLA",
    "NMF + Dupes",
    "LLM Briefing",
  ],
  "Law Guide India": [
    "Law Taxonomy",
    "10+ Categories",
    "Client Routing",
    "Accessible UI",
    "Vercel Edge",
  ],
};

const PROJECT_SPECS: Record<string, Array<{ label: string; value: string }>> = {
  "Fake Profile Detection System": [
    { label: "CV F1", value: "0.9947" },
    { label: "ROC-AUC", value: "0.9999" },
    { label: "Audit", value: "−29.1% lang leak" },
    { label: "Tests", value: "14/14 pytest" },
  ],
  "Smart City Public Feedback Analysis": [
    { label: "Langs", value: "EN · Hinglish · HI" },
    { label: "SLA", value: "8 depts · P1–P4" },
    { label: "Model", value: "TF-IDF + NMF" },
    { label: "Tests", value: "12/12 pytest" },
  ],
  "Law Guide India": [
    { label: "Scope", value: "10+ law domains" },
    { label: "Mode", value: "Client-side static" },
    { label: "Host", value: "Vercel Edge" },
    { label: "Latency", value: "Zero backend" },
  ],
};

const ENGINEER_NOTES: Record<string, { file: string; diff: string; code: string }> = {
  "Fake Profile Detection System": {
    file: "extension/predictor.js + audit/bias.py",
    diff: "Removed lang_code feature (87.6% genuine=it, 99.9% fake=en); fixed 144 reversed-label rows in legacy Colab split.",
    code: `// Exact 250-tree RF parity (0.000000 diff vs sklearn)
export function scoreProfile(features) {
  let votes = 0;
  for (const tree of MODEL.trees) votes += walkTree(tree, features);
  return votes / MODEL.trees.length;
}`,
  },
  "Smart City Public Feedback Analysis": {
    file: "src/analyze.py + src/preprocess.py",
    diff: "Fixed negation inversion ('cannot play safely' -> -1.00 Negative); removed bare 'street' false-positive in Electricity routing.",
    code: `# Negation-aware sentiment + Hinglish/Hindi urgency routing
if any(k in text for k in ("pipeline leakage", "paani nahi")):
    priority = "P1 · Critical (4h SLA)"
topics = NMF(n_components=6).fit_transform(tfidf_matrix)`,
  },
  "Law Guide India": {
    file: "index.html + categories/router.js",
    diff: "Zero-dependency static architecture for instant low-bandwidth legal lookup on mobile devices.",
    code: `// Instant client-side taxonomy filter (0 API round-trips)
const matches = LAWS.filter(
  (law) => law.category === active && law.title.toLowerCase().includes(q)
);`,
  },
};

const RECRUITER_STATS = [
  { value: "03", label: "LIVE APPS" },
  { value: "26/26", label: "CI TESTS" },
  { value: "250", label: "TREE JS RF" },
  { value: "10", label: "CREDENTIALS" },
];

const ENGINEER_STATS = [
  { value: "REACT 19", label: "TS 5.8 + VITE 5" },
  { value: "4 DEPS", label: "ZERO BLOAT" },
  { value: "M-SQ 2D", label: "LOSS CONTOURS" },
  { value: "CI GREEN", label: "TSC + BUILD" },
];

const CERT_TABS: Array<"All" | CertCategory> = [
  "All",
  "Oracle & Cloud",
  "AI & Algorithms",
  "Networking & Web",
];

function useTheme() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const saved = localStorage.getItem("portfolio-theme");
    const next: "dark" | "light" = saved === "light" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
  }, []);

  const toggle = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      localStorage.setItem("portfolio-theme", next);
      document.documentElement.setAttribute("data-theme", next);
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", next === "dark" ? "#0b0d10" : "#f3efe6");
      return next;
    });
  }, []);

  return { theme, toggle };
}

function useIstClock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const update = () => {
      try {
        setTime(
          new Intl.DateTimeFormat("en-IN", {
            timeZone: "Asia/Kolkata",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false,
          }).format(new Date()),
        );
      } catch {
        setTime("");
      }
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

function useScrollProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return progress;
}

export function App() {
  const { theme, toggle } = useTheme();
  const istTime = useIstClock();
  const scrollPct = useScrollProgress();
  const [viewMode, setViewMode] = useState<ViewMode>("recruiter");
  const [cmdOpen, setCmdOpen] = useState(false);
  const [fxEnabled, setFxEnabled] = useState(true);
  const [copied, setCopied] = useState(false);
  const [certTab, setCertTab] = useState<"All" | CertCategory>("All");
  const [gdTelemetry, setGdTelemetry] = useState({
    step: 0,
    loss: 0.92,
    grad: 0.61,
    active: true,
  });

  const copyEmail = useCallback(() => {
    navigator.clipboard?.writeText(PROFILE.email).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }, []);

  const toggleViewMode = useCallback(() => {
    setViewMode((m) => (m === "recruiter" ? "engineer" : "recruiter"));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((o) => !o);
        return;
      }
      const target = e.target as HTMLElement | null;
      const inField =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (inField || e.metaKey || e.ctrlKey || e.altKey || cmdOpen) return;
      const key = e.key.toLowerCase();
      if (key === "t") toggle();
      else if (key === "e") toggleViewMode();
      else if (["1", "2", "3"].includes(key)) {
        document.getElementById(`project-${key}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cmdOpen, toggle, toggleViewMode]);

  const filteredCerts =
    certTab === "All"
      ? CERTIFICATIONS
      : CERTIFICATIONS.filter((c) => c.category === certTab);

  const [proj1, proj2, proj3] = FEATURED_PROJECTS;
  const heroStats = viewMode === "engineer" ? ENGINEER_STATS : RECRUITER_STATS;
  const isEng = viewMode === "engineer";

  return (
    <div
      className="min-h-screen w-full"
      style={{ backgroundColor: "var(--bg)", color: "var(--text)" }}
    >
      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onToggleTheme={toggle}
        onCopyEmail={copyEmail}
        onToggleFx={() => setFxEnabled((v) => !v)}
        onToggleViewMode={toggleViewMode}
        viewMode={viewMode}
        fxEnabled={fxEnabled}
        emailCopied={copied}
        theme={theme}
      />

      {/* Sharp Swiss Hardware Sticky Header */}
      <header
        className="sticky top-0 z-40 w-full border-b backdrop-blur-md"
        style={{ borderColor: "var(--rule)", backgroundColor: "var(--glass)" }}
      >
        <div
          className="h-[2px] transition-[width] duration-75"
          style={{ width: `${scrollPct}%`, backgroundColor: "var(--accent)" }}
        />

        <div className="mx-auto flex h-13 w-full max-w-[1440px] items-center justify-between gap-2 px-4 py-2.5 sm:px-6 md:px-10 lg:px-14">
          <a href="#top" className="flex shrink-0 items-center gap-2.5">
            <span
              className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.18em]"
              style={{ color: "var(--accent)" }}
            >
              AK/
            </span>
            <span className="font-display text-sm font-semibold tracking-tight sm:text-[15px]">
              Abhishek Kumar
            </span>
          </a>

          <nav className="hidden items-center gap-6 font-mono-tech text-[11px] uppercase tracking-wider lg:flex">
            <a href="#lab" className="nav-item">Lab</a>
            <a href="#work" className="nav-item">Systems</a>
            <a href="#certifications" className="nav-item">Credentials</a>
            <a href="#background" className="nav-item">Background</a>
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Physical RECRUITER | ENGINEER Mode Switch */}
            <div
              className="flex shrink-0"
              role="group"
              aria-label="View mode switch"
              style={{ border: "1px solid var(--rule-strong)" }}
            >
              <button
                type="button"
                onClick={() => setViewMode("recruiter")}
                aria-pressed={!isEng}
                className="px-2 py-1 font-mono-tech text-[9.5px] font-semibold uppercase tracking-wider transition-colors sm:px-2.5 sm:text-[10px]"
                style={{
                  backgroundColor: !isEng ? "var(--accent)" : "var(--bg-inset)",
                  color: !isEng ? "var(--accent-ink)" : "var(--text-3)",
                }}
              >
                <span className="sm:hidden">REC</span>
                <span className="hidden sm:inline">RECRUITER</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("engineer")}
                aria-pressed={isEng}
                className="border-l px-2 py-1 font-mono-tech text-[9.5px] font-semibold uppercase tracking-wider transition-colors sm:px-2.5 sm:text-[10px]"
                style={{
                  borderColor: "var(--rule-strong)",
                  backgroundColor: isEng ? "var(--accent)" : "var(--bg-inset)",
                  color: isEng ? "var(--accent-ink)" : "var(--text-3)",
                }}
              >
                <span className="sm:hidden">ENG</span>
                <span className="hidden sm:inline">ENGINEER</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setFxEnabled((v) => !v)}
              title="Toggle Loss-Landscape contour canvas"
              aria-label="Toggle canvas"
              className="hw-btn hidden px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-wider md:inline-flex"
            >
              FX:{fxEnabled ? "ON" : "OFF"}
            </button>

            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label="Open command palette"
              className="hw-btn inline-flex items-center gap-1.5 px-2 py-1 font-mono-tech text-[10px] sm:px-2.5"
            >
              <Search className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
              <span className="hidden sm:inline">⌘K</span>
            </button>

            <button
              type="button"
              onClick={toggle}
              aria-label="Switch palette"
              title={theme === "dark" ? "Switch to Drafting Vellum (Light)" : "Switch to Carbon Amber (Dark)"}
              className="hw-btn inline-flex items-center gap-1.5 px-2 py-1 font-mono-tech text-[10px] uppercase sm:px-2.5"
            >
              {theme === "dark" ? (
                <>
                  <Sun className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
                  <span className="hidden xl:inline">VELLUM</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
                  <span className="hidden xl:inline">CARBON</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="w-full">
        {/* Full-Bleed Topographic ML Loss-Landscape Hero */}
        <section
          className="relative w-full overflow-hidden border-b"
          style={{ borderColor: "var(--rule)" }}
        >
          <LossLandscapeCanvas
            enabled={fxEnabled}
            theme={theme}
            onTelemetry={setGdTelemetry}
          />

          {/* Clean edge vignette for instant legibility */}
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
            style={{
              background:
                "radial-gradient(ellipse 76% 78% at 38% 50%, color-mix(in srgb, var(--bg) 72%, transparent) 0%, color-mix(in srgb, var(--bg) 35%, transparent) 55%, var(--bg) 100%)",
            }}
          />

          <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-6 sm:py-16 md:px-10 lg:px-14 lg:py-20">
            <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,340px)] lg:gap-14">
              {/* Hero Left */}
              <div className="min-w-0">
                <div className="enter-1 flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono-tech text-[10.5px] uppercase tracking-wider">
                  <span className="inline-flex items-center gap-2" style={{ color: "var(--text-2)" }}>
                    <span className="live-dot h-2 w-2" style={{ backgroundColor: "var(--ok)" }} />
                    <span>Jalandhar, IN</span>
                    {istTime && <span style={{ color: "var(--text)" }}>· {istTime} IST</span>}
                  </span>
                  <span style={{ color: "var(--rule-strong)" }}>|</span>
                  <span style={{ color: "var(--accent)" }}>
                    MODE: {isEng ? "ENGINEER" : "RECRUITER"}
                  </span>
                </div>

                <h1 className="enter-1 font-display mt-5 text-[clamp(2.5rem,6vw,5.4rem)] font-semibold leading-[1.0] tracking-[-0.04em]">
                  Abhishek Kumar
                  <span className="mt-1 block font-medium leading-[1.02]">
                    AI &amp; ML{" "}
                    <span
                      className="font-serif-accent text-[clamp(3rem,6.9vw,6.2rem)] font-normal italic tracking-normal"
                      style={{ color: "var(--accent)" }}
                    >
                      Engineer
                    </span>
                  </span>
                </h1>

                <p
                  className="enter-2 mt-5 max-w-2xl text-[15px] leading-[1.68] sm:text-[17px]"
                  style={{ color: "var(--text-2)" }}
                >
                  {isEng
                    ? "Shipping leak-free ML pipelines, deterministic JS model exports, negation-aware multilingual NLP, and zero-bloat web interfaces verified by automated pytest + TypeScript CI."
                    : "Building practical AI and NLP applications that work for real people — audited for fairness, deployed live on the web, and backed by verified engineering credentials."}
                </p>

                <div className="enter-3 mt-7 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="hw-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-semibold"
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    <span className="sm:hidden">{copied ? "Copied" : "Copy Email"}</span>
                    <span className="hidden sm:inline">{copied ? "Email copied" : PROFILE.email}</span>
                  </button>

                  <a
                    href={PROFILE.resumePdf}
                    download="Abhishek_Kumar_CV.pdf"
                    className="hw-btn inline-flex items-center gap-1.5 px-4 py-2.5 text-[13px] font-medium"
                  >
                    <Download className="h-4 w-4" style={{ color: "var(--accent)" }} />
                    <span>Download CV</span>
                  </a>

                  <a
                    href={PROFILE.github}
                    target="_blank"
                    rel="noreferrer"
                    className="hw-btn inline-flex items-center gap-1 px-3.5 py-2.5 text-[13px] font-medium"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight className="h-3.5 w-3.5" style={{ color: "var(--text-3)" }} />
                  </a>

                  <a
                    href={PROFILE.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="hw-btn inline-flex items-center gap-1 px-3.5 py-2.5 text-[13px] font-medium"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight className="h-3.5 w-3.5" style={{ color: "var(--text-3)" }} />
                  </a>
                </div>

                {/* Swiss Ruled 4-Cell Spec Bar */}
                <div
                  className="enter-3 mt-10 grid grid-cols-2 gap-px border sm:grid-cols-4"
                  style={{ borderColor: "var(--rule-strong)", backgroundColor: "var(--rule)" }}
                >
                  {heroStats.map((m) => (
                    <div
                      key={m.label}
                      className="px-3.5 py-3"
                      style={{ backgroundColor: "color-mix(in srgb, var(--bg-panel) 92%, transparent)" }}
                    >
                      <div className="font-mono-tech text-base font-semibold tracking-tight sm:text-xl">
                        {m.value}
                      </div>
                      <div className="mt-0.5 font-mono-tech text-[9.5px] uppercase tracking-widest" style={{ color: "var(--text-3)" }}>
                        {m.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hero Right: Registered Architectural Portrait */}
              <div className="enter-2 mx-auto w-full max-w-[290px] sm:max-w-[320px] lg:mx-0 lg:max-w-none">
                <div className="hw-panel relative p-2.5">
                  <span className="reg-mark -left-px -top-px border-l-2 border-t-2" />
                  <span className="reg-mark -right-px -top-px border-r-2 border-t-2" />
                  <span className="reg-mark -bottom-px -left-px border-b-2 border-l-2" />
                  <span className="reg-mark -bottom-px -right-px border-b-2 border-r-2" />

                  <div className="relative aspect-[4/5] w-full overflow-hidden border" style={{ borderColor: "var(--rule)" }}>
                    <img
                      src={PROFILE.photo}
                      alt="Abhishek Kumar — AI & ML Engineer"
                      className="h-full w-full object-cover object-top grayscale transition-[filter,transform] duration-500 hover:scale-[1.02] hover:grayscale-0"
                    />
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-16"
                      style={{ background: "linear-gradient(to top, rgba(11,13,16,0.78), transparent)" }}
                    />
                    <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between font-mono-tech text-[9.5px] uppercase tracking-wider text-white/90">
                      <span>FIG.01 // AK</span>
                      <span style={{ color: "#10b981" }}>● ONLINE</span>
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2 px-0.5 font-mono-tech text-[10px] uppercase tracking-wider">
                    <span style={{ color: "var(--text-2)" }}>CSE · AI &amp; ML</span>
                    <span style={{ color: "var(--accent)" }}>LPU · 2023–27</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Live Loss-Surface Instrument Readout Rail (replaces cliché marquee!) */}
        <div
          className="w-full border-b"
          style={{ borderColor: "var(--rule)", backgroundColor: "var(--bg-inset)" }}
        >
          <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2.5 font-mono-tech text-[10.5px] uppercase tracking-wider sm:px-6 md:px-10 lg:px-14">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
              <span style={{ color: "var(--accent)" }}>SGD PROBE</span>
              <span style={{ color: "var(--text-2)" }}>
                STEP: <span style={{ color: "var(--text)" }}>{String(gdTelemetry.step).padStart(3, "0")}</span>
              </span>
              <span style={{ color: "var(--text-2)" }}>
                LOSS: <span style={{ color: "var(--text)" }}>{gdTelemetry.loss.toFixed(4)}</span>
              </span>
              <span style={{ color: "var(--text-2)" }}>
                |∇L|: <span style={{ color: "var(--text)" }}>{gdTelemetry.grad.toFixed(3)}</span>
              </span>
              <span style={{ color: gdTelemetry.active ? "var(--ok)" : "var(--text-3)" }}>
                {gdTelemetry.active ? "DESCENDING" : "CONVERGED"}
              </span>
            </div>
            <div className="hidden items-center gap-4 lg:flex" style={{ color: "var(--text-3)" }}>
              <span>[E] {isEng ? "RECRUITER" : "ENGINEER"}</span>
              <span>[T] {theme === "dark" ? "VELLUM" : "CARBON"}</span>
              <span>[1–3] SYSTEMS</span>
              <span>[⌘K] PALETTE</span>
            </div>
          </div>
        </div>

        {/* Lab + Terminal Swiss Split */}
        <section
          id="lab"
          className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-6 sm:py-14 md:px-10 lg:px-14"
        >
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,0.85fr)]">
            <div className="min-w-0">
              <LiveModelSandbox />
            </div>
            <div id="terminal" className="min-w-0">
              <EngineerTerminal onToggleTheme={toggle} onCopyEmail={copyEmail} />
            </div>
          </div>
        </section>

        {/* Flagship Systems — Sharp Swiss Grid */}
        <section
          id="work"
          className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-10 md:px-10 lg:px-14"
        >
          <div className="mb-6 flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-end sm:justify-between" style={{ borderColor: "var(--rule)" }}>
            <div>
              <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.18em]" style={{ color: "var(--accent)" }}>
                SYS // 01–03
              </div>
              <h2 className="font-display mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
                Selected Engineering Work
              </h2>
            </div>
            <button
              type="button"
              onClick={toggleViewMode}
              className="hw-btn self-start px-3 py-1.5 font-mono-tech text-[10.5px] uppercase tracking-wider sm:self-auto"
            >
              View: <span style={{ color: "var(--accent)" }}>{isEng ? "ENGINEER (CODE)" : "RECRUITER"}</span> → flip
            </button>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {[proj1, proj2].map((proj, idx) => {
              const specs = PROJECT_SPECS[proj.title] ?? [];
              const pipeline = PIPELINE_STEPS[proj.title] ?? [];
              const eng = ENGINEER_NOTES[proj.title];
              return (
                <article
                  key={proj.title}
                  id={`project-${idx + 1}`}
                  className="hw-panel flex flex-col justify-between p-5 sm:p-6"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[10px] uppercase tracking-wider">
                          <span style={{ color: "var(--accent)" }}>0{idx + 1}</span>
                          <span style={{ color: "var(--rule-strong)" }}>/</span>
                          <span style={{ color: "var(--text-3)" }}>{proj.category}</span>
                        </div>
                        <h3 className="font-display mt-1.5 text-xl font-semibold tracking-tight sm:text-2xl">
                          {proj.title}
                        </h3>
                      </div>
                      <span
                        className="inline-flex shrink-0 items-center gap-1.5 border px-2 py-0.5 font-mono-tech text-[9.5px] uppercase tracking-wider"
                        style={{ borderColor: "var(--rule-strong)", color: "var(--ok)", backgroundColor: "var(--bg-inset)" }}
                      >
                        <span className="live-dot h-1.5 w-1.5" style={{ backgroundColor: "var(--ok)" }} />
                        LIVE
                      </span>
                    </div>

                    <p className="mt-3 text-[14px] leading-relaxed" style={{ color: "var(--text-2)" }}>
                      {proj.summary}
                    </p>

                    {/* 4-Cell Spec Matrix */}
                    <div
                      className="mt-5 grid grid-cols-2 gap-px border sm:grid-cols-4"
                      style={{ borderColor: "var(--rule)", backgroundColor: "var(--rule)" }}
                    >
                      {specs.map((spec) => (
                        <div key={spec.label} className="px-3 py-2" style={{ backgroundColor: "var(--bg-inset)" }}>
                          <div className="font-mono-tech text-[9px] uppercase tracking-wider" style={{ color: "var(--text-3)" }}>
                            {spec.label}
                          </div>
                          <div className="mt-0.5 font-mono-tech text-[11px] font-medium">
                            {spec.value}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Pipeline Strip */}
                    <div className="no-scrollbar mt-4 flex items-center gap-1.5 overflow-x-auto pb-1">
                      {pipeline.map((step, i) => (
                        <div key={step} className="flex shrink-0 items-center gap-1.5">
                          <span
                            className="border px-2 py-0.5 font-mono-tech text-[10px]"
                            style={{ borderColor: "var(--rule)", backgroundColor: "var(--bg-inset)", color: "var(--text-2)" }}
                          >
                            {step}
                          </span>
                          {i < pipeline.length - 1 && (
                            <span className="font-mono-tech text-[10px]" style={{ color: "var(--accent)" }}>→</span>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Mode-Adaptive Body: RECRUITER outcomes vs ENGINEER code/diff */}
                    {isEng && eng ? (
                      <div className="mt-5 border" style={{ borderColor: "var(--rule-strong)", backgroundColor: "var(--code-bg)" }}>
                        <div
                          className="flex items-center justify-between border-b px-3 py-1.5 font-mono-tech text-[10px]"
                          style={{ borderColor: "var(--rule)", color: "var(--accent)" }}
                        >
                          <span>{eng.file}</span>
                          <span style={{ color: "var(--text-3)" }}>DIFF</span>
                        </div>
                        <p className="border-b px-3 py-2 font-mono-tech text-[10.5px] leading-relaxed" style={{ borderColor: "var(--rule)", color: "var(--text-2)" }}>
                          {eng.diff}
                        </p>
                        <pre className="overflow-x-auto p-3 font-mono-tech text-[10.5px] leading-relaxed" style={{ color: "var(--text)" }}>
                          <code>{eng.code}</code>
                        </pre>
                      </div>
                    ) : (
                      <ul className="mt-5 space-y-1.5 text-[13px] leading-relaxed" style={{ color: "var(--text-2)" }}>
                        {proj.highlights.map((h) => (
                          <li key={h} className="flex gap-2.5">
                            <span style={{ color: "var(--accent)" }}>+</span>
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4" style={{ borderColor: "var(--rule)" }}>
                    <div className="flex flex-wrap gap-2">
                      {proj.live && (
                        <a
                          href={proj.live}
                          target="_blank"
                          rel="noreferrer"
                          className="hw-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
                        >
                          <span>Live App</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                      <a
                        href={proj.github}
                        target="_blank"
                        rel="noreferrer"
                        className="hw-btn inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium"
                      >
                        <span>Source Code</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                    <span className="font-mono-tech text-[10px]" style={{ color: "var(--text-3)" }}>
                      {proj.tags.slice(0, 3).join(" · ")}
                    </span>
                  </div>
                </article>
              );
            })}

            {/* Full-Width System 03 */}
            <article id="project-3" className="hw-panel p-5 sm:p-6 lg:col-span-2">
              <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[10px] uppercase tracking-wider">
                    <span style={{ color: "var(--accent)" }}>03</span>
                    <span style={{ color: "var(--rule-strong)" }}>/</span>
                    <span style={{ color: "var(--text-3)" }}>{proj3.category}</span>
                    <span
                      className="ml-1 inline-flex items-center gap-1 border px-1.5 py-0.5 text-[9.5px]"
                      style={{ borderColor: "var(--rule-strong)", color: "var(--ok)" }}
                    >
                      <span className="live-dot h-1.5 w-1.5" style={{ backgroundColor: "var(--ok)" }} />
                      LIVE
                    </span>
                  </div>
                  <h3 className="font-display mt-1.5 text-xl font-semibold tracking-tight sm:text-2xl">
                    {proj3.title}
                  </h3>
                  <p className="mt-2.5 max-w-2xl text-[14px] leading-relaxed" style={{ color: "var(--text-2)" }}>
                    {proj3.summary}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {proj3.live && (
                      <a
                        href={proj3.live}
                        target="_blank"
                        rel="noreferrer"
                        className="hw-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
                      >
                        <span>Live Vercel App</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <a
                      href={proj3.github}
                      target="_blank"
                      rel="noreferrer"
                      className="hw-btn inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium"
                    >
                      <span>Source Code</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>

                <div className="space-y-4">
                  {isEng && ENGINEER_NOTES[proj3.title] ? (
                    <div className="border" style={{ borderColor: "var(--rule-strong)", backgroundColor: "var(--code-bg)" }}>
                      <div className="border-b px-3 py-1.5 font-mono-tech text-[10px]" style={{ borderColor: "var(--rule)", color: "var(--accent)" }}>
                        {ENGINEER_NOTES[proj3.title].file}
                      </div>
                      <pre className="overflow-x-auto p-3 font-mono-tech text-[10.5px] leading-relaxed" style={{ color: "var(--text)" }}>
                        <code>{ENGINEER_NOTES[proj3.title].code}</code>
                      </pre>
                    </div>
                  ) : (
                    <>
                      <div
                        className="grid grid-cols-2 gap-px border"
                        style={{ borderColor: "var(--rule)", backgroundColor: "var(--rule)" }}
                      >
                        {(PROJECT_SPECS[proj3.title] ?? []).map((spec) => (
                          <div key={spec.label} className="px-3.5 py-2.5" style={{ backgroundColor: "var(--bg-inset)" }}>
                            <div className="font-mono-tech text-[9px] uppercase tracking-wider" style={{ color: "var(--text-3)" }}>
                              {spec.label}
                            </div>
                            <div className="mt-0.5 font-mono-tech text-[11px] font-medium">
                              {spec.value}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
                        {(PIPELINE_STEPS[proj3.title] ?? []).map((step, i, arr) => (
                          <div key={step} className="flex shrink-0 items-center gap-1.5">
                            <span
                              className="border px-2 py-0.5 font-mono-tech text-[10px]"
                              style={{ borderColor: "var(--rule)", backgroundColor: "var(--bg-inset)", color: "var(--text-2)" }}
                            >
                              {step}
                            </span>
                            {i < arr.length - 1 && (
                              <span className="font-mono-tech text-[10px]" style={{ color: "var(--accent)" }}>→</span>
                            )}
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </article>
          </div>

          {/* 4-Column Hairline Experiments Grid */}
          <div className="mt-8">
            <div className="mb-3 font-mono-tech text-[10px] uppercase tracking-[0.18em]" style={{ color: "var(--text-3)" }}>
              ARCHIVE // MORE BUILDS
            </div>
            <div
              className="grid gap-px border sm:grid-cols-2 lg:grid-cols-4"
              style={{ borderColor: "var(--rule)", backgroundColor: "var(--rule)" }}
            >
              {MORE_PROJECTS.map((item) => (
                <a
                  key={item.title}
                  href={item.live || item.github}
                  target="_blank"
                  rel="noreferrer"
                  className="flex flex-col justify-between p-4 transition-colors hover:bg-[var(--hover)]"
                  style={{ backgroundColor: "var(--bg-panel)" }}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-display text-[14.5px] font-semibold leading-snug">
                        {item.title}
                      </h4>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--accent)" }} />
                    </div>
                    <p className="mt-1.5 text-[12.5px] leading-relaxed" style={{ color: "var(--text-2)" }}>
                      {item.note}
                    </p>
                  </div>
                  <div className="mt-3 font-mono-tech text-[10px]" style={{ color: "var(--text-3)" }}>
                    {item.tags.join(" · ")}
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Certifications Swiss Ledger */}
        <section
          id="certifications"
          className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-6 sm:py-14 md:px-10 lg:px-14"
        >
          <div className="hw-panel p-5 sm:p-6">
            <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.18em]" style={{ color: "var(--accent)" }}>
                  CRD // VERIFIED ({CERTIFICATIONS.length})
                </div>
                <h2 className="font-display mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
                  Certifications
                </h2>
              </div>

              <div className="no-scrollbar flex gap-1 overflow-x-auto pb-1 md:overflow-visible md:pb-0">
                {CERT_TABS.map((tab) => {
                  const active = certTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setCertTab(tab)}
                      className="shrink-0 whitespace-nowrap border px-3 py-1.5 font-mono-tech text-[10.5px] uppercase tracking-wider transition-colors"
                      style={{
                        borderColor: active ? "var(--accent)" : "var(--rule-strong)",
                        backgroundColor: active ? "var(--accent)" : "var(--bg-inset)",
                        color: active ? "var(--accent-ink)" : "var(--text-2)",
                      }}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t" style={{ borderColor: "var(--rule)" }}>
              {filteredCerts.map((cert) => (
                <div
                  key={cert.title}
                  className="ledger-row grid grid-cols-1 gap-2 px-1 py-3 sm:grid-cols-[96px_1fr_auto] sm:items-center sm:gap-4"
                >
                  <span className="hidden font-mono-tech text-[11px] sm:block" style={{ color: "var(--text-3)" }}>
                    {cert.date}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-medium leading-snug sm:text-[14px]">
                      {cert.title}
                    </div>
                    <div className="mt-0.5 text-[12px]" style={{ color: "var(--text-3)" }}>
                      {cert.issuer}
                      <span className="sm:hidden"> · {cert.date}</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 font-mono-tech text-[10.5px] uppercase tracking-wider">
                    {cert.verifyUrl && (
                      <a
                        href={cert.verifyUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-0.5 font-medium hover:underline"
                        style={{ color: "var(--accent)" }}
                      >
                        Verify <ArrowUpRight className="h-3 w-3" />
                      </a>
                    )}
                    {cert.pdfUrl && (
                      <a
                        href={cert.pdfUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-0.5 hover:underline"
                        style={{ color: "var(--text-2)" }}
                      >
                        PDF <ArrowUpRight className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Background, Stack & Direct Contact */}
        <section
          id="background"
          className="mx-auto w-full max-w-[1440px] px-4 pb-16 pt-2 sm:px-6 md:px-10 lg:px-14"
        >
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="hw-panel p-5 sm:p-6 lg:col-span-5">
              <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.18em]" style={{ color: "var(--accent)" }}>
                EDU // ACADEMIC
              </div>
              <div className="mt-5 space-y-4">
                {EDUCATION.map((edu) => (
                  <div key={edu.school + edu.degree} className="border-b pb-4 last:border-b-0 last:pb-0" style={{ borderColor: "var(--rule)" }}>
                    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                      <h3 className="font-display text-[15px] font-semibold leading-snug">
                        {edu.school}
                      </h3>
                      <span className="shrink-0 whitespace-nowrap font-mono-tech text-[10.5px]" style={{ color: "var(--text-3)" }}>
                        {edu.period}
                      </span>
                    </div>
                    <p className="mt-1 text-[13px]" style={{ color: "var(--text-2)" }}>
                      {edu.degree} ·{" "}
                      <span className="whitespace-nowrap font-mono-tech text-[12px]" style={{ color: "var(--accent)" }}>
                        {edu.score}
                      </span>
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="hw-panel p-5 sm:p-6 lg:col-span-7">
              <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.18em]" style={{ color: "var(--accent)" }}>
                STK // CAPABILITIES
              </div>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {SKILL_GROUPS.map((group) => (
                  <div key={group.title}>
                    <h3 className="font-mono-tech mb-2 text-[10.5px] uppercase tracking-wider" style={{ color: "var(--text-3)" }}>
                      {group.title}
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {group.items.map((item) => (
                        <span
                          key={item}
                          className="border px-2 py-0.5 font-mono-tech text-[11px]"
                          style={{ borderColor: "var(--rule)", backgroundColor: "var(--bg-inset)", color: "var(--text)" }}
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="hw-panel p-5 sm:p-6 lg:col-span-7">
              <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.18em]" style={{ color: "var(--accent)" }}>
                TRN // TRAINING &amp; LEADERSHIP
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="border p-4" style={{ borderColor: "var(--rule)", backgroundColor: "var(--bg-inset)" }}>
                  <div className="font-mono-tech text-[10px]" style={{ color: "var(--text-3)" }}>
                    {TRAINING.period}
                  </div>
                  <h3 className="font-display mt-1 text-[15px] font-semibold">
                    {TRAINING.title}
                  </h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed" style={{ color: "var(--text-2)" }}>
                    {TRAINING.org}
                  </p>
                  <a
                    href={TRAINING.pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1 font-mono-tech text-[10.5px] uppercase tracking-wider hover:underline"
                    style={{ color: "var(--accent)" }}
                  >
                    Certificate PDF <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>

                <div className="space-y-3">
                  {ACHIEVEMENTS.map((ach) => (
                    <div key={ach.title} className="border p-4" style={{ borderColor: "var(--rule)", backgroundColor: "var(--bg-inset)" }}>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-display text-[14px] font-semibold">{ach.title}</h3>
                        <span className="shrink-0 font-mono-tech text-[10px]" style={{ color: "var(--text-3)" }}>
                          {ach.period}
                        </span>
                      </div>
                      <p className="mt-1 text-[12.5px] leading-relaxed" style={{ color: "var(--text-2)" }}>
                        {ach.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="hw-panel flex flex-col justify-between p-5 sm:p-6 lg:col-span-5">
              <div>
                <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.18em]" style={{ color: "var(--accent)" }}>
                  COM // CONTACT
                </div>
                <h3 className="font-display mt-2 text-2xl font-semibold tracking-tight">
                  Ready to ship real ML systems.
                </h3>
                <p className="mt-2.5 text-[13.5px] leading-relaxed" style={{ color: "var(--text-2)" }}>
                  Direct email or phone works best. Press{" "}
                  <kbd className="border px-1 py-0.5 font-mono-tech text-[10px]" style={{ borderColor: "var(--rule-strong)" }}>
                    E
                  </kbd>{" "}
                  for Engineer mode,{" "}
                  <kbd className="border px-1 py-0.5 font-mono-tech text-[10px]" style={{ borderColor: "var(--rule-strong)" }}>
                    T
                  </kbd>{" "}
                  for theme, or{" "}
                  <kbd className="border px-1 py-0.5 font-mono-tech text-[10px]" style={{ borderColor: "var(--rule-strong)" }}>
                    ⌘K
                  </kbd>
                  .
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={copyEmail}
                  className="hw-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? "Copied" : "Copy Email"}</span>
                </button>
                <a
                  href={PROFILE.resumePdf}
                  download="Abhishek_Kumar_CV.pdf"
                  className="hw-btn inline-flex items-center gap-1.5 px-3.5 py-2.5 font-mono-tech text-xs"
                >
                  <Download className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
                  <span>CV</span>
                </a>
                <a
                  href={PROFILE.phoneHref}
                  className="hw-btn inline-flex items-center px-3.5 py-2.5 font-mono-tech text-xs"
                >
                  {PROFILE.phone}
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer
        className="w-full border-t py-6"
        style={{ borderColor: "var(--rule)", backgroundColor: "var(--bg-inset)" }}
      >
        <div
          className="mx-auto flex w-full max-w-[1440px] flex-col items-start justify-between gap-3 px-4 font-mono-tech text-[10.5px] uppercase tracking-wider sm:flex-row sm:items-center sm:px-6 md:px-10 lg:px-14"
          style={{ color: "var(--text-3)" }}
        >
          <span>
            © 2026 Abhishek Kumar
            <span className="hidden sm:inline"> · Build v4.0</span>
          </span>
          <div className="flex flex-wrap items-center gap-5">
            <a href={PROFILE.github} target="_blank" rel="noreferrer" className="nav-item">GitHub</a>
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="nav-item">LinkedIn</a>
            <a href={PROFILE.resumePdf} download="Abhishek_Kumar_CV.pdf" className="nav-item">CV</a>
            <button type="button" onClick={() => setCmdOpen(true)} className="nav-item">⌘K</button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
