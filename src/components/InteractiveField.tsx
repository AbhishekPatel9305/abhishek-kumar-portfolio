import { useEffect, useRef } from "react";

interface Particle {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export function InteractiveField() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles: Particle[] = [];
    const mouse = { x: -9999, y: -9999, active: false };
    let visible = true;

    const buildGrid = () => {
      const gap = width < 640 ? 44 : 52;
      const cols = Math.ceil(width / gap) + 1;
      const rows = Math.ceil(height / gap) + 1;
      const offsetX = (width - (cols - 1) * gap) * 0.5;
      const offsetY = (height - (rows - 1) * gap) * 0.5;

      particles = [];
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const ox = offsetX + c * gap;
          const oy = offsetY + r * gap;
          particles.push({ ox, oy, x: ox, y: oy, vx: 0, vy: 0 });
        }
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildGrid();
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = mouse.x >= 0 && mouse.x <= rect.width && mouse.y >= 0 && mouse.y <= rect.height;
    };

    const onLeave = () => {
      mouse.active = false;
      mouse.x = -9999;
      mouse.y = -9999;
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.01 },
    );
    io.observe(canvas);

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    const radius = 155;
    const draw = (time: number) => {
      rafId = window.requestAnimationFrame(draw);
      if (!visible) return;

      ctx.clearRect(0, 0, width, height);
      const t = time * 0.0012;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        const waveX = reducedMotion ? 0 : Math.sin(t + p.oy * 0.012) * 3.5;
        const waveY = reducedMotion ? 0 : Math.cos(t * 0.9 + p.ox * 0.011) * 3.5;
        let tx = p.ox + waveX;
        let ty = p.oy + waveY;

        let energy = 0;
        if (mouse.active && !reducedMotion) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < radius && dist > 0.01) {
            const force = (1 - dist / radius) * 34;
            tx += (dx / dist) * force;
            ty += (dy / dist) * force;
            energy = 1 - dist / radius;
          }
        }

        p.vx = (p.vx + (tx - p.x) * 0.12) * 0.72;
        p.vy = (p.vy + (ty - p.y) * 0.12) * 0.72;
        p.x += p.vx;
        p.y += p.vy;

        if (energy > 0.04) {
          // Subtle vector line pointing away from pointer
          const lineLen = energy * 10;
          const angle = Math.atan2(p.y - mouse.y, p.x - mouse.x);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + Math.cos(angle) * lineLen, p.y + Math.sin(angle) * lineLen);
          ctx.strokeStyle = `rgba(255, 77, 0, ${(0.22 + energy * 0.65).toFixed(3)})`;
          ctx.lineWidth = 1.25;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.5 + energy * 1.4, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 77, 0, ${(0.45 + energy * 0.55).toFixed(3)})`;
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.15, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(242, 240, 235, 0.14)";
          ctx.fill();
        }
      }
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      io.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
