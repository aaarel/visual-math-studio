import React, { useEffect, useRef } from 'react';

// Singleton event bus so any world can fire HiDPI 60fps particle bursts without prop drilling
const listeners = new Set();

export function triggerBurst(type = 'correct', origin = null) {
  listeners.forEach((fn) => fn(type, origin));
}

const PALETTE = [
  '#fbbf24', // gold
  '#f472b6', // pink
  '#38bdf8', // sky
  '#34d399', // emerald
  '#a78bfa', // violet
  '#fb7185', // coral
  '#fde047', // yellow
];

export default function ParticleCanvas({ feverMode = false }) {
  const canvasRef = useRef(null);
  const feverRef = useRef(feverMode);
  feverRef.current = feverMode;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Ambient floating fireflies / magical sky motes
    const ambient = Array.from({ length: 28 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 2 + Math.random() * 4.5,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -0.15 - Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
      color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
    }));

    const bursts = [];

    const spawnParticles = (type, origin) => {
      const cx = origin?.x ?? width * 0.5;
      const cy = origin?.y ?? height * 0.42;

      if (type === 'victory') {
        // Multi-point fireworks!
        const spots = [
          [width * 0.25, height * 0.3],
          [width * 0.5, height * 0.22],
          [width * 0.75, height * 0.3],
          [width * 0.4, height * 0.5],
          [width * 0.6, height * 0.5],
        ];
        spots.forEach(([sx, sy], idx) => {
          for (let i = 0; i < 34; i++) {
            const ang = (Math.PI * 2 * i) / 34 + (Math.random() - 0.5) * 0.25;
            const spd = 2.8 + Math.random() * 6.5;
            bursts.push({
              x: sx,
              y: sy,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 2.4,
              size: 4 + Math.random() * 5,
              rot: Math.random() * Math.PI * 2,
              vrot: (Math.random() - 0.5) * 0.24,
              life: 1 + idx * 0.08,
              decay: 0.011 + Math.random() * 0.008,
              shape: i % 3 === 0 ? 'star' : i % 3 === 1 ? 'rect' : 'circle',
              color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
            });
          }
        });
        return;
      }

      const count = type === 'streak' ? 52 : type === 'purchase' ? 40 : 28;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 2.2 + Math.random() * (type === 'streak' ? 7.5 : 5.2);
        bursts.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 2.2,
          size: 4 + Math.random() * 5,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.22,
          life: 1,
          decay: 0.015 + Math.random() * 0.01,
          shape: i % 2 === 0 ? 'star' : 'rect',
          color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        });
      }
    };

    listeners.add(spawnParticles);

    const drawStar = (x, y, r, rot, color, alpha) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a1 = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        const a2 = a1 + Math.PI / 5;
        ctx.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
        ctx.lineTo(Math.cos(a2) * (r * 0.45), Math.sin(a2) * (r * 0.45));
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    let rafId = 0;
    let lastTs = performance.now();

    const frame = (ts) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      const dt = Math.min(Math.max((ts - lastTs) / 16.667, 0.1), 2.5);
      lastTs = ts;

      ctx.clearRect(0, 0, width, height);

      // Draw ambient motes
      const speedMul = feverRef.current ? 2.1 : 1;
      for (let i = 0; i < ambient.length; i++) {
        const p = ambient[i];
        p.phase += 0.03 * dt;
        p.x += p.vx * speedMul * dt;
        p.y += p.vy * speedMul * dt;
        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        const alpha = (0.16 + 0.14 * Math.sin(p.phase)) * (feverRef.current ? 1.5 : 1);
        ctx.save();
        ctx.globalAlpha = Math.min(0.55, alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw burst particles
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vy += 0.16 * dt; // soft gravity
        b.vx *= Math.pow(0.985, dt);
        b.rot += b.vrot * dt;
        b.life -= b.decay * dt;

        if (b.life <= 0) {
          bursts.splice(i, 1);
          continue;
        }

        const alpha = Math.max(0, Math.min(1, b.life));
        if (b.shape === 'star') {
          drawStar(b.x, b.y, b.size * 1.15, b.rot, b.color, alpha);
        } else if (b.shape === 'rect') {
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(b.rot);
          ctx.globalAlpha = alpha;
          ctx.fillStyle = b.color;
          ctx.fillRect(-b.size * 0.7, -b.size * 0.4, b.size * 1.4, b.size * 0.8);
          ctx.restore();
        } else {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.size * 0.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    const onVisChange = () => {
      if (!document.hidden) {
        lastTs = performance.now();
        if (!rafId) rafId = requestAnimationFrame(frame);
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    document.addEventListener('visibilitychange', onVisChange);

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisChange);
      listeners.delete(spawnParticles);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40"
    />
  );
}
