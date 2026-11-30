import React, { useEffect, useState } from 'react';
import { Check, Palette, RotateCcw, Save } from 'lucide-react';
import {
  BrandThemeState,
  DEFAULT_PRIMARY_BRAND_COLOR,
  getPresetNameForHex,
  getThemeCssVariables,
  normalizeHexColor,
  THEME_COLOR_PRESETS,
} from '../utils/themeCustomizer';

interface AdminThemeCustomizerProps {
  themeConfig: BrandThemeState;
  onPreviewTheme: (next: BrandThemeState) => void;
  onSaveTheme: (next: BrandThemeState) => Promise<void>;
  busy?: boolean;
}

export function AdminThemeCustomizer({
  themeConfig,
  onPreviewTheme,
  onSaveTheme,
  busy = false,
}: AdminThemeCustomizerProps) {
  const [enabled, setEnabled] = useState(themeConfig.enabled);
  const [selectedHex, setSelectedHex] = useState(
    normalizeHexColor(themeConfig.primaryColor) || DEFAULT_PRIMARY_BRAND_COLOR
  );
  const [hexInput, setHexInput] = useState(
    normalizeHexColor(themeConfig.primaryColor) || DEFAULT_PRIMARY_BRAND_COLOR
  );
  const [hexError, setHexError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const normalized = normalizeHexColor(themeConfig.primaryColor) || DEFAULT_PRIMARY_BRAND_COLOR;
    setEnabled(themeConfig.enabled);
    setSelectedHex(normalized);
    setHexInput(normalized);
    setHexError(null);
  }, [themeConfig.enabled, themeConfig.primaryColor]);

  const activeVars = getThemeCssVariables({ enabled, primaryColor: selectedHex });

  const applyDraft = (nextEnabled: boolean, nextHex: string) => {
    const normalized = normalizeHexColor(nextHex) || DEFAULT_PRIMARY_BRAND_COLOR;
    onPreviewTheme({
      enabled: nextEnabled,
      primaryColor: normalized,
      presetName: getPresetNameForHex(normalized),
    });
  };

  const handleToggleEnabled = () => {
    const nextEnabled = !enabled;
    setEnabled(nextEnabled);
    applyDraft(nextEnabled, selectedHex);
  };

  const handleSelectColor = (rawHex: string) => {
    const normalized = normalizeHexColor(rawHex);
    if (!normalized) return;
    setSelectedHex(normalized);
    setHexInput(normalized);
    setHexError(null);
    setEnabled(true);
    applyDraft(true, normalized);
  };

  const handleHexTextChange = (value: string) => {
    setHexInput(value);
    const normalized = normalizeHexColor(value);
    if (normalized) {
      setSelectedHex(normalized);
      setHexError(null);
      setEnabled(true);
      applyDraft(true, normalized);
    } else {
      setHexError('Enter a valid 3 or 6 character hex code (e.g. #101D32).');
    }
  };

  const handleSave = async () => {
    const normalized = normalizeHexColor(hexInput);
    if (!normalized) {
      setHexError('Enter a valid hex code before saving.');
      return;
    }
    setSaving(true);
    try {
      await onSaveTheme({
        enabled,
        primaryColor: normalized,
        presetName: getPresetNameForHex(normalized),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setEnabled(false);
    setSelectedHex(DEFAULT_PRIMARY_BRAND_COLOR);
    setHexInput(DEFAULT_PRIMARY_BRAND_COLOR);
    setHexError(null);
    const defaultState: BrandThemeState = {
      enabled: false,
      primaryColor: DEFAULT_PRIMARY_BRAND_COLOR,
      presetName: 'Original Deep Navy',
    };
    onPreviewTheme(defaultState);
    setSaving(true);
    try {
      await onSaveTheme(defaultState);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      aria-label="Theme Customizer"
      className="rounded-xl border border-[#B6C5D2]/40 bg-white p-6 shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-start gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-sm transition-colors"
            style={{ backgroundColor: activeVars['--sc-navy'] }}
          >
            <Palette className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-brand">
              Brand Theme Customizer
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Toggle custom branding to dynamically update the primary brand color (default{' '}
              <span className="font-mono font-semibold text-brand">#101D32</span>) and CSS
              variables across the entire application.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-600">
            {enabled ? 'Custom Theme Active' : 'Default Brand (#101D32)'}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            aria-label="Toggle custom primary brand color"
            onClick={handleToggleEnabled}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
              enabled
                ? 'border-[#20C7C6] bg-[#20C7C6]'
                : 'border-slate-300 bg-slate-200'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                enabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div>
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Curated Brand Palettes
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {THEME_COLOR_PRESETS.map((preset) => {
                const isSelected = selectedHex === preset.hex;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectColor(preset.hex)}
                    aria-label={`Select ${preset.name} (${preset.hex})`}
                    className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-xs transition ${
                      isSelected
                        ? 'border-brand bg-brand/5 font-semibold text-brand ring-1 ring-brand/20'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-black/10 text-white"
                      style={{ backgroundColor: preset.hex }}
                    >
                      {isSelected && <Check className="h-3 w-3" />}
                    </span>
                    <span className="min-w-0 truncate">
                      <span className="block truncate">{preset.name}</span>
                      <span className="block font-mono text-[10px] text-slate-500">
                        {preset.hex}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="brandColorPicker"
                className="mb-1.5 block text-xs font-semibold text-brand"
              >
                Color Picker
              </label>
              <div className="flex items-center gap-3 rounded-lg border border-[#B6C5D2] bg-slate-50 px-3 py-1.5">
                <input
                  id="brandColorPicker"
                  type="color"
                  aria-label="Primary brand color picker"
                  value={selectedHex}
                  onChange={(e) => handleSelectColor(e.target.value)}
                  className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <span className="font-mono text-xs font-semibold text-brand">
                  {selectedHex}
                </span>
              </div>
            </div>

            <div>
              <label
                htmlFor="brandColorHexInput"
                className="mb-1.5 block text-xs font-semibold text-brand"
              >
                Hex Code
              </label>
              <input
                id="brandColorHexInput"
                type="text"
                aria-label="Primary brand hex code"
                value={hexInput}
                onChange={(e) => handleHexTextChange(e.target.value)}
                placeholder="#101D32"
                className="w-full rounded-lg border border-[#B6C5D2] px-3 py-2 font-mono text-sm uppercase text-brand focus:border-brand focus:outline-none"
              />
              {hexError && (
                <p className="mt-1 text-xs font-medium text-rose-600">{hexError}</p>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 lg:col-span-5">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Live CSS Variable Preview
            </div>
            <div className="mt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 border border-slate-200/80">
                <span className="font-mono text-slate-600">--sc-navy</span>
                <span className="inline-flex items-center gap-2 font-mono font-semibold text-brand">
                  <span
                    className="h-3.5 w-3.5 rounded border border-black/10"
                    style={{ backgroundColor: activeVars['--sc-navy'] }}
                  />
                  {activeVars['--sc-navy']}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 border border-slate-200/80">
                <span className="font-mono text-slate-600">--sc-deep-navy</span>
                <span className="inline-flex items-center gap-2 font-mono font-semibold text-brand">
                  <span
                    className="h-3.5 w-3.5 rounded border border-black/10"
                    style={{ backgroundColor: activeVars['--sc-deep-navy'] }}
                  />
                  {activeVars['--sc-deep-navy']}
                </span>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white p-3">
              <span className="rounded-md bg-brand px-3 py-1.5 text-xs font-semibold text-white">
                Primary CTA
              </span>
              <span className="rounded-md bg-brand-deep px-3 py-1.5 text-xs font-semibold text-white">
                Header / Footer
              </span>
              <span className="text-xs font-semibold text-brand">Heading Text</span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleSave}
              disabled={busy || saving || Boolean(hexError)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#20C7C6] px-4 py-2 text-xs font-bold text-brand-deep transition hover:bg-[#3ad8d7] disabled:opacity-50 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? 'Saving...' : 'Save Theme'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              disabled={busy || saving}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset #101D32
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
