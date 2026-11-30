import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, FileText, MapPin, Search, Wrench, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { searchSiteIndex, SearchResultItem } from '../utils/siteSearch';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const { services, locations } = useSite();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const results = useMemo(() => {
    return searchSiteIndex(query, services, locations);
  }, [query, services, locations]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      const t = window.setTimeout(() => inputRef.current?.focus(), 50);
      return () => window.clearTimeout(t);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (results.length > 0 ? (prev - 1 + results.length) % results.length : 0));
      } else if (e.key === 'Enter' && results.length > 0) {
        e.preventDefault();
        const chosen = results[selectedIndex] || results[0];
        if (chosen) {
          navigate(chosen.to);
          onClose();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, results, selectedIndex, navigate, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  const getCategoryIcon = (cat: SearchResultItem['category']) => {
    switch (cat) {
      case 'Service':
        return <Wrench className="w-4 h-4 text-[#3B828C]" aria-hidden="true" />;
      case 'Location':
        return <MapPin className="w-4 h-4 text-[#20C7C6]" aria-hidden="true" />;
      case 'FAQ':
      case 'Page':
      default:
        return <FileText className="w-4 h-4 text-brand/60" aria-hidden="true" />;
    }
  };

  return createPortal(
    <div
      data-testid="search-modal-root"
      className="fixed inset-0 z-50 overflow-y-auto px-4 py-16 sm:py-24 flex items-start justify-center"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-brand-deep/50 backdrop-blur-md"
      />

      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Search cleaning services and locations"
        initial={{ opacity: 0, scale: 0.96, y: -16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: -16 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-2xl rounded-2xl bg-white/92 backdrop-blur-2xl backdrop-saturate-150 border border-white/95 ring-1 ring-brand/15 shadow-[0_32px_68px_-20px_rgba(16,29,50,0.38)] overflow-hidden flex flex-col z-10 text-brand"
      >
        <div className="relative px-6 py-4 border-b border-[#CBD5E1]/60 flex items-center gap-3 bg-white/60">
          <Search className="w-5 h-5 text-brand/50 shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search cleaning services, Melbourne suburbs, quotes, FAQs..."
            aria-label="Search site query"
            className="w-full bg-transparent text-base sm:text-lg text-brand placeholder:text-brand/40 focus:outline-none"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="p-1.5 rounded-lg text-brand/50 hover:text-brand hover:bg-brand/5 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="px-2.5 py-1 rounded-lg text-xs font-semibold text-brand/70 bg-brand/5 border border-brand/10 hover:bg-brand/10 transition-colors cursor-pointer"
          >
            ESC
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-1.5">
          {results.length === 0 ? (
            <div className="py-14 px-6 text-center space-y-3">
              <p className="text-base font-semibold text-brand">No results found for “{query}”</p>
              <p className="text-sm text-brand/65 max-w-sm mx-auto">
                Try searching for “carpet”, “end of lease”, “Southbank”, “pricing”, or “quote”.
              </p>
            </div>
          ) : (
            results.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => {
                    navigate(item.to);
                    onClose();
                  }}
                  className={`w-full text-left px-4 py-3 rounded-xl flex items-center justify-between gap-4 transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-brand text-white shadow-md'
                      : 'hover:bg-brand/5 text-brand'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                        isSelected ? 'bg-white/15 text-white' : 'bg-brand/5 border border-brand/10'
                      }`}
                    >
                      {getCategoryIcon(item.category)}
                    </span>
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-sm font-semibold truncate">
                          {item.title}
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                            isSelected
                              ? 'bg-white/20 text-white'
                              : 'bg-brand/8 text-brand/70'
                          }`}
                        >
                          {item.category}
                        </span>
                      </div>
                      <p
                        className={`text-xs truncate ${
                          isSelected ? 'text-white/80' : 'text-brand/65'
                        }`}
                      >
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  <ArrowRight
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isSelected ? 'text-white translate-x-0.5' : 'text-brand/40'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })
          )}
        </div>

        <div className="px-6 py-3 border-t border-[#CBD5E1]/50 bg-white/50 flex flex-wrap items-center justify-between gap-2 text-xs text-brand/60">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-brand/10 font-mono text-[11px]">↑</kbd>{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-brand/10 font-mono text-[11px]">↓</kbd> to navigate
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-brand/10 font-mono text-[11px]">↵</kbd> to select
            </span>
          </div>
          <span className="font-medium text-brand/75">ShineCraft Melbourne Search</span>
        </div>
      </motion.div>
    </div>,
    document.body
  );
}
