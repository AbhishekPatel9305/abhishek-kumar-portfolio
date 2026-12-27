import { useEffect, useRef } from "react";

interface LatentCanvasProps {
  enabled: boolean;
  theme: "dark" | "light";
}

interface NodePt {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
}

interface PulseWave {
  x: number;
  y: number;
  r: number;
  alpha: number;
}

export function LatentCanvas({ enabled, theme }: LatentCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let nodes: NodePt[] = [];
    const pulses: PulseWave[] = [];
    const pointer = { x: -9999, y: -9999, active: false };

    const initNodes = () => {
      const targetCount = Math.min(82, Math.max(32, Math.floor((width * height) / 14500)));
      nodes = Array.from({ length: targetCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: 1.4 + Math.random() * 1.9,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initNodes();
    };

    resize();

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active =
        pointer.x >= 0 && pointer.x <= width && pointer.y >= 0 && pointer.y <= height;
    };

    const onLeave = () => {
      pointer.active = false;
    };

    const onClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      if (cx >= 0 && cx <= width && cy >= 0 && cy <= height) {
        pulses.push({ x: cx, y: cy, r: 8, alpha: 0.72 });
      }
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    window.addEventListener("click", onClick);

    const accentRgb = theme === "dark" ? "245, 158, 11" : "194, 65, 12";
    const edgeRgb = theme === "dark" ? "148, 163, 184" : "78, 73, 65";
    const connectDist = 148;
    const pointerDist = 190;

    let t = 0;

    const frame = () => {
      if (document.hidden) {
        rafId = window.requestAnimationFrame(frame);
        return;
      }

      t += 0.015;
      ctx.clearRect(0, 0, width, height);

      // Update nodes
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < -12) n.x = width + 12;
        if (n.x > width + 12) n.x = -12;
        if (n.y < -12) n.y = height + 12;
        if (n.y > height + 12) n.y = -12;

        if (pointer.active) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - n.y;
          const d = Math.hypot(dx, dy);
          if (d > 10 && d < pointerDist) {
            const pull = (1 - d / pointerDist) * 0.018;
            n.vx += (dx / d) * pull;
            n.vy += (dy / d) * pull;
          }
        }

        // Gentle damping so speeds stay buttery
        const speed = Math.hypot(n.vx, n.vy);
        if (speed > 1.1) {
          n.vx *= 0.94;
          n.vy *= 0.94;
        }
      }

      // Draw synaptic edges
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d < connectDist) {
            const baseAlpha = (1 - d / connectDist) * (theme === "dark" ? 0.22 : 0.16);
            let nearPointer = false;
            if (pointer.active) {
              const mx = (a.x + b.x) * 0.5;
              const my = (a.y + b.y) * 0.5;
              nearPointer = Math.hypot(mx - pointer.x, my - pointer.y) < 165;
            }
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = nearPointer
              ? `rgba(${accentRgb}, ${Math.min(0.68, baseAlpha * 2.8)})`
              : `rgba(${edgeRgb}, ${baseAlpha})`;
            ctx.lineWidth = nearPointer ? 1.15 : 0.75;
            ctx.stroke();
          }
        }
      }

      // Draw cursor synaptic links
      if (pointer.active) {
        for (const n of nodes) {
          const d = Math.hypot(n.x - pointer.x, n.y - pointer.y);
          if (d < 155) {
            const alpha = (1 - d / 155) * 0.45;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(${accentRgb}, ${alpha})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      for (const n of nodes) {
        const pulse = 0.65 + 0.35 * Math.sin(t * 2 + n.phase);
        const near = pointer.active && Math.hypot(n.x - pointer.x, n.y - pointer.y) < 155;
        ctx.beginPath();
        ctx.arc(n.x, n.y, near ? n.r * 1.45 : n.r, 0, Math.PI * 2);
        ctx.fillStyle = near
          ? `rgba(${accentRgb}, 0.92)`
          : `rgba(${edgeRgb}, ${(theme === "dark" ? 0.5 : 0.38) * pulse})`;
        ctx.fill();
      }

      // Expanding signal waves on click
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.r += 4.2;
        p.alpha *= 0.955;
        if (p.alpha < 0.02) {
          pulses.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${accentRgb}, ${p.alpha})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("click", onClick);
    };
  }, [enabled, theme]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
