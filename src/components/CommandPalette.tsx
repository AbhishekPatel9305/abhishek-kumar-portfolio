import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Moon,
  Search,
  Sparkles,
  Sun,
  Terminal,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { FEATURED_PROJECTS, PROFILE } from "../data/portfolio";

interface CommandAction {
  id: string;
  group: string;
  label: string;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onToggleTheme: () => void;
  onCopyEmail: () => void;
  onToggleFx: () => void;
  fxEnabled: boolean;
  emailCopied: boolean;
  theme: "dark" | "light";
}

export function CommandPalette({
  open,
  onClose,
  onToggleTheme,
  onCopyEmail,
  onToggleFx,
  fxEnabled,
  emailCopied,
  theme,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const actions = useMemo<CommandAction[]>(
    () => [
      {
        id: "lab",
        group: "Navigate",
        label: "Go to Interactive Inference Lab",
        run: () => {
          document.getElementById("lab")?.scrollIntoView({ behavior: "smooth" });
          onClose();
        },
      },
      {
        id: "work",
        group: "Navigate",
        label: "Go to Selected Systems",
        run: () => {
          document.getElementById("work")?.scrollIntoView({ behavior: "smooth" });
          onClose();
        },
      },
      {
        id: "certs",
        group: "Navigate",
        label: "Go to Certifications (10)",
        run: () => {
          document.getElementById("certifications")?.scrollIntoView({ behavior: "smooth" });
          onClose();
        },
      },
      {
        id: "about",
        group: "Navigate",
        label: "Go to Background & Stack",
        run: () => {
          document.getElementById("background")?.scrollIntoView({ behavior: "smooth" });
          onClose();
        },
      },
      ...FEATURED_PROJECTS.filter((p) => p.live).map((proj, idx) => ({
        id: `proj-${idx}`,
        group: "Live Apps",
        label: `Launch ${proj.title}`,
        run: () => {
          window.open(proj.live, "_blank", "noreferrer");
          onClose();
        },
      })),
      {
        id: "copy-email",
        group: "Actions",
        label: emailCopied ? "Email copied to clipboard" : `Copy email (${PROFILE.email})`,
        run: () => {
          onCopyEmail();
          onClose();
        },
      },
      {
        id: "resume",
        group: "Actions",
        label: "Open Resume PDF",
        run: () => {
          window.open(PROFILE.resumePdf, "_blank", "noreferrer");
          onClose();
        },
      },
      {
        id: "fx",
        group: "Actions",
        label: `Turn neural canvas FX ${fxEnabled ? "off" : "on"}`,
        run: () => {
          onToggleFx();
          onClose();
        },
      },
      {
        id: "theme",
        group: "Actions",
        label: `Switch theme to ${theme === "dark" ? "Drafting Vellum (Light)" : "Carbon Amber (Dark)"}`,
        run: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: "github",
        group: "Links",
        label: "GitHub (@AbhishekPatel9305)",
        run: () => {
          window.open(PROFILE.github, "_blank", "noreferrer");
          onClose();
        },
      },
      {
        id: "linkedin",
        group: "Links",
        label: "LinkedIn (in/abhishekkumar9305)",
        run: () => {
          window.open(PROFILE.linkedin, "_blank", "noreferrer");
          onClose();
        },
      },
    ],
    [emailCopied, fxEnabled, onClose, onCopyEmail, onToggleFx, onToggleTheme, theme],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) || a.group.toLowerCase().includes(q),
    );
  }, [actions, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIdx(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIdx((i) =>
          filtered.length ? (i - 1 + filtered.length) % filtered.length : 0,
        );
      } else if (e.key === "Enter" && filtered[activeIdx]) {
        e.preventDefault();
        filtered[activeIdx].run();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIdx, filtered, onClose, open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
      style={{ backgroundColor: "rgba(6, 9, 13, 0.68)", backdropFilter: "blur(6px)" }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl shadow-2xl"
        style={{
          backgroundColor: "var(--surface)",
          border: "1px solid var(--border-strong)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center gap-3 px-4 py-3.5"
          style={{ borderBottom: "1px solid var(--border)" }}
        >
          <Search className="h-4 w-4 shrink-0" style={{ color: "var(--accent)" }} />
          <input
            ref={inputRef}
            id="command-palette-search"
            name="command-palette-search"
            type="text"
            autoComplete="off"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            placeholder="Jump to lab, launch live app, copy email, switch theme..."
            className="w-full bg-transparent text-sm outline-none"
            style={{ color: "var(--text)" }}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="rounded-md p-1 transition-colors hover:bg-[var(--surface-hover)]"
            style={{ color: "var(--text-muted)" }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="px-3 py-8 text-center font-mono-tech text-xs" style={{ color: "var(--text-muted)" }}>
              No matching commands.
            </p>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={item.run}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors"
                  style={{
                    backgroundColor: active ? "var(--accent-soft)" : "transparent",
                    color: "var(--text)",
                  }}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    {item.id === "copy-email" &&
                      (emailCopied ? (
                        <Check className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--signal)" }} />
                      ) : (
                        <Copy className="h-3.5 w-3.5 shrink-0" style={{ color: active ? "var(--accent)" : "var(--text-muted)" }} />
                      ))}
                    {item.id === "resume" && (
                      <Download className="h-3.5 w-3.5 shrink-0" style={{ color: active ? "var(--accent)" : "var(--text-muted)" }} />
                    )}
                    {item.id === "theme" &&
                      (theme === "dark" ? (
                        <Sun className="h-3.5 w-3.5 shrink-0" style={{ color: active ? "var(--accent)" : "var(--text-muted)" }} />
                      ) : (
                        <Moon className="h-3.5 w-3.5 shrink-0" style={{ color: active ? "var(--accent)" : "var(--text-muted)" }} />
                      ))}
                    {item.id === "fx" && (
                      <Sparkles className="h-3.5 w-3.5 shrink-0" style={{ color: active ? "var(--accent)" : "var(--text-muted)" }} />
                    )}
                    {item.id === "lab" && (
                      <Terminal className="h-3.5 w-3.5 shrink-0" style={{ color: active ? "var(--accent)" : "var(--text-muted)" }} />
                    )}
                    {!["copy-email", "resume", "theme", "fx", "lab"].includes(item.id) && (
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" style={{ color: active ? "var(--accent)" : "var(--text-muted)" }} />
                    )}
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span
                    className="shrink-0 font-mono-tech text-[10px] uppercase tracking-wider"
                    style={{ color: active ? "var(--accent)" : "var(--text-muted)" }}
                  >
                    {item.group}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div
          className="flex items-center justify-between px-4 py-2 font-mono-tech text-[10.5px]"
          style={{
            borderTop: "1px solid var(--border)",
            color: "var(--text-muted)",
            backgroundColor: "var(--bg-elevated)",
          }}
        >
          <span>↑↓ navigate · ↵ run</span>
          <span>esc close</span>
        </div>
      </div>
    </div>
  );
}
