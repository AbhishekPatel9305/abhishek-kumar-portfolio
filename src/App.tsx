import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  Moon,
  Search,
  Sun,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { CommandPalette } from "./components/CommandPalette";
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

const PIPELINE_STEPS: Record<string, string[]> = {
  "Fake Profile Detection System": [
    "Public APIs",
    "10 Ratios (Debiased)",
    "5-Model CV",
    "RF · 0.9947 F1",
    "Streamlit + MV3 JS",
  ],
  "Smart City Public Feedback Analysis": [
    "EN / Hinglish / Hindi",
    "Negation Sentiment",
    "P1–P4 SLA",
    "NMF + Dupes",
    "Briefing / LLM",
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
    { label: "Metric", value: "0.9947 CV F1 · 0.9999 AUC" },
    { label: "Audit", value: "Removed 29.1% lang bias" },
    { label: "Parity", value: "0.000000 JS vs sklearn" },
    { label: "CI", value: "14/14 pytest passing" },
  ],
  "Smart City Public Feedback Analysis": [
    { label: "Languages", value: "EN · Hinglish · Hindi" },
    { label: "Triage", value: "8 depts · P1–P4 SLA" },
    { label: "NLP", value: "TF-IDF + NMF + cosine" },
    { label: "CI", value: "12/12 pytest passing" },
  ],
  "Law Guide India": [
    { label: "Coverage", value: "10+ Indian law domains" },
    { label: "Runtime", value: "100% client-side static" },
    { label: "Host", value: "Vercel global edge" },
    { label: "Focus", value: "Zero-latency readability" },
  ],
};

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

const CERT_TABS: Array<"All" | CertCategory> = [
  "All",
  "Oracle & Cloud",
  "AI & Algorithms",
  "Networking & Web",
];

