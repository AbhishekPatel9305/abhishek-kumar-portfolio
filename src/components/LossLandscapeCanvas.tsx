import { useEffect, useRef, useState } from "react";

interface LossLandscapeCanvasProps {
  enabled: boolean;
  theme: "dark" | "light";
  onTelemetry?: (t: { step: number; loss: number; grad: number; active: boolean }) => void;
}

interface Probe {
  x: number;
  y: number;
  vx: number;
  vy: number;
  step: number;
  trail: Array<{ x: number; y: number }>;
  settled: boolean;
}

// Analytical multi-well ML loss surface in normalized [-1.6, 1.6] coordinates
function evalLoss(nx: number, ny: number, t: number, wx: number, wy: number): number {
  const driftX = Math.sin(t * 0.22) * 0.14;
  const driftY = Math.cos(t * 0.19) * 0.12;
  // Two asymmetric minima (classic non-convex loss basin) + subtle ridge
  const w1 = -1.15 * Math.exp(-((nx - 0.55 + driftX) ** 2 + (ny + 0.15 + driftY) ** 2) * 1.45);
  const w2 = -0.82 * Math.exp(-((nx + 0.72 - driftX * 0.6) ** 2 + (ny - 0.35 - driftY * 0.5) ** 2) * 1.35);
  const saddle = 0.22 * (nx * nx * 0.35 + ny * ny * 0.65);
  const ripple = 0.11 * Math.sin(nx * 3.1 + t * 0.35) * Math.cos(ny * 2.8 - t * 0.27);
  // Subtle pointer cursor well (warps elevation around user's mouse!)
  const cursorWell = -0.34 * Math.exp(-((nx - wx) ** 2 + (ny - wy) ** 2) * 4.2);
  return 1.35 + w1 + w2 + saddle + ripple + cursorWell;
}

function evalGrad(nx: number, ny: number, t: number, wx: number, wy: number): [number, number] {
  const h = 0.008;
  const gx = (evalLoss(nx + h, ny, t, wx, wy) - evalLoss(nx - h, ny, t, wx, wy)) / (2 * h);
  const gy = (evalLoss(nx, ny + h, t, wx, wy) - evalLoss(nx, ny - h, t, wx, wy)) / (2 * h);
  return [gx, gy];
}

// Marching-squares edge interpolation for crisp topographic isolines
function interp(a: number, b: number, level: number): number {
  const d = b - a;
  if (Math.abs(d) < 1e-6) return 0.5;
  return (level - a) / d;
}

