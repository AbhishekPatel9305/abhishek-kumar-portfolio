import { Activity, ArrowUpRight, ShieldAlert, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";

const PROFILE_PRESETS = [
  { label: "Bot / Spam", posts: 2, followers: 14, following: 1850, hasBio: false, ageDays: 12 },
  { label: "Normal User", posts: 142, followers: 480, following: 310, hasBio: true, ageDays: 920 },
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
  {
    lang: "English",
    text: "Thank you to the sanitation team for clearing the garbage bin on time this week",
  },
];

function computeRisk(posts: number, followers: number, following: number, hasBio: boolean, ageDays: number) {
  const ratio = followers / Math.max(following, 1);
  const density = posts / Math.max(ageDays / 30, 1);
  const factors: Array<{ label: string; impact: string; level: "high" | "ok" | "warn" }> = [];
  let score = 14;

  if (following > 400 && ratio < 0.08) {
    score += 42;
    factors.push({ label: "Follow skew", impact: `${ratio.toFixed(2)} ratio`, level: "high" });
  } else if (ratio < 0.25 && following > 100) {
    score += 20;
    factors.push({ label: "Low ratio", impact: `${ratio.toFixed(2)} ratio`, level: "warn" });
  } else {
    factors.push({ label: "Graph ratio", impact: `${ratio.toFixed(2)} ratio`, level: "ok" });
  }

  if (posts <= 5 && following > 200) {
    score += 22;
    factors.push({ label: "Low posts", impact: `${posts} posts`, level: "high" });
  } else if (density < 0.5 && ageDays > 180) {
    score += 9;
    factors.push({ label: "Sparse posts", impact: `${density.toFixed(1)}/mo`, level: "warn" });
  } else {
    factors.push({ label: "Activity", impact: `${density.toFixed(1)}/mo`, level: "ok" });
  }

  if (!hasBio) {
    score += 12;
    factors.push({ label: "Profile bio", impact: "Missing", level: "warn" });
  }

  if (ageDays < 45) {
    score += 11;
    factors.push({ label: "New account", impact: `${ageDays}d old`, level: "warn" });
  } else {
    factors.push({ label: "Account age", impact: `${ageDays}d old`, level: "ok" });
  }

  const clamped = Math.max(2, Math.min(99, Math.round(score)));
  const verdict = clamped >= 65 ? "High Risk" : clamped >= 35 ? "Review" : "Authentic";
  return { score: clamped, verdict, ratio, factors };
}

function analyzeCivicText(input: string) {
  const lower = input.toLowerCase();

  const negations = ["cannot", "can't", "not", "no ", "nahi", "nhi", "never", "बंद", "नहीं"];
  const negatives = [
    "leakage", "broken", "dark", "garbage", "pothole", "blocked", "unbearable",
    "danger", "unsafe", "paani nahi", "गड्ढा", "लटक", "तुरंत", "खराब", "safely",
  ];
  const positives = ["thank", "great", "clean", "cleared", "resolved", "good", "appreciate", "धन्यवाद"];

  const matchedNeg: string[] = [];
  let negScore = 0;
  for (const w of negatives) {
    if (lower.includes(w)) {
      if (w === "safely" && !negations.some((n) => lower.includes(n))) continue;
      matchedNeg.push(w.trim());
      negScore += 1;
    }
  }
  const hasNegation = negations.some((n) => lower.includes(n));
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

  return {
    sentiment,
    hasNegation,
    department,
    sla,
    tokens: sentiment === "Positive" ? posHits : matchedNeg,
  };
}

export function LiveModelSandbox() {
  const [tab, setTab] = useState<"ml" | "nlp">("ml");

  // Fake Profile interactive state
  const [posts, setPosts] = useState(2);
  const [followers, setFollowers] = useState(14);
  const [following, setFollowing] = useState(1850);
  const [ageDays, setAgeDays] = useState(12);
  const [hasBio, setHasBio] = useState(false);

  // Civic NLP interactive state
  const [text, setText] = useState(NLP_SAMPLES[0].text);

  const mlResult = useMemo(
    () => computeRisk(posts, followers, following, hasBio, ageDays),
    [posts, followers, following, hasBio, ageDays],
  );

  const nlpResult = useMemo(() => analyzeCivicText(text), [text]);

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - mlResult.score / 100);
  const gaugeColor =
    mlResult.score >= 65
      ? "var(--danger)"
      : mlResult.score >= 35
        ? "var(--accent)"
        : "var(--signal)";

  return (
    <div className="bento-card rounded-2xl p-5 sm:p-7">
      <div className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-center sm:justify-between" style={{ borderColor: "var(--border)" }}>
        <div>
          <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider" style={{ color: "var(--accent)" }}>
            <Sparkles className="h-3.5 w-3.5" />
            <span>Interactive Inference Lab</span>
          </div>
          <h3 className="font-display mt-1 text-lg font-semibold tracking-tight sm:text-xl">
            Test both flagship systems directly in your browser
          </h3>
        </div>

        <div className="flex shrink-0 gap-1.5 rounded-lg p-1" style={{ backgroundColor: "var(--bg-elevated)", border: "1px solid var(--border)" }}>
          <button
            type="button"
            onClick={() => setTab("ml")}
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-mono-tech text-[11px] font-medium transition-colors"
            style={{
              backgroundColor: tab === "ml" ? "var(--accent)" : "transparent",
              color: tab === "ml" ? "var(--accent-text)" : "var(--text-secondary)",
            }}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>Profile Risk</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("nlp")}
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-mono-tech text-[11px] font-medium transition-colors"
            style={{
              backgroundColor: tab === "nlp" ? "var(--accent)" : "transparent",
              color: tab === "nlp" ? "var(--accent-text)" : "var(--text-secondary)",
            }}
          >
            <Activity className="h-3.5 w-3.5" />
            <span>Civic NLP</span>
          </button>
        </div>
      </div>

      {tab === "ml" ? (
        <div className="mt-6 grid min-w-0 gap-7 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.95fr)]">
          {/* Controls */}
          <div className="min-w-0 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-tech text-[10.5px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                Presets:
              </span>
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
                  className="btn-outline rounded-md px-2.5 py-1 font-mono-tech text-[11px]"
                >
                  {p.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setHasBio((b) => !b)}
                className="rounded-md border px-2.5 py-1 font-mono-tech text-[11px] transition-colors"
                style={{
                  borderColor: hasBio ? "var(--signal)" : "var(--border)",
                  color: hasBio ? "var(--signal)" : "var(--text-muted)",
                  backgroundColor: "transparent",
                }}
              >
                Bio: {hasBio ? "Present" : "Missing"}
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-2">
                <div className="flex justify-between font-mono-tech text-[11px]">
                  <span style={{ color: "var(--text-secondary)" }}>Posts</span>
                  <span>{posts}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={600}
                  value={posts}
                  onChange={(e) => setPosts(Number(e.target.value))}
                  className="eng-slider"
                />
              </label>

              <label className="block space-y-2">
                <div className="flex justify-between font-mono-tech text-[11px]">
                  <span style={{ color: "var(--text-secondary)" }}>Account Age</span>
                  <span>{ageDays} days</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={2000}
                  value={ageDays}
                  onChange={(e) => setAgeDays(Number(e.target.value))}
                  className="eng-slider"
                />
              </label>

              <label className="block space-y-2">
                <div className="flex justify-between font-mono-tech text-[11px]">
                  <span style={{ color: "var(--text-secondary)" }}>Followers</span>
                  <span>{followers.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={5000}
                  step={10}
                  value={Math.min(followers, 5000)}
                  onChange={(e) => setFollowers(Number(e.target.value))}
                  className="eng-slider"
                />
              </label>

              <label className="block space-y-2">
                <div className="flex justify-between font-mono-tech text-[11px]">
                  <span style={{ color: "var(--text-secondary)" }}>Following</span>
                  <span>{following.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={3000}
                  step={10}
                  value={following}
                  onChange={(e) => setFollowing(Number(e.target.value))}
                  className="eng-slider"
                />
              </label>
            </div>

            <p className="font-mono-tech text-[10.5px] leading-relaxed" style={{ color: "var(--text-muted)" }}>
              * Lightweight client-side heuristic preview. Full 250-tree Random Forest (0.9947 CV F1) runs live on Streamlit &amp; offline Chrome MV3 extension.
            </p>
          </div>

          {/* Live Radial Output */}
          <div
            className="flex min-w-0 flex-col justify-between gap-4 rounded-xl border p-4"
            style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border)" }}
          >
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:gap-5">
              <div className="relative h-[116px] w-[116px] shrink-0">
                <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r={radius}
                    fill="none"
                    stroke="var(--border-strong)"
                    strokeWidth="9"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r={radius}
                    fill="none"
                    stroke={gaugeColor}
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    style={{ transition: "stroke-dashoffset 280ms cubic-bezier(0.22,1,0.36,1), stroke 220ms ease" }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono-tech text-2xl font-semibold">{mlResult.score}%</span>
                  <span className="font-mono-tech text-[9.5px] uppercase tracking-wider" style={{ color: gaugeColor }}>
                    {mlResult.verdict}
                  </span>
                </div>
              </div>

              <div className="w-full min-w-0 flex-1 space-y-2">
                {mlResult.factors.slice(0, 4).map((f) => (
                  <div key={f.label} className="flex items-center justify-between gap-2 font-mono-tech text-[11px]">
                    <span className="whitespace-nowrap" style={{ color: "var(--text-secondary)" }}>{f.label}</span>
                    <span
                      className="shrink-0 whitespace-nowrap"
                      style={{
                        color:
                          f.level === "high"
                            ? "var(--danger)"
                            : f.level === "warn"
                              ? "var(--accent)"
                              : "var(--signal)",
                      }}
                    >
                      {f.impact}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <a
              href="https://fake-profile-detection-using-m-krudhceug2t9vqbvb9uebu.streamlit.app/"
              target="_blank"
              rel="noreferrer"
              className="btn-outline inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 font-mono-tech text-[11px] font-medium"
            >
              Launch 250-tree RF App <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.95fr)]">
          <div className="min-w-0 space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {NLP_SAMPLES.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setText(sample.text)}
                  className="btn-outline rounded-md px-2.5 py-1 font-mono-tech text-[10.5px]"
                >
                  {sample.lang} #{idx + 1}
                </button>
              ))}
            </div>

            <textarea
              id="nlp-sandbox-input"
              name="nlp-sandbox-input"
              rows={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type a complaint in English, Hinglish, or Hindi..."
              className="w-full rounded-xl border p-3.5 text-sm leading-relaxed outline-none transition-colors focus:border-[var(--accent)]"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--border)",
                color: "var(--text)",
              }}
            />

            <p className="font-mono-tech text-[10.5px]" style={{ color: "var(--text-muted)" }}>
              * Client-side triage preview. Full TF-IDF/NMF clustering + BYOK Gemini/OpenAI briefing runs live on Streamlit.
            </p>
          </div>

          <div
            className="flex flex-col justify-between gap-4 rounded-xl border p-4"
            style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border)" }}
          >
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border p-3" style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}>
                <div className="font-mono-tech text-[9.5px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                  Sentiment
                </div>
                <div
                  className="mt-1 font-mono-tech text-sm font-semibold"
                  style={{
                    color:
                      nlpResult.sentiment === "Negative"
                        ? "var(--danger)"
                        : nlpResult.sentiment === "Positive"
                          ? "var(--signal)"
                          : "var(--text)",
                  }}
                >
                  {nlpResult.sentiment}
                </div>
              </div>

              <div className="rounded-lg border p-3" style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}>
                <div className="font-mono-tech text-[9.5px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                  Priority SLA
                </div>
                <div className="mt-1 font-mono-tech text-sm font-semibold" style={{ color: "var(--accent)" }}>
                  {nlpResult.sla}
                </div>
              </div>

              <div className="col-span-2 rounded-lg border p-3" style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}>
                <div className="font-mono-tech text-[9.5px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                  Department &amp; Signal Tokens
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <span className="font-mono-tech text-xs font-medium">{nlpResult.department}</span>
                  {nlpResult.hasNegation && (
                    <span className="rounded px-1.5 py-0.5 font-mono-tech text-[9.5px]" style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent)" }}>
                      negation-aware
                    </span>
                  )}
                  {nlpResult.tokens.slice(0, 4).map((tok) => (
                    <span
                      key={tok}
                      className="rounded border px-1.5 py-0.5 font-mono-tech text-[10px]"
                      style={{ borderColor: "var(--border-strong)", color: "var(--text-secondary)" }}
                    >
                      {tok}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <a
              href="https://public-feedback-analysis-system-for-smart-co74qyjmthl4hehefmzc.streamlit.app/"
              target="_blank"
              rel="noreferrer"
              className="btn-outline inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 font-mono-tech text-[11px] font-medium"
            >
              Launch Civic NLP App <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
