import React, { useEffect, useRef } from 'react';
import { BurstKind } from '../types/game';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
  gravity: number;
  rotation: number;
  vRot: number;
  shape: 'circle' | 'star' | 'rect';
}

interface ParticleCanvasProps {
  burstSignal: { id: number; kind: BurstKind } | null;
}

const GOLD_COLORS = ['#fff7c2', '#ffd43b', '#ffb703', '#f59e0b', '#ffffff'];
const CYAN_COLORS = ['#a5f3fc', '#22e5ff', '#38bdf8', '#ffd43b', '#ffffff'];
const SUPREME_COLORS = ['#fffbe0', '#ffd43b', '#22e5ff', '#e879f9', '#fb7185', '#ffffff'];

function drawStar(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const outer = (i * 2 * Math.PI) / 5 - Math.PI / 2;
    const inner = outer + Math.PI / 5;
    if (i === 0) ctx.moveTo(Math.cos(outer) * r, Math.sin(outer) * r);
    else ctx.lineTo(Math.cos(outer) * r, Math.sin(outer) * r);
    ctx.lineTo(Math.cos(inner) * r * 0.46, Math.sin(inner) * r * 0.46);
  }
  ctx.closePath();
  ctx.fill();
}

export const ParticleCanvas: React.FC<ParticleCanvasProps> = ({ burstSignal }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const flashRef = useRef<{ type: 'thunder' | 'gold' | null; alpha: number }>({
    type: null,
    alpha: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const ambient: Array<{
      x: number;
      y: number;
      r: number;
      vy: number;
      vx: number;
      phase: number;
      color: string;
    }> = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < 36; i++) {
      ambient.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 1.2 + Math.random() * 2.6,
        vy: -(0.18 + Math.random() * 0.45),
        vx: (Math.random() - 0.5) * 0.25,
        phase: Math.random() * Math.PI * 2,
        color: i % 5 === 0 ? '#22e5ff' : '#ffd43b',
      });
    }

    const render = (t: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Ambient heavenly dust motes
      for (const m of ambient) {
        m.x += m.vx + Math.sin(t * 0.0008 + m.phase) * 0.15;
        m.y += m.vy;
        if (m.y < -10) {
          m.y = canvas.height + 10;
          m.x = Math.random() * canvas.width;
        }
        if (m.x < -10) m.x = canvas.width + 10;
        if (m.x > canvas.width + 10) m.x = -10;
        const twinkle = 0.28 + 0.52 * (0.5 + 0.5 * Math.sin(t * 0.003 + m.phase));
        ctx.save();
        ctx.globalAlpha = twinkle;
        ctx.fillStyle = m.color;
        ctx.shadowColor = m.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Active burst confetti & stars
      const list = particlesRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.99;
        p.rotation += p.vRot;
        p.alpha -= p.decay;
        if (p.alpha <= 0 || p.y > canvas.height + 60) {
          list.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
        ctx.fillStyle = p.color;
        if (p.shape === 'star') {
          drawStar(ctx, p.size);
        } else if (p.shape === 'rect') {
          ctx.fillRect(-p.size, -p.size * 0.52, p.size * 2, p.size * 1.04);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.65, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Lightning or divine screen flash
      if (flashRef.current.alpha > 0.01 && flashRef.current.type) {
        ctx.save();
        ctx.fillStyle =
          flashRef.current.type === 'thunder'
            ? `rgba(180, 225, 255, ${flashRef.current.alpha * 0.42})`
            : `rgba(255, 232, 130, ${flashRef.current.alpha * 0.32})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Quick stylized cartoon bolt for thunder
        if (flashRef.current.type === 'thunder' && flashRef.current.alpha > 0.35) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${flashRef.current.alpha})`;
          ctx.lineWidth = 5;
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 22;
          const bx = canvas.width * 0.78;
          ctx.beginPath();
          ctx.moveTo(bx, 0);
          ctx.lineTo(bx - 42, canvas.height * 0.22);
          ctx.lineTo(bx + 18, canvas.height * 0.28);
          ctx.lineTo(bx - 56, canvas.height * 0.58);
          ctx.stroke();
        }
        ctx.restore();
        flashRef.current.alpha *= 0.87;
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  useEffect(() => {
    if (!burstSignal) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const list = particlesRef.current;

    if (burstSignal.kind === 'thunder') {
      flashRef.current = { type: 'thunder', alpha: 0.95 };
      for (let i = 0; i < 24; i++) {
        list.push({
          x: w * 0.5 + (Math.random() - 0.5) * 260,
          y: h * 0.35 + (Math.random() - 0.5) * 120,
          vx: (Math.random() - 0.5) * 9,
          vy: (Math.random() - 0.5) * 6 - 2,
          size: 4 + Math.random() * 5,
          color: i % 2 === 0 ? '#93c5fd' : '#e2e8f0',
          alpha: 0.9,
          decay: 0.028,
          gravity: 0.16,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.2,
          shape: 'star',
        });
      }
      return;
    }

    const palette =
      burstSignal.kind === 'supreme'
        ? SUPREME_COLORS
        : burstSignal.kind === 'cyan'
          ? CYAN_COLORS
          : GOLD_COLORS;
    const count = burstSignal.kind === 'supreme' ? 140 : 62;
    const origins =
      burstSignal.kind === 'supreme'
        ? [
            { x: w * 0.25, y: h * 0.38 },
            { x: w * 0.5, y: h * 0.3 },
            { x: w * 0.75, y: h * 0.38 },
          ]
        : [{ x: w * 0.5, y: h * 0.36 }];

    if (burstSignal.kind === 'supreme' || burstSignal.kind === 'gold') {
      flashRef.current = { type: 'gold', alpha: burstSignal.kind === 'supreme' ? 0.9 : 0.42 };
    }

    for (let i = 0; i < count; i++) {
      const origin = origins[i % origins.length];
      const angle = Math.random() * Math.PI * 2;
      const speed = (burstSignal.kind === 'supreme' ? 4 : 3) + Math.random() * 10;
      const shapes: Particle['shape'][] = ['star', 'rect', 'circle'];
      list.push({
        x: origin.x + (Math.random() - 0.5) * 60,
        y: origin.y + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4.5,
        size: 5 + Math.random() * 8,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: 1,
        decay: 0.011 + Math.random() * 0.01,
        gravity: 0.19,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.24,
        shape: shapes[i % shapes.length],
      });
    }
  }, [burstSignal]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-40"
      aria-hidden="true"
    />
  );
};
