import { useEffect, useRef } from "react";

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    document.body.classList.add("has-custom-cursor");

    let tx = window.innerWidth * 0.5;
    let ty = window.innerHeight * 0.5;
    let rx = tx;
    let ry = ty;
    let expanded = false;
    let shown = false;
    let rafId = 0;

    const setVisibility = (visible: boolean) => {
      const opacity = visible ? "1" : "0";
      dot.style.opacity = opacity;
      ring.style.opacity = opacity;
    };

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!shown) {
        shown = true;
        rx = tx;
        ry = ty;
        setVisibility(true);
      }
      dot.style.transform = `translate3d(${tx}px, ${ty}px, 0) translate(-50%, -50%)`;

      const target = e.target as HTMLElement | null;
      const interactive = Boolean(target?.closest("a, button, [data-cursor], input, textarea"));
      if (interactive !== expanded) {
        expanded = interactive;
        ring.style.width = expanded ? "48px" : "28px";
        ring.style.height = expanded ? "48px" : "28px";
        ring.style.borderColor = expanded ? "rgba(255, 77, 0, 0.9)" : "rgba(242, 240, 235, 0.45)";
        dot.style.transform = `translate3d(${tx}px, ${ty}px, 0) translate(-50%, -50%) scale(${expanded ? 0.5 : 1})`;
      }
    };

    const onLeave = () => {
      shown = false;
      setVisibility(false);
    };

    const tick = () => {
      rx += (tx - rx) * 0.16;
      ry += (ty - ry) * 0.16;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      document.body.classList.remove("has-custom-cursor");
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[80] h-1.5 w-1.5 rounded-full opacity-0 transition-opacity duration-200"
        style={{ backgroundColor: "var(--accent)", willChange: "transform" }}
      />
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[79] h-7 w-7 rounded-full border opacity-0 transition-[width,height,border-color,opacity] duration-200"
        style={{
          borderColor: "rgba(242, 240, 235, 0.45)",
          mixBlendMode: "difference",
          willChange: "transform",
        }}
      />
    </>
  );
}
