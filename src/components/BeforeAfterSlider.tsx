import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MoveHorizontal, ZoomIn } from 'lucide-react';
import { AFTER_DEMO_IMAGE, BEFORE_DEMO_IMAGE } from '../data/imageAssets';
import { SafeImage } from './SafeImage';
import {
  BEFORE_AFTER_FOCUS_ZONES,
  clampSliderPosition,
  getFocusZonePreset,
  resolveComparisonMode,
  type FocusZoneId,
} from '../utils/beforeAfter';

export function BeforeAfterSlider() {
  const [position, setPosition] = useState(64);
  const [focusZone, setFocusZone] = useState<FocusZoneId>('room');

  const activePreset = getFocusZonePreset(focusZone);
  const comparisonMode = resolveComparisonMode(position);

  const handleSelectZone = (zoneId: FocusZoneId) => {
    const preset = getFocusZonePreset(zoneId);
    setFocusZone(zoneId);
    setPosition(preset.recommendedSplit);
  };

  const detailCards = BEFORE_AFTER_FOCUS_ZONES.filter((z) => z.id !== 'room');

  const imageZoomStyle = {
    transformOrigin: activePreset.transformOrigin,
    transform: `scale(${activePreset.scale})`,
  };

  return (
    <div className="bg-white/75 backdrop-blur-xl rounded-2xl border border-white/90 ring-1 ring-brand/[0.08] overflow-hidden shadow-[0_24px_60px_-24px_rgba(16,29,50,0.18)]">
      {/* Top Bar: Room context + Before / Split / After toggle controls */}
      <div className="px-5 sm:px-6 py-4 border-b border-[#CBD5E1]/45 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
            <span>Melbourne Living Space</span>
            <span aria-hidden="true">·</span>
            <span>Same-Angle Comparison</span>
          </div>
          <h3 className="font-display text-lg font-semibold text-brand">
            {activePreset.treatmentTitle}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Quick View Mode Controls */}
          <div
            role="group"
            aria-label="Comparison view mode"
            className="inline-flex items-center p-1 rounded-lg bg-[#EEF2F6] border border-[#CBD5E1]/60"
          >
            <button
              type="button"
              onClick={() => setPosition(100)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                comparisonMode === 'before'
                  ? 'bg-brand text-white shadow-sm'
                  : 'text-brand/75 hover:text-brand'
              }`}
            >
              Before
            </button>
            <button
              type="button"
              onClick={() => setPosition(activePreset.recommendedSplit)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                comparisonMode === 'split'
                  ? 'bg-white text-brand shadow-sm'
                  : 'text-brand/75 hover:text-brand'
              }`}
            >
              50 / 50 Split
            </button>
            <button
              type="button"
              onClick={() => setPosition(0)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                comparisonMode === 'after'
                  ? 'bg-brand text-white shadow-sm'
                  : 'text-brand/75 hover:text-brand'
              }`}
            >
              After
            </button>
          </div>

          <span className="text-xs font-mono-tabular text-brand/60 whitespace-nowrap shrink-0">
            Split {position}%
          </span>
        </div>
      </div>

      {/* Interactive Stage: Clean room framing keeping couch, rug, glass, and floor in view */}
      <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] select-none overflow-hidden bg-brand">
        {/* After Clean Image (Base full layer) */}
        <div
          style={imageZoomStyle}
          className="absolute inset-0 w-full h-full transition-transform duration-500 ease-editorial motion-reduce:transition-none"
        >
          <SafeImage
            src={AFTER_DEMO_IMAGE}
            alt="Melbourne living room after ShineCraft couch, area rug, glass, and floor cleaning"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Before Image (Pixel-aligned clipped left layer) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <div
            style={imageZoomStyle}
            className="w-full h-full transition-transform duration-500 ease-editorial motion-reduce:transition-none"
          >
            <SafeImage
              src={BEFORE_DEMO_IMAGE}
              alt="Same Melbourne living room before cleaning showing stained couch, soiled area rug, and dusty floor"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Photographic State Labels */}
        {position > 12 && (
          <div className="pointer-events-none absolute top-4 left-4 bg-[#091220]/80 backdrop-blur-md border border-white/20 text-[#F8FAFC] text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm">
            Before Cleaning
          </div>
        )}
        {position < 88 && (
          <div className="pointer-events-none absolute top-4 right-4 bg-white/90 backdrop-blur-md border border-white text-brand text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm">
            After ShineCraft
          </div>
        )}

        {/* Active Focus Note Pill-free scrim footer inside canvas */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#091220]/75 via-[#091220]/30 to-transparent px-5 pb-3.5 pt-10 flex items-end justify-between gap-4">
          <p className="text-xs sm:text-sm text-white/95 font-medium">
            {activePreset.shortNote}
          </p>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-white/80 whitespace-nowrap shrink-0">
            <MoveHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Drag across room</span>
          </span>
        </div>

        {/* Vertical divider line & handle */}
        {position > 0 && position < 100 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white/95 shadow-[0_0_12px_rgba(9,18,32,0.5)]"
            style={{ left: `${position}%` }}
          >
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-11 h-11 rounded-full bg-white/95 backdrop-blur-md text-brand border border-[#CBD5E1] flex items-center justify-center shadow-lg">
              <MoveHorizontal className="w-5 h-5" />
            </div>
          </div>
        )}

        {/* Accessible range input spanning the stage */}
        <input
          type="range"
          min={0}
          max={100}
          value={position}
          onChange={(e) => setPosition(clampSliderPosition(Number(e.target.value)))}
          aria-label="Slide left or right to compare the Melbourne living room before and after ShineCraft cleaning"
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
        />
      </div>

      {/* Inspect Specific Areas From This Exact Same Room */}
      <div className="px-5 sm:px-6 py-4 bg-[#F8FAFC]/80 border-t border-[#CBD5E1]/45 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-brand/80 shrink-0">
          <ZoomIn className="w-4 h-4 text-[#3B828C]" aria-hidden="true" />
          <span>Inspect zone in this room:</span>
        </div>
        <div
          role="group"
          aria-label="Inspect room zone"
          className="flex flex-wrap items-center gap-2"
        >
          {BEFORE_AFTER_FOCUS_ZONES.map((zone) => {
            const isSelected = focusZone === zone.id;
            return (
              <button
                key={zone.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleSelectZone(zone.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  isSelected
                    ? 'bg-brand text-white border-brand shadow-sm'
                    : 'bg-white text-brand/80 border-[#CBD5E1]/80 hover:border-brand/40 hover:text-brand'
                }`}
              >
                {zone.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Single-Space Surface Breakdown & Action */}
      <div className="px-5 sm:px-6 py-5 border-t border-[#CBD5E1]/45 grid grid-cols-1 md:grid-cols-3 gap-5">
        {detailCards.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handleSelectZone(item.id)}
            className={`text-left space-y-1.5 rounded-xl p-3 -m-1.5 transition-colors cursor-pointer ${
              focusZone === item.id
                ? 'bg-[#EEF4F7]'
                : 'hover:bg-[#F1F5F9]/80'
            }`}
          >
            <p className="font-display text-sm font-semibold text-brand">
              {item.treatmentTitle}
            </p>
            <p className="text-xs text-brand/70 leading-relaxed">
              {item.treatmentDetail}
            </p>
          </button>
        ))}
      </div>

      <div className="px-5 sm:px-6 py-4 border-t border-[#CBD5E1]/45 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/60">
        <p className="text-xs text-brand/70">
          Need couch, rug, or whole-room extraction in Melbourne? Request an itemised written quote.
        </p>
        <Link
          to={`/request-a-quote?service=${activePreset.serviceSlug}`}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-brand text-white text-xs font-semibold hover:bg-brand-deep transition-colors whitespace-nowrap shrink-0"
        >
          <span>Quote This Result</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
