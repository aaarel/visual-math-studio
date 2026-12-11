import React, { useEffect, useRef } from 'react';

// Global event bus for triggering 60fps snow-star bursts & supersonic flybys!
const burstListeners = new Set();
export function triggerBurst(type = 'correct', origin = null) {
  burstListeners.forEach((fn) => fn({ type, origin }));
}

export default function SnowySkyCanvas({ feverMode = false, trailId = null }) {
  const canvasRef = useRef(null);
  const feverRef = useRef(feverMode);
  const trailRef = useRef(trailId);

  useEffect(() => {
    feverRef.current = feverMode;
  }, [feverMode]);

  useEffect(() => {
    trailRef.current = trailId;
  }, [trailId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId = 0;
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

    // Ambient snowflakes & soft clouds
    const snowflakes = Array.from({ length: 58 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.5 + Math.random() * 3.2,
      vy: 0.4 + Math.random() * 0.9,
      vx: -0.35 - Math.random() * 0.45,
      wobble: Math.random() * Math.PI * 2,
      alpha: 0.45 + Math.random() * 0.45,
    }));

    const clouds = Array.from({ length: 7 }, (_, i) => ({
      x: (i / 7) * width + Math.random() * 140,
      y: 65 + Math.random() * (height * 0.34),
      scale: 0.65 + Math.random() * 0.7,
      speed: 0.18 + Math.random() * 0.25,
    }));

    const particles = [];
    const flybys = [];

    const spawnBurst = ({ type, origin }) => {
      const cx = origin?.x ?? width * 0.5;
      const cy = origin?.y ?? height * 0.42;
      const count = type === 'victory' ? 88 : type === 'streak' ? 46 : 26;
      const palette =
        type === 'victory'
          ? ['#fbbf24', '#38bdf8', '#f43f5e', '#34d399', '#a78bfa', '#ffffff']
          : ['#38bdf8', '#fbbf24', '#60a5fa', '#34d399', '#ffffff'];

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const speed = (type === 'victory' ? 3.5 : 2.5) + Math.random() * 6.2;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.2,
          size: 4 + Math.random() * 6,
          color: palette[i % palette.length],
          life: 1,
          decay: 0.013 + Math.random() * 0.012,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.24,
          shape: i % 3 === 0 ? 'star' : i % 3 === 1 ? 'snow' : 'rect',
        });
      }

      if (type === 'streak' || type === 'victory') {
        flybys.push({
          x: width + 80,
          y: 90 + Math.random() * 130,
          vx: -8.5 - Math.random() * 3,
          trail: [],
        });
      }
    };

    burstListeners.add(spawnBurst);

    let scroll = 0;
    let lastTs = performance.now();

    const onVisChange = () => {
      if (!document.hidden) {
        lastTs = performance.now();
        if (!rafId) rafId = requestAnimationFrame(tick);
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    document.addEventListener('visibilitychange', onVisChange);

    // Draw deterministic jagged snowy mountain ridge seamlessly wrapped
    const drawMountainLayer = (offset, baseY, peakAmp, segmentW, bodyColor, snowColor) => {
      const cols = Math.ceil(width / segmentW) + 3;
      const shift = offset % segmentW;
      const startIdx = Math.floor(offset / segmentW);

      const getPeakH = (idx) => {
        const h1 = Math.sin(idx * 1.7 + 0.5) * 0.5 + 0.5;
        const h2 = Math.cos(idx * 0.85 + 2.1) * 0.35 + 0.35;
        return (h1 * 0.65 + h2 * 0.35) * peakAmp;
      };

      ctx.beginPath();
      ctx.moveTo(-segmentW, height);
      for (let i = -1; i <= cols; i++) {
        const x = i * segmentW - shift;
        const peakH = getPeakH(startIdx + i);
        const y = baseY - peakH;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width + segmentW * 2, height);
      ctx.closePath();
      ctx.fillStyle = bodyColor;
      ctx.fill();

      // Crisp bright white alpine snowcaps on top 34% of each peak!
      ctx.fillStyle = snowColor;
      for (let i = -1; i < cols; i++) {
        const idx = startIdx + i;
        const xPeak = i * segmentW - shift;
        const yPeak = baseY - getPeakH(idx);
        const xLeft = (i - 1) * segmentW - shift;
        const yLeft = baseY - getPeakH(idx - 1);
        const xRight = (i + 1) * segmentW - shift;
        const yRight = baseY - getPeakH(idx + 1);

        if (yPeak < yLeft && yPeak < yRight) {
          const capRatio = 0.36;
          const lx = xPeak + (xLeft - xPeak) * capRatio;
          const ly = yPeak + (yLeft - yPeak) * capRatio;
          const rx = xPeak + (xRight - xPeak) * capRatio;
          const ry = yPeak + (yRight - yPeak) * capRatio;
          const midX = (lx + rx) / 2;
          const midY = (ly + ry) / 2 + 12;

          ctx.beginPath();
          ctx.moveTo(xPeak, yPeak);
          ctx.lineTo(rx, ry);
          ctx.lineTo(midX + (rx - midX) * 0.35, midY - 6);
          ctx.lineTo(midX, midY);
          ctx.lineTo(midX - (midX - lx) * 0.35, midY - 5);
          ctx.lineTo(lx, ly);
          ctx.closePath();
          ctx.fill();
        }
      }
    };

    const drawCloud = (x, y, s) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.arc(26, -8, 32, 0, Math.PI * 2);
      ctx.arc(58, -2, 24, 0, Math.PI * 2);
      ctx.arc(28, 8, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawStarShape = (x, y, r) => {
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a1 = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        const a2 = a1 + Math.PI / 5;
        ctx.lineTo(x + Math.cos(a1) * r, y + Math.sin(a1) * r);
        ctx.lineTo(x + Math.cos(a2) * (r * 0.45), y + Math.sin(a2) * (r * 0.45));
      }
      ctx.closePath();
      ctx.fill();
    };

    const tick = (now = performance.now()) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      // Normalize to 60Hz baseline so 120Hz Lenovo Tab P11 runs at exact smooth intended speed!
      const dt = Math.min(Math.max((now - lastTs) / 16.6667, 0.1), 2.5);
      lastTs = now;

      const isFever = feverRef.current;
      scroll += (isFever ? 0.95 : 0.38) * dt;

      // Sky gradient (bright crisp alpine sky, or shimmering Aurora sky during Streak Fever!)
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      if (isFever) {
        grad.addColorStop(0, '#0c4a6e');
        grad.addColorStop(0.35, '#0284c7');
        grad.addColorStop(0.7, '#7dd3fc');
        grad.addColorStop(1, '#f0f9ff');
      } else {
        grad.addColorStop(0, '#7dd3fc');
        grad.addColorStop(0.45, '#bae6fd');
        grad.addColorStop(0.8, '#e0f2fe');
        grad.addColorStop(1, '#f8fafc');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Soft warm Alpine Sun
      const sunX = width * 0.14;
      const sunY = 92;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 105);
      sunGlow.addColorStop(0, isFever ? 'rgba(253, 224, 71, 0.95)' : 'rgba(254, 240, 138, 0.95)');
      sunGlow.addColorStop(0.45, 'rgba(254, 240, 138, 0.35)');
      sunGlow.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 105, 0, Math.PI * 2);
      ctx.fill();

      // Floating fluffy alpine clouds
      for (const c of clouds) {
        c.x -= c.speed * (isFever ? 1.8 : 1) * dt;
        if (c.x < -120) c.x = width + 90;
        drawCloud(c.x, c.y, c.scale);
      }

      // 3 Parallax Snowy Mountain Peak Layers!
      drawMountainLayer(scroll * 0.25, height * 0.86, 210, 190, '#93c5fd', 'rgba(255,255,255,0.88)');
      drawMountainLayer(scroll * 0.55 + 110, height * 0.91, 165, 145, '#60a5fa', 'rgba(255,255,255,0.94)');
      drawMountainLayer(scroll * 0.95 + 240, height * 0.96, 115, 115, '#3b82f6', '#ffffff');

      // Drifting ambient snowflakes
      for (const s of snowflakes) {
        s.wobble += 0.025 * dt;
        s.x += (s.vx + Math.sin(s.wobble) * 0.35) * dt;
        s.y += s.vy * (isFever ? 1.45 : 1) * dt;
        if (s.y > height + 8) {
          s.y = -8;
          s.x = Math.random() * width;
        }
        if (s.x < -10) s.x = width + 10;
        ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Supersonic celebration flybys!
      for (let i = flybys.length - 1; i >= 0; i--) {
        const f = flybys[i];
        f.x += f.vx * dt;
        f.trail.push({ x: f.x + 18, y: f.y });
        if (f.trail.length > 26) f.trail.shift();

        // Draw contrail ribbon
        const rainbow = ['#ef4444', '#f59e0b', '#10b981', '#38bdf8', '#8b5cf6'];
        f.trail.forEach((pt, idx) => {
          const ratio = idx / f.trail.length;
          ctx.fillStyle =
            trailRef.current === 'trail_rainbow'
              ? rainbow[idx % rainbow.length]
              : trailRef.current === 'trail_stars'
                ? `rgba(251, 191, 36, ${ratio * 0.9})`
                : `rgba(255, 255, 255, ${ratio * 0.85})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 2 + ratio * 4, 0, Math.PI * 2);
          ctx.fill();
        });

        // Draw mini flying plane silhouette pointing left
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(-22, 0);
        ctx.lineTo(14, -8);
        ctx.lineTo(18, 0);
        ctx.lineTo(14, 8);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(-4, -14, 7, 28);
        ctx.restore();

        if (f.x < -140) flybys.splice(i, 1);
      }

      // Active celebration burst particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 0.14 * dt;
        p.rot += p.vrot * dt;
        p.life -= p.decay * dt;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === 'star') {
          drawStarShape(0, 0, p.size);
        } else if (p.shape === 'snow') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        }
        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisChange);
      burstListeners.delete(spawnBurst);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 -z-10 pointer-events-none" />;
}
