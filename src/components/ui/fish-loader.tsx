import { useEffect, useRef } from 'react';

const FRAME_WIDTH = 320;
const FRAME_HEIGHT = 290;
const FRAME_COUNT = 117;
const FRAME_COLUMNS = 10;
const CYCLE_SECONDS = 1.8;

type FishLoaderProps = {
  /** Rendered width in px. */
  size?: number;
  className?: string;
};

/**
 * The original hand-drawn fish loop, restored as the default page loader.
 * The sprite is a 10-column sheet of 117 frames; we redraw it on a canvas so
 * only the current frame is painted.
 */
const FishLoader = ({ size = 168, className = '' }: FishLoaderProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = FRAME_WIDTH * dpr;
    canvas.height = FRAME_HEIGHT * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const image = new Image();
    image.src = '/loading-sprite.webp';

    let raf = 0;
    let cancelled = false;
    let lastTime = 0;
    let accumulator = 0;
    let lastFrame = -1;

    const draw = (index: number) => {
      const column = index % FRAME_COLUMNS;
      const row = Math.floor(index / FRAME_COLUMNS);
      ctx.clearRect(0, 0, FRAME_WIDTH, FRAME_HEIGHT);
      ctx.drawImage(
        image,
        column * FRAME_WIDTH,
        row * FRAME_HEIGHT,
        FRAME_WIDTH,
        FRAME_HEIGHT,
        0,
        0,
        FRAME_WIDTH,
        FRAME_HEIGHT,
      );
    };

    const tick = (now: number) => {
      if (!lastTime) lastTime = now;
      const delta = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      accumulator += (FRAME_COUNT / CYCLE_SECONDS) * delta;

      const frame = Math.floor(accumulator) % FRAME_COUNT;
      if (frame !== lastFrame) {
        draw(frame);
        lastFrame = frame;
      }
      raf = requestAnimationFrame(tick);
    };

    const start = async () => {
      if (cancelled) return;
      /* Decode before the first paint so the loop never starts on a blank
         canvas or stutters while the browser decodes the sheet. */
      try {
        await image.decode();
      } catch {
        /* If decode is unavailable the draw will still settle on load. */
      }
      if (cancelled) return;
      draw(0);
      lastFrame = 0;
      if (!reduce) raf = requestAnimationFrame(tick);
    };

    if (image.complete && image.naturalWidth > 0) {
      void start();
    } else {
      image.onload = () => void start();
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      image.onload = null;
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        width: size,
        height: (size * FRAME_HEIGHT) / FRAME_WIDTH,
        display: 'block',
      }}
      role="img"
      aria-label="Swimming fish"
    />
  );
};

export default FishLoader;