export function LossLandscapeCanvas({
  enabled,
  theme,
  onTelemetry,
}: LossLandscapeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const telemetryRef = useRef(onTelemetry);
  telemetryRef.current = onTelemetry;
  const [hasInteracted, setHasInteracted] = useState(false);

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
    let cols = 48;
    let rows = 28;
    let field = new Float32Array((cols + 1) * (rows + 1));

    const pointer = { nx: 5, ny: 5, active: false };
    const probes: Probe[] = [];

    // Seed one initial graceful descent probe so hero feels alive on arrival
    const spawnProbe = (nx: number, ny: number) => {
      if (probes.length >= 4) probes.shift();
      probes.push({ x: nx, y: ny, vx: 0, vy: 0, step: 0, trail: [{ x: nx, y: ny }], settled: false });
    };

    const toNorm = (px: number, py: number): [number, number] => [
      ((px / Math.max(width, 1)) - 0.5) * 3.1,
      ((py / Math.max(height, 1)) - 0.5) * 2.0,
    ];
    const toPx = (nx: number, ny: number): [number, number] => [
      (nx / 3.1 + 0.5) * width,
      (ny / 2.0 + 0.5) * height,
    ];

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
      cols = width < 640 ? 28 : 54;
      rows = width < 640 ? 20 : 28;
      field = new Float32Array((cols + 1) * (rows + 1));
    };

    resize();
    spawnProbe(-0.15, -0.58);

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      if (px >= 0 && px <= width && py >= 0 && py <= height) {
        const [nx, ny] = toNorm(px, py);
        pointer.nx = nx;
        pointer.ny = ny;
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };

    const onClick = (e: MouseEvent) => {
      // Ignore clicks on buttons/links/inputs inside hero
      const target = e.target as HTMLElement | null;
      if (target?.closest("a, button, input, textarea")) return;
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      if (px >= 0 && px <= width && py >= 0 && py <= height) {
        const [nx, ny] = toNorm(px, py);
        spawnProbe(nx, ny);
        setHasInteracted(true);
      }
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("click", onClick);

    const contourRgb = theme === "dark" ? "148, 163, 184" : "76, 70, 62";
    const accentRgb = theme === "dark" ? "245, 158, 11" : "194, 65, 12";
    const levels = [0.35, 0.52, 0.69, 0.86, 1.03, 1.2, 1.37, 1.54, 1.71];
    let t = 0;
    let frameCount = 0;

    const frame = () => {
      if (document.hidden) {
        rafId = window.requestAnimationFrame(frame);
        return;
      }

      t += 0.014;
      frameCount += 1;
      ctx.clearRect(0, 0, width, height);

      const wx = pointer.active ? pointer.nx : 8;
      const wy = pointer.active ? pointer.ny : 8;
      const cw = width / cols;
      const ch = height / rows;

      // Sample scalar loss field
      for (let r = 0; r <= rows; r++) {
        const ny = (r / rows - 0.5) * 2.0;
        for (let c = 0; c <= cols; c++) {
          const nx = (c / cols - 0.5) * 3.1;
          field[r * (cols + 1) + c] = evalLoss(nx, ny, t, wx, wy);
        }
      }

      // Draw crisp topographic contour isolines via Marching Squares
      for (let li = 0; li < levels.length; li++) {
        const lvl = levels[li];
        const isMajor = li % 3 === 0;
        const isLow = li <= 1;
        ctx.beginPath();
        for (let r = 0; r < rows; r++) {
          const y0 = r * ch;
          const y1 = y0 + ch;
          for (let c = 0; c < cols; c++) {
            const idx = r * (cols + 1) + c;
            const v0 = field[idx]; // TL
            const v1 = field[idx + 1]; // TR
            const v2 = field[idx + cols + 2]; // BR
            const v3 = field[idx + cols + 1]; // BL

            let mask = 0;
            if (v0 < lvl) mask |= 8;
            if (v1 < lvl) mask |= 4;
            if (v2 < lvl) mask |= 2;
            if (v3 < lvl) mask |= 1;
            if (mask === 0 || mask === 15) continue;

            const x0 = c * cw;
            const x1 = x0 + cw;
            const top: [number, number] = [x0 + cw * interp(v0, v1, lvl), y0];
            const right: [number, number] = [x1, y0 + ch * interp(v1, v2, lvl)];
            const bottom: [number, number] = [x0 + cw * interp(v3, v2, lvl), y1];
            const left: [number, number] = [x0, y0 + ch * interp(v0, v3, lvl)];

            const seg = (p: [number, number], q: [number, number]) => {
              ctx.moveTo(p[0], p[1]);
              ctx.lineTo(q[0], q[1]);
            };

            switch (mask) {
              case 1: case 14: seg(left, bottom); break;
              case 2: case 13: seg(bottom, right); break;
              case 3: case 12: seg(left, right); break;
              case 4: case 11: seg(top, right); break;
              case 5: seg(left, top); seg(bottom, right); break;
              case 6: case 9: seg(top, bottom); break;
              case 7: case 8: seg(left, top); break;
              case 10: seg(left, bottom); seg(top, right); break;
            }
          }
        }
        if (isLow) {
          ctx.strokeStyle = `rgba(${accentRgb}, ${theme === "dark" ? 0.34 : 0.28})`;
          ctx.lineWidth = 1.15;
        } else if (isMajor) {
          ctx.strokeStyle = `rgba(${contourRgb}, ${theme === "dark" ? 0.24 : 0.2})`;
          ctx.lineWidth = 1;
        } else {
          ctx.strokeStyle = `rgba(${contourRgb}, ${theme === "dark" ? 0.11 : 0.1})`;
          ctx.lineWidth = 0.7;
        }
        ctx.stroke();
      }

      // Subtle minima crosshair markers
      const driftX = Math.sin(t * 0.22) * 0.14;
      const driftY = Math.cos(t * 0.19) * 0.12;
      const mins: Array<[number, number, string]> = [
        [0.55 - driftX, -0.15 - driftY, "min₀"],
        [-0.72 + driftX * 0.6, 0.35 + driftY * 0.5, "min₁"],
      ];
      ctx.font = '10px "JetBrains Mono", monospace';
      for (const [mx, my, label] of mins) {
        const [px, py] = toPx(mx, my);
        ctx.strokeStyle = `rgba(${accentRgb}, ${theme === "dark" ? 0.45 : 0.4})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px - 6, py);
        ctx.lineTo(px + 6, py);
        ctx.moveTo(px, py - 6);
        ctx.lineTo(px, py + 6);
        ctx.stroke();
        ctx.fillStyle = `rgba(${accentRgb}, ${theme === "dark" ? 0.65 : 0.65})`;
        ctx.fillText(label, px + 9, py + 3);
      }

      // Update & render live Gradient Descent probes
      const lr = 0.032;
      const momentum = 0.78;
      let latestTelemetry: { step: number; loss: number; grad: number; active: boolean } | null = null;

      for (const p of probes) {
        if (!p.settled && p.step < 240) {
          const [gx, gy] = evalGrad(p.x, p.y, t, wx, wy);
          const gmag = Math.hypot(gx, gy);
          p.vx = momentum * p.vx - lr * gx;
          p.vy = momentum * p.vy - lr * gy;
          p.x += p.vx;
          p.y += p.vy;
          p.step += 1;
          if (frameCount % 2 === 0) {
            p.trail.push({ x: p.x, y: p.y });
            if (p.trail.length > 68) p.trail.shift();
          }
          if (gmag < 0.03 && Math.hypot(p.vx, p.vy) < 0.002) p.settled = true;
        }

        // Draw descent trail
        if (p.trail.length > 1) {
          ctx.beginPath();
          const [sx, sy] = toPx(p.trail[0].x, p.trail[0].y);
          ctx.moveTo(sx, sy);
          for (let i = 1; i < p.trail.length; i++) {
            const [tx, ty] = toPx(p.trail[i].x, p.trail[i].y);
            ctx.lineTo(tx, ty);
          }
          ctx.strokeStyle = `rgba(${accentRgb}, 0.85)`;
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }

        // Draw active probe marker
        const [hx, hy] = toPx(p.x, p.y);
        ctx.fillStyle = `rgba(${accentRgb}, 1)`;
        ctx.fillRect(hx - 3.5, hy - 3.5, 7, 7);
        ctx.strokeStyle = theme === "dark" ? "#0b0d10" : "#f3efe6";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(hx - 3.5, hy - 3.5, 7, 7);

        const lossVal = evalLoss(p.x, p.y, t, wx, wy);
        const [gx, gy] = evalGrad(p.x, p.y, t, wx, wy);
        latestTelemetry = {
          step: p.step,
          loss: lossVal,
          grad: Math.hypot(gx, gy),
          active: !p.settled,
        };
      }

      if (latestTelemetry && frameCount % 4 === 0 && telemetryRef.current) {
        telemetryRef.current(latestTelemetry);
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("click", onClick);
    };
  }, [enabled, theme]);

  if (!enabled) return null;

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      {!hasInteracted && (
        <span
          className="pointer-events-none absolute bottom-3 right-4 hidden font-mono-tech text-[10px] uppercase tracking-wider sm:inline"
          style={{ color: "var(--text-3)" }}
        >
          click hero surface → drop gradient probe
        </span>
      )}
    </>
  );
}
