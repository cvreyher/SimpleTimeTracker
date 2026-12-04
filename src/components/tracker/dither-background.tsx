import { cn } from "cn";
import { useEffect, useRef } from "react";

const BAYER_4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

type DitherBackgroundProps = {
  color: string;
  className?: string;
  /** Grid pitch in CSS pixels. */
  cell?: number;
  /** Faster and denser while a timer runs. */
  active?: boolean;
};

/**
 * Pixel dither over a slowly drifting wave field, like the Notra CTA banner.
 * The center stays calmer so text on top stays readable.
 */
export function DitherBackground({ color, className, cell = 7, active = false }: DitherBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;
    let t = Math.random() * 100;
    let last = performance.now();
    let speed = activeRef.current ? 1 : 0.35;

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      width = rect.width;
      height = rect.height;
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      ctx!.clearRect(0, 0, width, height);
      ctx!.fillStyle = color;
      const cols = Math.ceil(width / cell);
      const rows = Math.ceil(height / cell);
      const dot = Math.max(2, Math.round(cell * 0.45));
      const boost = activeRef.current ? 0.12 : 0;

      for (let y = 0; y < rows; y++) {
        const ny = y / rows;
        for (let x = 0; x < cols; x++) {
          const nx = x / cols;
          // Two crossing waves plus a slow swell, all drifting with t.
          const wave =
            Math.sin(nx * 7 + t * 0.9 + Math.sin(ny * 3 + t * 0.4) * 1.5) * 0.5 +
            Math.sin(ny * 9 - t * 0.7 + nx * 2) * 0.3 +
            Math.sin((nx + ny) * 4 + t * 0.25) * 0.2;
          // Denser towards the bottom, thinner behind the centered text.
          const dx = (nx - 0.5) / 0.32;
          const dy = (ny - 0.42) / 0.38;
          const calm = Math.exp(-(dx * dx + dy * dy)) * 0.6;
          const level = -0.12 + ny * 0.55 + wave * 0.5 - calm + boost;

          if (level > BAYER_4[(y & 3) * 4 + (x & 3)]) {
            ctx!.globalAlpha = Math.min(0.6, 0.1 + level * 0.45);
            ctx!.fillRect(x * cell, y * cell, dot, dot);
          }
        }
      }
      ctx!.globalAlpha = 1;
    }

    function loop(now: number) {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      // Ease between idle and running speed instead of jumping.
      speed += ((activeRef.current ? 1 : 0.35) - speed) * Math.min(1, dt * 3);
      t += dt * speed;
      draw();
      frame = requestAnimationFrame(loop);
    }

    function start() {
      cancelAnimationFrame(frame);
      if (reduceMotion || !visible || document.hidden) {
        draw();
        return;
      }
      last = performance.now();
      frame = requestAnimationFrame(loop);
    }

    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    io.observe(canvas);

    document.addEventListener("visibilitychange", start);
    resize();
    start();

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", start);
    };
  }, [color, cell]);

  return <canvas aria-hidden className={cn("pointer-events-none absolute inset-0 size-full", className)} ref={canvasRef} />;
}
