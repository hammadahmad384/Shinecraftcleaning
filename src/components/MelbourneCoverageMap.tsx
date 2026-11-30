import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Search } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { ServiceAreaItem } from '../types/shinecraft';

export function MelbourneCoverageMap() {
  const { locations, loading } = useSite();
  const [selectedSlug, setSelectedSlug] = useState<string>('melbourne-cbd');
  const [postcodeQuery, setPostcodeQuery] = useState('');
  const [postcodeStatus, setPostcodeStatus] = useState<string | null>(null);

  const selectedArea: ServiceAreaItem | undefined = useMemo(
    () => locations.find((l) => l.slug === selectedSlug) || locations[0],
    [locations, selectedSlug]
  );

  const handlePostcodeCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = postcodeQuery.trim();
    if (!trimmed) return;
    try {
      const res = await fetch(`/api/public/suburb-check?postcode=${encodeURIComponent(trimmed)}`);
      const data = await res.json();
      if (!res.ok || !data.valid) {
        setPostcodeStatus(data.message || 'Please enter a valid 4-digit Victorian postcode.');
      } else if (data.matchedAreas?.length > 0) {
        setSelectedSlug(data.matchedAreas[0].slug);
        setPostcodeStatus(
          `Confirmed coverage for ${data.matchedAreas[0].suburb} (${trimmed}).`
        );
      } else if (data.isMelbourneMetro) {
        setPostcodeStatus(
          `Postcode ${trimmed} is within Greater Melbourne. Submit a quote request to confirm team availability.`
        );
      } else {
        setPostcodeStatus(
          `Postcode ${trimmed} is in regional Victoria. Contact ShineCraft to check custom travel availability.`
        );
      }
    } catch {
      setPostcodeStatus('Unable to verify postcode right now.');
    }
  };

  // Normalize lat/lng to SVG viewport coordinates (Melbourne metro bounding box)
  const projectCoords = (latStr: string | null, lngStr: string | null) => {
    const lat = latStr ? Number(latStr) : -37.8136;
    const lng = lngStr ? Number(lngStr) : 144.9631;
    const minLng = 144.86;
    const maxLng = 145.06;
    const minLat = -37.92;
    const maxLat = -37.72;
    const x = 40 + ((lng - minLng) / (maxLng - minLng)) * 520;
    const y = 320 - ((lat - minLat) / (maxLat - minLat)) * 280;
    return {
      x: Math.max(30, Math.min(570, x)),
      y: Math.max(30, Math.min(330, y)),
    };
  };

  return (
    <div className="bg-white/72 backdrop-blur-xl rounded-2xl border border-white/90 ring-1 ring-brand/[0.07] overflow-hidden shadow-[0_20px_50px_-24px_rgba(16,29,50,0.16)]">
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Interactive Melbourne Suburb Map Canvas */}
        <div className="lg:col-span-7 bg-gradient-to-br from-brand via-brand to-brand-deep text-[#F5F8FA] p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                Melbourne Coverage Explorer
              </h3>
              <p className="text-xs text-[#B6C5D2]">
                Select a suburb pin to inspect service availability across Melbourne.
              </p>
            </div>
            <span className="text-xs font-mono-tabular text-[#CBD5E1]">
              {loading && locations.length === 0
                ? 'Loading Melbourne suburbs...'
                : `${locations.length} Published Suburbs`}
            </span>
          </div>

          <div className="relative rounded-xl bg-white/[0.04] backdrop-blur-md border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] overflow-hidden">
            <svg
              viewBox="0 0 600 360"
              className="w-full h-auto block"
              role="img"
              aria-label="Interactive Melbourne service area map"
            >
              {/* Subtle bay & Yarra River geographic curves */}
              <path
                d="M0 285 Q180 265 290 295 T600 335 L600 360 L0 360 Z"
                fill="#102744"
              />
              <path
                d="M0 215 Q160 225 250 195 T450 185 T600 155"
                fill="none"
                stroke="#64748B"
                strokeOpacity="0.32"
                strokeWidth="2.5"
              />
              {/* Radial coverage rings */}
              <circle
                cx="300"
                cy="185"
                r="75"
                fill="none"
                stroke="#B6C5D2"
                strokeOpacity="0.14"
                strokeDasharray="4 4"
              />
              <circle
                cx="300"
                cy="185"
                r="145"
                fill="none"
                stroke="#B6C5D2"
                strokeOpacity="0.1"
                strokeDasharray="4 4"
              />

              {locations.map((loc) => {
                const { x, y } = projectCoords(loc.lat, loc.lng);
                const isSelected = selectedArea?.slug === loc.slug;
                return (
                  <g
                    key={loc.slug}
                    onClick={() => setSelectedSlug(loc.slug)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`Select ${loc.suburb} (${loc.postcode})`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedSlug(loc.slug);
                      }
                    }}
                  >
                    <circle
                      cx={x}
                      cy={y}
                      r={isSelected ? 10 : 6}
                      fill={isSelected ? '#FFFFFF' : '#94A3B8'}
                      stroke={isSelected ? '#3B828C' : 'var(--sc-deep-navy)'}
                      strokeWidth={isSelected ? '3' : '2'}
                    />
                    <text
                      x={x}
                      y={y - 12}
                      textAnchor="middle"
                      fontSize={isSelected ? '11' : '9'}
                      fontWeight={isSelected ? '700' : '500'}
                      fill={isSelected ? '#FFFFFF' : '#CBD5E1'}
                    >
                      {loc.suburb}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Postcode Checker & Selected Suburb Details */}
        <div className="lg:col-span-5 p-6 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <form onSubmit={handlePostcodeCheck} className="space-y-2">
              <label
                htmlFor="postcode-check"
                className="block text-xs font-semibold text-brand/75"
              >
                Check Victorian Postcode
              </label>
              <div className="flex gap-2">
                <input
                  id="postcode-check"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={postcodeQuery}
                  onChange={(e) => setPostcodeQuery(e.target.value)}
                  placeholder="e.g. 3000"
                  className="flex-1 px-3.5 py-2 rounded-lg bg-white/75 backdrop-blur-sm border border-[#CBD5E1] text-sm text-brand focus:outline-none focus:border-brand tabular-nums"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand text-[#F5F8FA] text-sm font-semibold hover:bg-brand-deep transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Search className="w-4 h-4" aria-hidden="true" />
                  <span>Check</span>
                </button>
              </div>
              {postcodeStatus && (
                <p className="text-xs text-brand bg-white/75 backdrop-blur-sm border border-[#CBD5E1] px-3 py-2 rounded-lg">
                  {postcodeStatus}
                </p>
              )}
            </form>

            {selectedArea && (
              <div className="space-y-3 pt-2 border-t border-[#B6C5D2]/30">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#3B828C]" aria-hidden="true" />
                    <h4 className="font-display text-lg font-semibold text-brand">
                      {selectedArea.suburb}
                    </h4>
                  </div>
                  <span className="text-xs font-mono-tabular text-brand/70">
                    VIC {selectedArea.postcode} · {selectedArea.region}
                  </span>
                </div>
                <p className="text-sm text-brand/80 leading-relaxed">
                  {selectedArea.introText}
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <Link
                    to={`/locations/${selectedArea.slug}`}
                    className="text-sm font-semibold text-brand hover:text-[#3B828C] transition-colors"
                  >
                    View {selectedArea.suburb} Page →
                  </Link>
                  <Link
                    to={`/request-a-quote?suburb=${encodeURIComponent(selectedArea.suburb)}&postcode=${encodeURIComponent(selectedArea.postcode)}`}
                    className="text-sm font-semibold text-[#3B828C] hover:underline"
                  >
                    Quote for {selectedArea.suburb}
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-[#B6C5D2]/30">
            <p className="text-xs text-brand/65 mb-2">Quick jump to published suburbs:</p>
            <div className="flex flex-wrap gap-1.5">
              {locations.map((loc) => (
                <button
                  key={loc.slug}
                  type="button"
                  onClick={() => setSelectedSlug(loc.slug)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer border ${
                    selectedArea?.slug === loc.slug
                      ? 'bg-brand text-[#F5F8FA] border-brand'
                      : 'bg-white/60 backdrop-blur-sm text-brand/85 border-[#CBD5E1]/70 hover:bg-white'
                  }`}
                >
                  {loc.suburb}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
