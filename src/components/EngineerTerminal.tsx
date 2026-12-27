import { Terminal } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PROFILE } from "../data/portfolio";

interface EngineerTerminalProps {
  onToggleTheme: () => void;
  onCopyEmail: () => void;
}

interface LogLine {
  cmd: string;
  out: string[];
}

const COMMAND_CHIPS = ["whoami", "projects", "stack", "contact", "theme", "clear"];

export function EngineerTerminal({ onToggleTheme, onCopyEmail }: EngineerTerminalProps) {
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<LogLine[]>([
    {
      cmd: "whoami",
      out: [
        "abhishek-kumar — B.Tech CSE (AI & ML), LPU Jalandhar",
        "focus: debiased ML · multilingual NLP · offline browser extensions · full-stack web",
      ],
    },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [history]);

  const runCmd = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    if (cmd === "clear") {
      setHistory([]);
      setInput("");
      return;
    }

    let out: string[] = [];
    if (cmd === "help") {
      out = ["commands: whoami · projects · stack · contact · resume · theme · clear"];
    } else if (cmd === "whoami") {
      out = [
        "abhishek-kumar — AI/ML Engineer & Applied NLP builder",
        "location: Jalandhar, Punjab, India  |  degree: B.Tech CSE (AI & ML)",
      ];
    } else if (cmd === "projects") {
      out = [
        "01  Fake Profile Detection  → 0.9947 CV F1 · Streamlit + 250-tree JS MV3",
        "02  Smart City Feedback NLP → EN/Hinglish/Hindi · P1–P4 SLA · NMF + LLM",
        "03  Law Guide India         → 10+ legal categories · Vercel Edge",
      ];
    } else if (cmd === "stack") {
      out = [
        "ml/nlp : Python, scikit-learn, Pandas, NumPy, NLTK, TF-IDF/NMF, Explainable AI",
        "web/ops: React, TypeScript, Streamlit, Chrome MV3, pytest, GitHub Actions",
      ];
    } else if (cmd === "contact") {
      onCopyEmail();
      out = [
        `email  : ${PROFILE.email} (copied to clipboard ✓)`,
        `phone  : ${PROFILE.phone}`,
        `github : github.com/AbhishekPatel9305`,
      ];
    } else if (cmd === "resume") {
      window.open(PROFILE.resumePdf, "_blank", "noreferrer");
      out = ["opening /assets/resume.pdf in new tab..."];
    } else if (cmd === "theme") {
      onToggleTheme();
      out = ["toggled theme mode ✓"];
    } else {
      out = [`command not found: ${cmd} — try 'help'`];
    }

    setHistory((prev) => [...prev.slice(-6), { cmd, out }]);
    setInput("");
  };

  return (
    <div className="bento-card flex h-full flex-col rounded-2xl">
      <div
        className="flex items-center justify-between border-b px-4 py-2.5"
        style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-elevated)" }}
      >
        <div className="flex items-center gap-2 font-mono-tech text-[11px]" style={{ color: "var(--text-secondary)" }}>
          <Terminal className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
          <span>abhishek@lab:~</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "var(--border-strong)" }} />
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "var(--border-strong)" }} />
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "var(--accent)" }} />
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex-1 space-y-3 overflow-y-auto p-4 font-mono-tech text-[11.5px] leading-relaxed"
        style={{ minHeight: "180px", maxHeight: "230px" }}
      >
        {history.length === 0 && (
          <div style={{ color: "var(--text-muted)" }}>
            Type <span style={{ color: "var(--accent)" }}>help</span> or tap a command below.
          </div>
        )}
        {history.map((entry, idx) => (
          <div key={idx} className="space-y-1">
            <div>
              <span style={{ color: "var(--accent)" }}>$</span>{" "}
              <span style={{ color: "var(--text)" }}>{entry.cmd}</span>
            </div>
            {entry.out.map((line, i) => (
              <div key={i} className="pl-3.5" style={{ color: "var(--text-secondary)" }}>
                {line}
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="border-t px-4 py-2.5" style={{ borderColor: "var(--border)" }}>
        <div className="no-scrollbar mb-2.5 flex gap-1.5 overflow-x-auto">
          {COMMAND_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => runCmd(chip)}
              className="btn-outline shrink-0 rounded px-2 py-0.5 font-mono-tech text-[10px]"
            >
              {chip}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runCmd(input);
          }}
          className="flex items-center gap-2 font-mono-tech text-[12px]"
        >
          <span style={{ color: "var(--accent)" }}>$</span>
          <input
            id="terminal-input"
            name="terminal-input"
            type="text"
            autoComplete="off"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="type 'help' + enter"
            className="w-full bg-transparent outline-none"
            style={{ color: "var(--text)" }}
          />
        </form>
      </div>
    </div>
  );
}
