import { useEffect, useRef } from 'react';

interface AmbientParticlesProps {
  ambiance: 'torch' | 'soul';
}

interface Ember {
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  alpha: number;
  life: number;
  maxLife: number;
}

export function AmbientParticles({ ambiance }: AmbientParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ambianceRef = useRef(ambiance);

  useEffect(() => {
    ambianceRef.current = ambiance;
  }, [ambiance]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    };
    resize();

    const spawnEmber = (randomY = false): Ember => ({
      x: Math.random() * canvas.width,
      y: randomY ? Math.random() * canvas.height : canvas.height + 8,
      size: Math.random() > 0.6 ? 4 : 3,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -(0.35 + Math.random() * 0.65),
      alpha: 0.25 + Math.random() * 0.55,
      life: 0,
      maxLife: 180 + Math.random() * 220,
    });

    const embers: Ember[] = Array.from({ length: 34 }, () => spawnEmber(true));

    const renderFrame = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const isSoul = ambianceRef.current === 'soul';
      const primaryColor = isSoul ? '45, 212, 191' : '245, 158, 11';
      const highlightColor = isSoul ? '167, 243, 208' : '253, 224, 71';

      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        if (!prefersReduced) {
          e.x += e.vx + Math.sin(e.life * 0.04) * 0.15;
          e.y += e.vy;
          e.life += 1;
          if (e.y < -12 || e.life >= e.maxLife) {
            embers[i] = spawnEmber(false);
            continue;
          }
        }

        const fade = Math.min(1, e.life / 30) * Math.min(1, (e.maxLife - e.life) / 40);
        const opacity = prefersReduced ? e.alpha * 0.6 : e.alpha * fade;

        // Sharp square voxel spark
        ctx.fillStyle = `rgba(${primaryColor}, ${opacity * 0.35})`;
        ctx.fillRect(Math.round(e.x - 2), Math.round(e.y - 2), e.size + 4, e.size + 4);

        ctx.fillStyle = `rgba(${highlightColor}, ${opacity})`;
        ctx.fillRect(Math.round(e.x), Math.round(e.y), e.size, e.size);
      }
    };

    renderFrame();
    if (prefersReduced) {
      window.addEventListener('resize', resize);
      return () => window.removeEventListener('resize', resize);
    }

    let rafId = 0;
    const loop = () => {
      renderFrame();
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);
    window.addEventListener('resize', resize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="ambient-embers-canvas"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
