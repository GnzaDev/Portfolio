import { useEffect, useRef } from 'react';
import type { MutableRefObject } from 'react';

interface DotMatrixTextProps {
  text: string;
  /** Optional 0..1 reveal driver (e.g. tweened by a scroll timeline). Defaults to fully revealed. */
  reveal?: MutableRefObject<{ value: number }>;
  className?: string;
}

interface Dots { x: Float32Array; y: Float32Array; f: Float32Array; ox: Float32Array; oy: Float32Array; s: Float32Array; count: number }

const RADIUS = 120;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Full-width text rendered as a canvas dot matrix with pointer push/grow, breathing and a left-to-right reveal wave. */
export const DotMatrixText = ({ text, reveal, className = '' }: DotMatrixTextProps) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!wrap || !canvas || !ctx) return;

    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
    let dots: Dots | null = null;
    let gap = 8;
    let cssW = 0;
    let cssH = 0;
    let dpr = 1;
    let raf = 0;
    let visible = false;
    const pointer = { x: -9999, y: -9999 };

    const build = () => {
      cssW = Math.floor(wrap.clientWidth);
      if (cssW < 10) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      gap = cssW < 768 ? 5 : cssW < 1280 ? 7 : 9;
      const style = getComputedStyle(canvas);
      const font = (size: number) => `${style.fontWeight} ${size}px ${style.fontFamily}`;
      const probe = document.createElement('canvas').getContext('2d');
      if (!probe) return;
      probe.font = font(200);
      const m = probe.measureText(text);
      const inkW = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
      const inkH = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      if (!inkW || !inkH) return;
      const pad = gap;
      const k = (cssW - pad * 2) / inkW;
      const maxH = window.innerHeight * 0.36;
      const naturalH = inkH * k;
      const sy = naturalH > maxH ? maxH / naturalH : 1;
      cssH = Math.ceil(naturalH * sy + pad * 2);

      const off = document.createElement('canvas');
      off.width = cssW;
      off.height = cssH;
      const o = off.getContext('2d', { willReadFrequently: true });
      if (!o) return;
      o.fillStyle = '#000';
      o.font = font(200 * k);
      o.textBaseline = 'alphabetic';
      o.setTransform(1, 0, 0, sy, 0, 0);
      o.fillText(text, pad + m.actualBoundingBoxLeft * k, (pad + m.actualBoundingBoxAscent * k * sy) / sy);
      const data = o.getImageData(0, 0, cssW, cssH).data;

      const cols = Math.floor(cssW / gap);
      const rows = Math.floor(cssH / gap);
      const xs: number[] = [];
      const ys: number[] = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const px = Math.floor(c * gap + gap / 2);
          const py = Math.floor(r * gap + gap / 2);
          if (data[(py * cssW + px) * 4 + 3] > 128) { xs.push(px + (cssW - cols * gap) / 2); ys.push(py); }
        }
      }
      const count = xs.length;
      dots = { x: Float32Array.from(xs), y: Float32Array.from(ys), f: Float32Array.from(xs, x => x / cssW), ox: new Float32Array(count), oy: new Float32Array(count), s: new Float32Array(count).fill(1), count };

      canvas.width = cssW * dpr;
      canvas.height = cssH * dpr;
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
    };

    const draw = (time: number) => {
      if (!dots) return;
      const { x, y, f, ox, oy, s, count } = dots;
      const rect = canvas.getBoundingClientRect();
      const px = pointer.x - rect.left;
      const py = pointer.y - rect.top;
      const progress = reveal && !reduced ? reveal.current.value : 1;
      const t = time / 1000;
      const base = gap * 0.3;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.fillStyle = getComputedStyle(canvas).color;
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const appear = clamp(progress * 1.6 - f[i] * 0.6, 0, 1);
        if (appear <= 0) continue;
        let tx = 0;
        let ty = 0;
        let ts = 1;
        if (!reduced) {
          ts = 1 + 0.12 * Math.sin(t * 1.4 + x[i] * 0.025 + y[i] * 0.04);
          const dx = x[i] - px;
          const dy = y[i] - py;
          const d = Math.hypot(dx, dy);
          if (d < RADIUS) {
            const inf = (1 - d / RADIUS) ** 2;
            tx = (dx / (d || 1)) * inf * 22;
            ty = (dy / (d || 1)) * inf * 22;
            ts += inf * 1.1;
          }
          ox[i] += (tx - ox[i]) * 0.12;
          oy[i] += (ty - oy[i]) * 0.12;
          s[i] += (ts - s[i]) * 0.14;
        }
        const r = base * s[i] * appear;
        const cx = x[i] + ox[i];
        const cy = y[i] + oy[i];
        ctx.moveTo(cx + r, cy);
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
      }
      ctx.fill();
    };

    const loop = (time: number) => {
      raf = 0;
      if (!visible) return;
      draw(time);
      raf = requestAnimationFrame(loop);
    };
    const start = () => { if (!raf && !reduced) raf = requestAnimationFrame(loop); };
    const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; };

    const rebuild = () => { build(); if (reduced) draw(0); };

    const onMove = (e: PointerEvent) => { if (e.pointerType === 'mouse') { pointer.x = e.clientX; pointer.y = e.clientY; } };
    const onLeave = () => { pointer.x = -9999; pointer.y = -9999; };
    if (finePointer && !reduced) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start(); else stop();
    });
    io.observe(wrap);

    const ro = new ResizeObserver(rebuild);
    ro.observe(wrap);

    const mo = new MutationObserver(() => { if (reduced) draw(0); });
    mo.observe(document.documentElement, { attributes: true });

    let cancelled = false;
    document.fonts?.ready.then(() => { if (!cancelled) rebuild(); });

    return () => {
      cancelled = true;
      stop();
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [text, reveal]);

  return (
    <div ref={wrapRef} className={`dot-matrix ${className}`}>
      <canvas ref={canvasRef} className="dot-matrix-canvas font-heading" aria-hidden="true" />
      <span className="sr-only">{text}</span>
    </div>
  );
};
