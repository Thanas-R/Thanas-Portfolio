import { useEffect, useRef } from 'react';

/**
 * A quiet, pixel-level white-noise field. It reads as rain static on the
 * window without drawing a single streak. Desktop only (the parent decides).
 */
const NoiseRain = ({ className = '' }: { className?: string }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let timer = 0;
    let alive = true;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const box = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(box.width * dpr));
      canvas.height = Math.max(1, Math.floor(box.height * dpr));
    };

    const draw = () => {
      if (!alive) return;
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);
      const specks = Math.min(260, Math.max(40, Math.floor((width * height) / 5200)));

      for (let i = 0; i < specks; i += 1) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        const alpha = 0.05 + Math.random() * 0.26;
        const size = Math.random() > 0.92 ? 2 : 1;
        ctx.fillStyle = `rgba(214, 242, 238, ${alpha})`;
        ctx.fillRect(x, y, size, size);
      }

      if (!reduce) {
        timer = window.setTimeout(draw, 70 + Math.random() * 60);
      }
    };

    resize();
    draw();

    const onResize = () => resize();
    window.addEventListener('resize', onResize);

    return () => {
      alive = false;
      window.clearTimeout(timer);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return <canvas ref={canvasRef} className={`nf-noise ${className}`} aria-hidden="true" />;
};

export default NoiseRain;
