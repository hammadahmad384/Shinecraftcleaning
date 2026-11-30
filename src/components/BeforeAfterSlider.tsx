import { useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { AFTER_DEMO_IMAGE, BEFORE_DEMO_IMAGE } from '../data/melbourneSeed';
import { SafeImage } from './SafeImage';

export function BeforeAfterSlider() {
  const [position, setPosition] = useState(52);

  return (
    <div className="bg-white/72 backdrop-blur-xl rounded-2xl border border-white/90 ring-1 ring-brand/[0.07] overflow-hidden shadow-[0_20px_50px_-24px_rgba(16,29,50,0.16)]">
      <div className="px-6 py-4 border-b border-[#CBD5E1]/45 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-semibold text-brand">
            Living Area & Carpet Refresh Comparison
          </h3>
          <p className="text-xs text-brand/65">
            Illustrative residential living room and carpet refresh preview.
          </p>
        </div>
        <span className="text-xs font-mono-tabular text-brand/60">
          Drag slider · {position}%
        </span>
      </div>

      <div className="relative w-full aspect-[16/9] sm:aspect-[16/8] select-none overflow-hidden bg-brand">
        {/* After Clean Image (Base full layer) */}
        <SafeImage
          src={AFTER_DEMO_IMAGE}
          alt="Illustrative living room carpet and sofa after deep cleaning"
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Before Image (Clipped left layer) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <SafeImage
            src={BEFORE_DEMO_IMAGE}
            alt="Illustrative living room carpet and sofa before deep cleaning"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Labels */}
        <div className="pointer-events-none absolute top-4 left-4 bg-brand-deep/70 backdrop-blur-md border border-white/20 text-[#F5F8FA] text-xs font-semibold px-3 py-1.5 rounded-lg">
          Before (Demo)
        </div>
        <div className="pointer-events-none absolute top-4 right-4 bg-white/80 backdrop-blur-md border border-white/90 text-brand text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm">
          After (Demo)
        </div>

        {/* Vertical divider line & handle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white/90 shadow"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-white/85 backdrop-blur-md text-brand border border-white flex items-center justify-center shadow-lg">
            <MoveHorizontal className="w-5 h-5" />
          </div>
        </div>

        {/* Accessible range input */}
        <input
          type="range"
          min={5}
          max={95}
          value={position}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-label="Slide to compare before and after cleaning result"
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
        />
      </div>
    </div>
  );
}