export function App() {
  const { theme, toggle } = useTheme();
  const istTime = useIstClock();
  const [cmdOpen, setCmdOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [expandedProject, setExpandedProject] = useState<string | null>(
    FEATURED_PROJECTS[0].title,
  );
  const [certTab, setCertTab] = useState<"All" | CertCategory>("All");

  const copyEmail = useCallback(() => {
    navigator.clipboard?.writeText(PROFILE.email).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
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
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < FEATURED_PROJECTS.length && ["1", "2", "3"].includes(e.key)) {
        setExpandedProject(FEATURED_PROJECTS[idx].title);
        document.getElementById("work")?.scrollIntoView({ behavior: "smooth" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cmdOpen]);

  const filteredCerts =
    certTab === "All"
      ? CERTIFICATIONS
      : CERTIFICATIONS.filter((c) => c.category === certTab);

  return (
    <div className="min-h-screen" style={{ backgroundColor: "var(--bg)", color: "var(--text)" }}>
      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onToggleTheme={toggle}
        onCopyEmail={copyEmail}
        emailCopied={copied}
        theme={theme}
      />

      {/* Minimal Top Bar */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md"
        style={{
          borderColor: "var(--border)",
          backgroundColor: "color-mix(in srgb, var(--bg) 82%, transparent)",
        }}
      >
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-5 sm:px-8">
          <a href="#top" className="text-sm font-medium tracking-tight">
            Abhishek Kumar
          </a>

          <div className="flex items-center gap-4 sm:gap-6">
            <nav className="hidden items-center gap-5 text-[13px] sm:flex">
              <a href="#work" className="nav-link">Work</a>
              <a href="#certifications" className="nav-link">Credentials</a>
              <a href="#background" className="nav-link">Background</a>
            </nav>

            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label="Open command palette"
              className="btn-outline inline-flex items-center gap-2 rounded-md px-2.5 py-1 font-mono-tech text-[11px]"
            >
              <Search className="h-3 w-3" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="rounded px-1 text-[10px]" style={{ backgroundColor: "var(--surface-hover)" }}>
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggle}
              aria-label="Toggle theme"
              className="btn-outline flex h-7 w-7 items-center justify-center rounded-md"
            >
              {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-4xl px-5 sm:px-8">
        {/* Editorial Hero */}
        <section className="relative grid gap-10 border-b py-16 sm:grid-cols-[1fr_208px] sm:items-end sm:py-24" style={{ borderColor: "var(--border)" }}>
          <div className="draft-grid pointer-events-none absolute inset-0 -z-0" aria-hidden="true" />
          <div className="relative z-10">
            <div
              className="enter mb-6 inline-flex items-center gap-2 font-mono-tech text-[11.5px]"
              style={{ color: "var(--text-secondary)" }}
            >
              <span
                className="live-dot h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: "var(--signal)" }}
              />
              <span>Jalandhar, India</span>
              {istTime && (
                <>
                  <span style={{ color: "var(--text-muted)" }}>·</span>
                  <span style={{ color: "var(--text-muted)" }}>{istTime} IST</span>
                </>
              )}
            </div>

            <h1 className="enter text-4xl font-medium leading-[1.08] tracking-[-0.035em] sm:text-[54px]">
              Abhishek Kumar
              <span className="block font-serif-accent text-[44px] font-normal italic tracking-normal sm:text-[62px]" style={{ color: "var(--text-secondary)" }}>
                AI &amp; ML Engineer
              </span>
            </h1>

            <p
              className="enter-2 mt-6 max-w-lg text-[15px] leading-[1.65]"
              style={{ color: "var(--text-secondary)" }}
            >
              Building end-to-end machine learning and NLP software that survives real users —
              bias-audited models, explainable interfaces, automated tests, and zero-bloat deployments.
            </p>

            <div className="enter-3 mt-8 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex items-center gap-2 rounded-md px-4 py-2 text-[13px] font-medium transition-opacity hover:opacity-85"
                style={{ backgroundColor: "var(--inv-bg)", color: "var(--inv-text)" }}
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Email copied" : PROFILE.email}
              </button>

              <a
                href={PROFILE.resumePdf}
                target="_blank"
                rel="noreferrer"
                className="btn-outline inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-[13px] font-medium"
              >
                <Download className="h-3.5 w-3.5" />
                Resume
              </a>

              <a
                href={PROFILE.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-2 text-[13px] font-medium transition-opacity hover:opacity-70"
                style={{ color: "var(--text-secondary)" }}
              >
                GitHub <ArrowUpRight className="h-3.5 w-3.5" />
              </a>

              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-2 text-[13px] font-medium transition-opacity hover:opacity-70"
                style={{ color: "var(--text-secondary)" }}
              >
                LinkedIn <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="enter-2 relative z-10">
            <div
              className="aspect-[4/5] w-44 overflow-hidden rounded-lg border sm:w-full"
              style={{ borderColor: "var(--border)" }}
            >
              <img
                src={PROFILE.photo}
                alt="Abhishek Kumar"
                className="h-full w-full object-cover grayscale transition-[filter] duration-500 hover:grayscale-0"
              />
            </div>
            <p className="mt-2.5 font-mono-tech text-[10.5px]" style={{ color: "var(--text-muted)" }}>
              B.Tech CSE (AI &amp; ML) · LPU
            </p>
          </div>
        </section>

        {/* Selected Work — Expandable Engineering Ledger */}
        <section id="work" className="border-b py-16 sm:py-20" style={{ borderColor: "var(--border)" }}>
          <div className="mb-8 flex items-baseline justify-between gap-4">
            <h2 className="text-sm font-medium tracking-tight" style={{ color: "var(--text)" }}>
              Selected Work
            </h2>
            <span className="font-mono-tech text-[11px]" style={{ color: "var(--text-muted)" }}>
              Click row or press 1–3 to inspect
            </span>
          </div>

          <div className="border-t" style={{ borderColor: "var(--border)" }}>
            {FEATURED_PROJECTS.map((proj, index) => {
              const isOpen = expandedProject === proj.title;
              const pipeline = PIPELINE_STEPS[proj.title] ?? [];
              const specs = PROJECT_SPECS[proj.title] ?? [];
              return (
                <div key={proj.title} className="border-b" style={{ borderColor: "var(--border)" }}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setExpandedProject((prev) =>
                        prev === proj.title ? null : proj.title,
                      )
                    }
                    className="ledger-row flex w-full items-start justify-between gap-4 border-b-0 px-2 py-6 text-left sm:items-center sm:px-3"
                  >
                    <div className="flex items-start gap-4 sm:items-center sm:gap-6">
                      <span
                        className="font-mono-tech pt-0.5 text-xs sm:pt-0"
                        style={{ color: isOpen ? "var(--text)" : "var(--text-muted)" }}
                      >
                        0{index + 1}
                      </span>
                      <div>
                        <h3 className="text-lg font-medium tracking-[-0.02em] sm:text-xl">
                          {proj.title}
                        </h3>
                        <p className="mt-1 text-[13px]" style={{ color: "var(--text-secondary)" }}>
                          {proj.category}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-4">
                      <span
                        className="hidden font-mono-tech text-[11px] sm:inline"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {proj.period.split(" · ")[0]}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        style={{ color: "var(--text-muted)" }}
                      />
                    </div>
                  </button>

                  <div className="accordion-panel" data-open={isOpen}>
                    <div className="accordion-inner">
                      <div className="px-2 pb-7 pt-1 sm:pl-14 sm:pr-4">
                        <p
                          className="max-w-2xl text-[14px] leading-relaxed"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          {proj.summary}
                        </p>

                        {/* Monospace Engineering Spec Strip */}
                        {specs.length > 0 && (
                          <div
                            className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-md border sm:grid-cols-4"
                            style={{ borderColor: "var(--border)", backgroundColor: "var(--border)" }}
                          >
                            {specs.map((spec) => (
                              <div
                                key={spec.label}
                                className="px-3 py-2.5"
                                style={{ backgroundColor: "var(--surface)" }}
                              >
                                <div
                                  className="font-mono-tech text-[10px] uppercase tracking-wider"
                                  style={{ color: "var(--text-muted)" }}
                                >
                                  {spec.label}
                                </div>
                                <div
                                  className="mt-0.5 font-mono-tech text-[11.5px]"
                                  style={{ color: "var(--text)" }}
                                >
                                  {spec.value}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Crisp Pipeline Flow Strip */}
                        <div className="mt-5 flex flex-wrap items-center gap-1.5">
                          {pipeline.map((step, i) => (
                            <div key={step} className="flex items-center gap-1.5">
                              <span
                                className="whitespace-nowrap rounded border px-2 py-0.5 font-mono-tech text-[10px]"
                                style={{
                                  borderColor: "var(--border)",
                                  backgroundColor: "var(--surface)",
                                  color: "var(--text)",
                                }}
                              >
                                {step}
                              </span>
                              {i < pipeline.length - 1 && (
                                <span
                                  className="font-mono-tech text-[10px]"
                                  style={{ color: "var(--text-muted)" }}
                                >
                                  →
                                </span>
                              )}
                            </div>
                          ))}
                        </div>

                        <ul
                          className="mt-5 space-y-1.5 text-[13px] leading-relaxed"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          {proj.highlights.map((h) => (
                            <li key={h} className="flex gap-2.5">
                              <span style={{ color: "var(--text-muted)" }}>—</span>
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                          <div className="flex flex-wrap gap-3">
                            {proj.live && (
                              <a
                                href={proj.live}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium transition-opacity hover:opacity-85"
                                style={{
                                  backgroundColor: "var(--inv-bg)",
                                  color: "var(--inv-text)",
                                }}
                              >
                                <span
                                  className="h-1.5 w-1.5 rounded-full"
                                  style={{ backgroundColor: "var(--signal)" }}
                                />
                                Live App
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </a>
                            )}
                            <a
                              href={proj.github}
                              target="_blank"
                              rel="noreferrer"
                              className="btn-outline inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium"
                            >
                              Source Code
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          </div>

                          <span className="font-mono-tech text-[10.5px]" style={{ color: "var(--text-muted)" }}>
                            {proj.tags.slice(0, 4).join(" · ")}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Compact Archive */}
          <div className="mt-12">
            <h3
              className="mb-4 font-mono-tech text-[11px] uppercase tracking-widest"
              style={{ color: "var(--text-muted)" }}
            >
              Other Experiments
            </h3>
            <div className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
              {MORE_PROJECTS.map((item) => (
                <a
                  key={item.title}
                  href={item.live || item.github}
                  target="_blank"
                  rel="noreferrer"
                  className="ledger-row flex items-start justify-between gap-4 px-1 py-3.5 text-sm"
                >
                  <div className="min-w-0">
                    <div className="font-medium">{item.title}</div>
                    <div className="mt-0.5 text-[12px] leading-snug" style={{ color: "var(--text-muted)" }}>
                      {item.note}
                    </div>
                  </div>
                  <span
                    className="inline-flex shrink-0 items-center gap-1 pt-0.5 font-mono-tech text-[10.5px]"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {item.tags[0]}
                    <ArrowUpRight className="h-3 w-3" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Certifications Ledger */}
        <section id="certifications" className="border-b py-16 sm:py-20" style={{ borderColor: "var(--border)" }}>
          <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="min-w-0">
              <h2 className="text-sm font-medium tracking-tight">Certifications</h2>
              <p className="mt-1 text-[13px]" style={{ color: "var(--text-muted)" }}>
                10 verified credentials — Oracle, AlgoUniversity, Coursera, Infosys &amp; freeCodeCamp.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-1.5 md:flex-nowrap">
              {CERT_TABS.map((tab) => {
                const active = certTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setCertTab(tab)}
                    className="whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors"
                    style={{
                      backgroundColor: active ? "var(--inv-bg)" : "transparent",
                      color: active ? "var(--inv-text)" : "var(--text-secondary)",
                      border: `1px solid ${active ? "var(--inv-bg)" : "var(--border)"}`,
                    }}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t" style={{ borderColor: "var(--border)" }}>
            {filteredCerts.map((cert) => (
              <div
                key={cert.title}
                className="ledger-row grid grid-cols-[1fr_auto] items-baseline gap-4 px-1 py-3.5 sm:grid-cols-[90px_1fr_auto]"
              >
                <span
                  className="hidden font-mono-tech text-[11px] sm:block"
                  style={{ color: "var(--text-muted)" }}
                >
                  {cert.date}
                </span>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-medium leading-snug">
                    {cert.title}
                  </div>
                  <div className="mt-0.5 text-[12px]" style={{ color: "var(--text-muted)" }}>
                    {cert.issuer}
                    <span className="sm:hidden"> · {cert.date}</span>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3 font-mono-tech text-[11px]">
                  {cert.verifyUrl && (
                    <a
                      href={cert.verifyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-0.5 transition-opacity hover:opacity-70"
                      style={{ color: "var(--text)" }}
                    >
                      Verify <ArrowUpRight className="h-3 w-3" />
                    </a>
                  )}
                  {cert.pdfUrl && (
                    <a
                      href={cert.pdfUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-0.5 transition-opacity hover:opacity-70"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      PDF <ArrowUpRight className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Background & Stack */}
        <section id="background" className="py-16 sm:py-20">
          <div className="grid gap-14 md:grid-cols-2">
            {/* Left: Education & Training */}
            <div className="space-y-10">
              <div>
                <h2 className="mb-5 text-sm font-medium tracking-tight">Education</h2>
                <div className="space-y-5">
                  {EDUCATION.map((edu) => (
                    <div key={edu.school + edu.degree}>
                      <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                        <h3 className="text-[14px] font-medium leading-snug">{edu.school}</h3>
                        <span className="shrink-0 whitespace-nowrap font-mono-tech text-[10.5px]" style={{ color: "var(--text-muted)" }}>
                          {edu.period}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[13px]" style={{ color: "var(--text-secondary)" }}>
                        {edu.degree} · <span className="whitespace-nowrap">{edu.score}</span>
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="mb-5 text-sm font-medium tracking-tight">Training &amp; Leadership</h2>
                <div className="space-y-5">
                  <div>
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="text-[14px] font-medium">{TRAINING.title}</h3>
                      <span className="shrink-0 font-mono-tech text-[10.5px]" style={{ color: "var(--text-muted)" }}>
                        {TRAINING.period}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[13px]" style={{ color: "var(--text-secondary)" }}>
                      {TRAINING.org}
                    </p>
                    <a
                      href={TRAINING.pdfUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 font-mono-tech text-[11px] hover:opacity-70"
                      style={{ color: "var(--text)" }}
                    >
                      Certificate PDF <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </div>

                  {ACHIEVEMENTS.map((ach) => (
                    <div key={ach.title}>
                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="text-[14px] font-medium">{ach.title}</h3>
                        <span className="shrink-0 font-mono-tech text-[10.5px]" style={{ color: "var(--text-muted)" }}>
                          {ach.period}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[13px]" style={{ color: "var(--text-secondary)" }}>
                        {ach.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Technical Stack */}
            <div>
              <h2 className="mb-5 text-sm font-medium tracking-tight">Technical Stack</h2>
              <div className="border-t" style={{ borderColor: "var(--border)" }}>
                {SKILL_GROUPS.map((group) => (
                  <div
                    key={group.title}
                    className="grid grid-cols-[120px_1fr] gap-4 border-b py-4"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <span className="font-mono-tech text-[11px] uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>
                      {group.title}
                    </span>
                    <span className="text-[13px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                      {group.items.join(" · ")}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-10">
                <h2 className="mb-3 text-sm font-medium tracking-tight">Contact</h2>
                <p className="text-[13px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  Direct email or phone works best. Press{" "}
                  <kbd
                    className="rounded border px-1.5 py-0.5 font-mono-tech text-[10.5px]"
                    style={{ borderColor: "var(--border)", color: "var(--text)" }}
                  >
                    ⌘K
                  </kbd>{" "}
                  anywhere for quick navigation.
                </p>
                <div className="mt-4 flex flex-wrap gap-4 font-mono-tech text-[12px]">
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="inline-flex items-center gap-1.5 underline underline-offset-4 hover:opacity-70"
                  >
                    {copied ? "Copied ✓" : PROFILE.email}
                  </button>
                  <a href={PROFILE.phoneHref} className="underline underline-offset-4 hover:opacity-70" style={{ color: "var(--text-secondary)" }}>
                    {PROFILE.phone}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t py-8" style={{ borderColor: "var(--border)" }}>
        <div
          className="mx-auto flex max-w-4xl flex-col items-start justify-between gap-3 px-5 font-mono-tech text-[11px] sm:flex-row sm:items-center sm:px-8"
          style={{ color: "var(--text-muted)" }}
        >
          <span>© 2026 Abhishek Kumar</span>
          <div className="flex items-center gap-5">
            <a href={PROFILE.github} target="_blank" rel="noreferrer" className="hover:opacity-80">GitHub</a>
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="hover:opacity-80">LinkedIn</a>
            <a href={PROFILE.resumePdf} target="_blank" rel="noreferrer" className="hover:opacity-80">Resume</a>
            <button type="button" onClick={() => setCmdOpen(true)} className="hover:opacity-80">⌘K</button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
