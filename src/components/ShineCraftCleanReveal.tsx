import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ShineCraftLogo } from './ShineCraftLogo';
import { computeBrushSweepPose } from '../utils/revealTrajectory';

interface ShineCraftCleanRevealProps {
  enabled?: boolean;
  onComplete?: () => void;
}

const SESSION_KEY = 'shinecraft_reveal_done_v1';
const SWEEP_DURATION_MS = 950;

export function ShineCraftCleanReveal({
  enabled = true,
  onComplete,
}: ShineCraftCleanRevealProps) {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (params.get('reveal') === '1') return enabled;
    if (sessionStorage.getItem(SESSION_KEY) === '1') return false;
    return enabled;
  });

  const [fadingOut, setFadingOut] = useState(false);
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const brushNodeRef = useRef<HTMLDivElement | null>(null);
  const prevPosRef = useRef<{ x: number; y: number } | null>(null);
  const finishedRef = useRef(false);

  const completeIntro = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // ignore storage failure
    }
    setFadingOut(true);
    window.setTimeout(() => {
      setVisible(false);
      onComplete?.();
    }, 240);
  };

  useEffect(() => {
    if (!enabled && visible) {
      setVisible(false);
    }
  }, [enabled, visible]);

  // Synchronously paint lightweight frosted-glass veil and animate crisp vector squeegee sweep
  useLayoutEffect(() => {
    if (!visible) return;
    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    maskCanvas.width = Math.floor(width * dpr);
    maskCanvas.height = Math.floor(height * dpr);
    const ctx = maskCanvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, 'rgba(241, 245, 249, 0.72)');
    grad.addColorStop(0.5, 'rgba(232, 238, 245, 0.72)');
    grad.addColorStop(1, 'rgba(222, 230, 238, 0.74)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    for (let s = 0; s < 10; s++) {
      const sx = ((s * 0.13 + 0.07) % 1) * width;
      const sy = ((s * 0.29 + 0.11) % 1) * height;
      const cloud = ctx.createRadialGradient(sx, sy, 12, sx, sy, 180);
      cloud.addColorStop(0, 'rgba(148, 163, 184, 0.14)');
      cloud.addColorStop(1, 'rgba(148, 163, 184, 0)');
      ctx.fillStyle = cloud;
      ctx.beginPath();
      ctx.arc(sx, sy, 180, 0, Math.PI * 2);
      ctx.fill();
    }

    prevPosRef.current = { x: -120, y: height * 0.31 };

    let rafId = 0;
    let startTime: number | null = null;
    let cancelled = false;

    const tick = (timestamp: number) => {
      if (cancelled || finishedRef.current) return;
      if (startTime === null) startTime = timestamp;
      const rawT = Math.min(1, (timestamp - startTime) / SWEEP_DURATION_MS);
      const pose = computeBrushSweepPose(rawT);

      const screenX = pose.normX * width;
      const screenY = pose.normY * height;
      const prev = prevPosRef.current || { x: screenX, y: screenY };

      const brushRadius = Math.max(105, Math.min(width * 0.28, height * 0.26));
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      const steps = Math.max(1, Math.ceil(Math.hypot(screenX - prev.x, screenY - prev.y) / 22));
      for (let s = 0; s <= steps; s++) {
        const ix = prev.x + ((screenX - prev.x) * s) / steps;
        const iy = prev.y + ((screenY - prev.y) * s) / steps;
        const eraseGrad = ctx.createRadialGradient(
          ix,
          iy,
          brushRadius * 0.35,
          ix,
          iy,
          brushRadius
        );
        eraseGrad.addColorStop(0, 'rgba(0,0,0,1)');
        eraseGrad.addColorStop(0.76, 'rgba(0,0,0,0.92)');
        eraseGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = eraseGrad;
        ctx.beginPath();
        ctx.arc(ix, iy, brushRadius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      prevPosRef.current = { x: screenX, y: screenY };

      if (brushNodeRef.current) {
        const tiltDeg = pose.rotZ * (180 / Math.PI) * 0.85;
        brushNodeRef.current.style.transform = `translate3d(${screenX}px, ${screenY}px, 0) translate(-50%, -50%) rotate(${tiltDeg.toFixed(1)}deg)`;
      }

      if (rawT >= 1) {
        ctx.clearRect(0, 0, width, height);
        completeIntro();
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') completeIntro();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [visible]);

  if (!visible || typeof document === 'undefined') return null;

  return createPortal(
    <div
      data-testid="shinecraft-clean-reveal"
      aria-label="ShineCraft visual clean reveal animation"
      className={`pointer-events-none fixed inset-0 z-50 overflow-hidden transition-opacity duration-200 ${
        fadingOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <canvas
        ref={maskCanvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Precision Lightweight Vector Squeegee */}
      <div
        ref={brushNodeRef}
        aria-hidden="true"
        className="absolute top-0 left-0 w-36 sm:w-44 pointer-events-none will-change-transform drop-shadow-[0_18px_28px_rgba(16,29,50,0.28)]"
        style={{ transform: 'translate3d(-200px, 30vh, 0)' }}
      >
        <svg viewBox="0 0 180 120" fill="none" className="w-full h-auto">
          {/* Ergonomic handle */}
          <path
            d="M84 48 L96 48 L104 12 C104 7 100 4 90 4 C80 4 76 7 76 12 Z"
            fill="#101D32"
          />
          <rect x="82" y="10" width="16" height="24" rx="6" fill="#3B828C" />
          {/* Brushed aluminum neck */}
          <rect x="78" y="44" width="24" height="12" rx="3" fill="#CBD5E1" />
          {/* Squeegee head */}
          <rect x="14" y="54" width="152" height="22" rx="8" fill="#162742" />
          <rect x="16" y="72" width="148" height="8" rx="3" fill="#3B828C" />
          {/* Silicone wiper lip */}
          <rect x="12" y="79" width="156" height="6" rx="2" fill="#E2E8F0" />
          {/* Precision rivets */}
          <circle cx="42" cy="64" r="3" fill="#CBD5E1" />
          <circle cx="138" cy="64" r="3" fill="#CBD5E1" />
        </svg>
      </div>

      <div className="pointer-events-none absolute bottom-6 left-6 z-20">
        <div className="bg-brand px-4 py-2 rounded-xl border border-white/15 shadow-lg">
          <ShineCraftLogo variant="light" size="sm" />
        </div>
      </div>

      <div className="pointer-events-auto absolute bottom-6 right-6 z-20">
        <button
          type="button"
          onClick={completeIntro}
          className="px-4 py-2 rounded-lg bg-brand text-[#F8FAFC] text-xs font-semibold tracking-wide border border-white/20 hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white transition-colors cursor-pointer whitespace-nowrap"
        >
          Skip Intro
        </button>
      </div>
    </div>,
    document.body
  );
}
