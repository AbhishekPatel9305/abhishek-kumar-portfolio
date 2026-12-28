import { ArrowUpRight, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

export type DemoKind = "fraud" | "nlp" | null;

const PROFILE_PRESETS = [
  { label: "Bot", posts: 2, followers: 14, following: 1850, hasBio: false, ageDays: 12 },
  { label: "Regular", posts: 142, followers: 480, following: 310, hasBio: true, ageDays: 920 },
  { label: "Creator", posts: 420, followers: 18400, following: 260, hasBio: true, ageDays: 1650 },
];

const NLP_SAMPLES = [
  {
    lang: "Hinglish",
    text: "Sector 14 me 3 din se paani nahi aa raha hai, pipeline leakage unbearable ho gaya hai",
  },
  {
    lang: "English",
    text: "Children cannot play safely in the park because broken streetlights leave the area completely dark",
  },
  {
    lang: "Hindi",
    text: "मुख्य सड़क पर बहुत बड़ा गड्ढा है और बिजली का तार लटक रहा है, तुरंत ठीक कराएं",
  },
];

function computeRisk(posts: number, followers: number, following: number, hasBio: boolean, ageDays: number) {
  const ratio = followers / Math.max(following, 1);
  const density = posts / Math.max(ageDays / 30, 1);
  const reasons: string[] = [];
  let score = 14;

  if (following > 400 && ratio < 0.08) {
    score += 42;
    reasons.push(`Follow skew (${ratio.toFixed(2)} ratio)`);
  } else if (ratio < 0.25 && following > 100) {
    score += 20;
    reasons.push(`Low ratio (${ratio.toFixed(2)})`);
  } else {
    reasons.push(`Healthy ratio (${ratio.toFixed(2)})`);
  }

  if (posts <= 5 && following > 200) {
    score += 22;
    reasons.push(`Very low posts (${posts})`);
  } else if (density < 0.5 && ageDays > 180) {
    score += 9;
    reasons.push(`Sparse activity (${density.toFixed(1)}/mo)`);
  }

  if (!hasBio) {
    score += 12;
    reasons.push("Missing bio");
  }

  if (ageDays < 45) {
    score += 11;
    reasons.push(`New account (${ageDays}d)`);
  }

  const clamped = Math.max(2, Math.min(99, Math.round(score)));
  const verdict = clamped >= 65 ? "Likely Fake" : clamped >= 35 ? "Needs Review" : "Authentic";
  return { score: clamped, verdict, reasons };
}

function analyzeCivicText(input: string) {
  const lower = input.toLowerCase();
  const negations = ["cannot", "can't", "not", "no ", "nahi", "nhi", "never", "बंद", "नहीं"];
  const negatives = [
    "leakage", "broken", "dark", "garbage", "pothole", "blocked", "unbearable",
    "danger", "unsafe", "paani nahi", "गड्ढा", "लटक", "तुरंत", "खराब", "safely",
  ];
  const positives = ["thank", "great", "clean", "cleared", "resolved", "good", "appreciate", "धन्यवाद"];

  let negScore = 0;
  for (const w of negatives) {
    if (lower.includes(w)) {
      if (w === "safely" && !negations.some((n) => lower.includes(n))) continue;
      negScore += 1;
    }
  }
  const isBenignNo = /\bno\s+(problem|problems|issue|issues|complaint|complaints|worries|trouble)\b/.test(lower);
  const hasNegation = negations.some((n) => lower.includes(n)) && !isBenignNo;
  const posHits = positives.filter((w) => lower.includes(w));

  let sentiment: "Negative" | "Positive" | "Neutral" = "Neutral";
  if (negScore > 0 || (hasNegation && posHits.length > 0)) sentiment = "Negative";
  else if (posHits.length > 0) sentiment = "Positive";

  let department = "General Civic";
  let sla = "P4 · 72h";
  if (/water|paani|pipeline|sewage|drain|पानी|पाइप/.test(lower)) {
    department = "Water & Sewerage";
    sla = /leakage|nahi|overflow|sewage/.test(lower) ? "P1 · 4h" : "P2 · 12h";
  } else if (/electric|light|streetlight|wire|power|बिजली|तार/.test(lower)) {
    department = "Electricity";
    sla = /wire|danger|unsafe|dark|तार|लटक/.test(lower) ? "P1 · 4h" : "P2 · 12h";
  } else if (/road|pothole|traffic|गड्ढा|सड़क/.test(lower)) {
    department = "Roads & Public Works";
    sla = /accident|big|बड़ा|तुरंत/.test(lower) ? "P2 · 12h" : "P3 · 24h";
  } else if (/garbage|sanitation|waste|trash|कचरा/.test(lower)) {
    department = "Sanitation";
    sla = sentiment === "Positive" ? "Closed / Praise" : "P3 · 24h";
  } else if (/park|safety|play|crime/.test(lower)) {
    department = "Parks & Safety";
    sla = sentiment === "Negative" ? "P2 · 12h" : "P4 · 72h";
  }

  return { sentiment, department, sla, hasNegation };
}

interface LiveDemoModalProps {
  demo: DemoKind;
  onClose: () => void;
}

export function LiveDemoModal({ demo, onClose }: LiveDemoModalProps) {
  const [posts, setPosts] = useState(2);
  const [followers, setFollowers] = useState(14);
  const [following, setFollowing] = useState(1850);
  const [hasBio, setHasBio] = useState(false);
  const [ageDays, setAgeDays] = useState(12);
  const [text, setText] = useState(NLP_SAMPLES[0].text);

  useEffect(() => {
    if (!demo) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [demo, onClose]);

  const risk = useMemo(
    () => computeRisk(posts, followers, following, hasBio, ageDays),
    [posts, followers, following, hasBio, ageDays],
  );
  const nlp = useMemo(() => analyzeCivicText(text), [text]);

  if (!demo) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6"
      style={{ backgroundColor: "rgba(7, 7, 9, 0.82)", backdropFilter: "blur(8px)" }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={demo === "fraud" ? "Fake Profile Detection Demo" : "Smart City NLP Demo"}
    >
      <div
        className="modal-panel relative max-h-[90svh] w-full max-w-2xl overflow-y-auto rounded-2xl border p-6 sm:p-8"
        style={{ backgroundColor: "var(--surface)", borderColor: "var(--line-strong)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b pb-5" style={{ borderColor: "var(--line)" }}>
          <div>
            <p className="font-mono-meta text-[11px] uppercase tracking-[0.14em]" style={{ color: "var(--accent)" }}>
              Interactive preview
            </p>
            <h3 className="font-display mt-1 text-2xl font-bold tracking-tight">
              {demo === "fraud" ? "Fake Profile Detection" : "Smart City Feedback NLP"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close demo"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors hover:border-[var(--accent)]"
            style={{ borderColor: "var(--line-strong)", color: "var(--ink-2)" }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {demo === "fraud" ? (
          <div className="mt-6 space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              {PROFILE_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setPosts(p.posts);
                    setFollowers(p.followers);
                    setFollowing(p.following);
                    setHasBio(p.hasBio);
                    setAgeDays(p.ageDays);
                  }}
                  className="rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors hover:border-[var(--accent)]"
                  style={{ borderColor: "var(--line-strong)", color: "var(--ink)" }}
                >
                  {p.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setHasBio((b) => !b)}
                className="ml-auto rounded-full border px-3.5 py-1.5 font-mono-meta text-[11px] transition-colors"
                style={{
                  borderColor: hasBio ? "var(--ok)" : "var(--line-strong)",
                  color: hasBio ? "var(--ok)" : "var(--ink-2)",
                }}
              >
                Bio: {hasBio ? "Yes" : "No"}
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-xs" style={{ color: "var(--ink-2)" }}>
                <div className="flex justify-between">
                  <span>Posts</span>
                  <span className="font-mono-meta" style={{ color: "var(--ink)" }}>{posts}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={500}
                  value={posts}
                  onChange={(e) => setPosts(Number(e.target.value))}
                  className="clean-slider"
                />
              </label>

              <label className="space-y-2 text-xs" style={{ color: "var(--ink-2)" }}>
                <div className="flex justify-between">
                  <span>Followers</span>
                  <span className="font-mono-meta" style={{ color: "var(--ink)" }}>{followers.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={20000}
                  step={10}
                  value={followers}
                  onChange={(e) => setFollowers(Number(e.target.value))}
                  className="clean-slider"
                />
              </label>

              <label className="space-y-2 text-xs" style={{ color: "var(--ink-2)" }}>
                <div className="flex justify-between">
                  <span>Following</span>
                  <span className="font-mono-meta" style={{ color: "var(--ink)" }}>{following.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={5000}
                  step={10}
                  value={following}
                  onChange={(e) => setFollowing(Number(e.target.value))}
                  className="clean-slider"
                />
              </label>

              <label className="space-y-2 text-xs" style={{ color: "var(--ink-2)" }}>
                <div className="flex justify-between">
                  <span>Account age</span>
                  <span className="font-mono-meta" style={{ color: "var(--ink)" }}>{ageDays}d</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={2000}
                  value={ageDays}
                  onChange={(e) => setAgeDays(Number(e.target.value))}
                  className="clean-slider"
                />
              </label>
            </div>

            <div className="flex flex-col gap-4 rounded-xl border p-5 sm:flex-row sm:items-center sm:justify-between" style={{ backgroundColor: "var(--bg)", borderColor: "var(--line)" }}>
              <div>
                <div className="font-mono-meta text-[11px] uppercase tracking-wider" style={{ color: "var(--ink-3)" }}>
                  Risk estimate
                </div>
                <div className="mt-1 flex items-baseline gap-3">
                  <span className="font-display text-4xl font-bold">{risk.score}%</span>
                  <span
                    className="text-sm font-medium"
                    style={{ color: risk.score >= 65 ? "var(--bad)" : risk.score >= 35 ? "var(--accent)" : "var(--ok)" }}
                  >
                    {risk.verdict}
                  </span>
                </div>
                <p className="mt-2 text-xs" style={{ color: "var(--ink-2)" }}>
                  {risk.reasons.join(" · ")}
                </p>
              </div>
              <a
                href="https://fake-profile-detection-using-m-krudhceug2t9vqbvb9uebu.streamlit.app/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold transition-opacity hover:opacity-90"
                style={{ backgroundColor: "var(--ink)", color: "var(--bg)" }}
              >
                Full RF App <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            <div className="flex flex-wrap gap-2">
              {NLP_SAMPLES.map((s) => (
                <button
                  key={s.lang}
                  type="button"
                  onClick={() => setText(s.text)}
                  className="rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors hover:border-[var(--accent)]"
                  style={{ borderColor: "var(--line-strong)", color: "var(--ink)" }}
                >
                  {s.lang}
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Write a civic complaint in English, Hinglish, or Hindi..."
              className="w-full rounded-xl border p-4 text-sm leading-relaxed outline-none transition-colors focus:border-[var(--accent)]"
              style={{ backgroundColor: "var(--bg)", borderColor: "var(--line)", color: "var(--ink)" }}
            />

            <div className="flex flex-col gap-4 rounded-xl border p-5 sm:flex-row sm:items-center sm:justify-between" style={{ backgroundColor: "var(--bg)", borderColor: "var(--line)" }}>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                <div>
                  <span className="block font-mono-meta text-[10px] uppercase tracking-wider" style={{ color: "var(--ink-3)" }}>
                    Sentiment
                  </span>
                  <span
                    className="font-semibold"
                    style={{
                      color:
                        nlp.sentiment === "Negative"
                          ? "var(--bad)"
                          : nlp.sentiment === "Positive"
                            ? "var(--ok)"
                            : "var(--ink)",
                    }}
                  >
                    {nlp.sentiment}{nlp.hasNegation ? " (negation)" : ""}
                  </span>
                </div>
                <div>
                  <span className="block font-mono-meta text-[10px] uppercase tracking-wider" style={{ color: "var(--ink-3)" }}>
                    Department
                  </span>
                  <span className="font-semibold">{nlp.department}</span>
                </div>
                <div>
                  <span className="block font-mono-meta text-[10px] uppercase tracking-wider" style={{ color: "var(--ink-3)" }}>
                    SLA
                  </span>
                  <span className="font-semibold" style={{ color: "var(--accent)" }}>
                    {nlp.sla}
                  </span>
                </div>
              </div>
              <a
                href="https://public-feedback-analysis-system-for-smart-co74qyjmthl4hehefmzc.streamlit.app/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold transition-opacity hover:opacity-90"
                style={{ backgroundColor: "var(--ink)", color: "var(--bg)" }}
              >
                Full NLP App <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
