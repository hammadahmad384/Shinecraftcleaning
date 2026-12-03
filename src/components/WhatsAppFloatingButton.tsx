import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { buildWhatsAppQuoteUrl, resolveWhatsAppPhone } from '../utils/validation';
import { trackEvent } from '../utils/analytics';

const QUICK_SERVICES = [
  'Carpet Cleaning',
  'Couch Cleaning',
  'Rug Cleaning',
  'Sofa & Upholstery',
  'Mattress Cleaning',
  'Window Cleaning',
  'House Cleaning',
];

function WhatsAppBrandIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12.04 2C6.51 2 2.02 6.49 2.02 12.02c0 1.77.46 3.5 1.34 5.02L2 22l5.1-1.34a9.97 9.97 0 0 0 4.94 1.31h.01c5.52 0 10.01-4.49 10.01-10.02A9.95 9.95 0 0 0 12.04 2Zm5.82 14.23c-.25.7-1.44 1.34-1.99 1.42-.51.08-1.15.11-1.85-.11-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.6-.37.8-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.84 2.06.92 2.21.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.18-.32.39-.45.52-.15.15-.31.31-.13.61.18.3.79 1.3 1.7 2.11 1.17 1.04 2.15 1.37 2.45 1.52.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.67-.15.27.1 1.75.83 2.05.98.3.15.5.22.57.35.08.12.08.73-.17 1.43Z" />
    </svg>
  );
}

interface WhatsAppFloatingButtonProps {
  open?: boolean;
  onToggle?: () => void;
  onClose?: () => void;
  embedded?: boolean;
  showTrigger?: boolean;
}

export function WhatsAppFloatingButton({
  open: controlledOpen,
  onToggle,
  onClose,
  embedded = false,
  showTrigger = true,
}: WhatsAppFloatingButtonProps = {}) {
  const { whatsappAdminPhone, businessSettings } = useSite();
  const [internalOpen, setInternalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(QUICK_SERVICES[0]);
  const [suburb, setSuburb] = useState('');
  const [note, setNote] = useState('');

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

  const handleClose = () => {
    if (onClose) onClose();
    if (!isControlled) setInternalOpen(false);
  };

  const handleToggle = () => {
    if (onToggle) onToggle();
    if (!isControlled) setInternalOpen((prev) => !prev);
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (onClose) onClose();
        if (!isControlled) setInternalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, isControlled]);

  const targetPhone = resolveWhatsAppPhone(
    whatsappAdminPhone,
    businessSettings?.officialPhone
  );

  const waUrl = buildWhatsAppQuoteUrl(targetPhone, {
    services: selectedService ? [selectedService] : [],
    suburb: suburb.trim() || undefined,
    customMessage: note.trim() || undefined,
  });

  return (
    <div
      data-testid="whatsapp-floating-widget"
      className={
        embedded
          ? 'flex flex-col items-end gap-3'
          : 'fixed bottom-5 right-5 z-30 flex flex-col items-end gap-3'
      }
    >
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="WhatsApp quick inquiry"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="w-[320px] max-w-[calc(100vw-2rem)] rounded-2xl bg-white/85 backdrop-blur-2xl backdrop-saturate-150 border border-white/90 ring-1 ring-brand/10 shadow-[0_28px_60px_-16px_rgba(16,29,50,0.3)] overflow-hidden text-brand"
          >
            <div className="bg-brand/95 backdrop-blur-md text-white px-4 py-3.5 flex items-center justify-between gap-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full bg-[#25D366]/15 text-[#25D366] flex items-center justify-center shrink-0">
                  <WhatsAppBrandIcon className="w-4 h-4" />
                </span>
                <div>
                  <p className="font-display text-sm font-semibold leading-tight">
                    WhatsApp Quick Inquiry
                  </p>
                  <p className="text-[11px] text-[#CBD5E1]">ShineCraft Melbourne</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close WhatsApp inquiry panel"
                onClick={handleClose}
                className="p-1.5 rounded-lg text-[#CBD5E1] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3.5 text-sm">
              <div>
                <label
                  htmlFor="wa-quick-service"
                  className="block text-xs font-semibold text-[#475569] mb-1"
                >
                  Service Needed
                </label>
                <select
                  id="wa-quick-service"
                  value={selectedService}
                  onChange={(e) => setSelectedService(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1]/80 bg-white/75 backdrop-blur-sm text-sm text-brand focus:outline-none focus:border-brand"
                >
                  {QUICK_SERVICES.map((svc) => (
                    <option key={svc} value={svc}>
                      {svc}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="wa-quick-suburb"
                  className="block text-xs font-semibold text-[#475569] mb-1"
                >
                  Melbourne Suburb (optional)
                </label>
                <input
                  id="wa-quick-suburb"
                  type="text"
                  value={suburb}
                  onChange={(e) => setSuburb(e.target.value)}
                  placeholder="e.g. Southbank 3006"
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1]/80 bg-white/75 backdrop-blur-sm text-sm text-brand focus:outline-none focus:border-brand"
                />
              </div>

              <div>
                <label
                  htmlFor="wa-quick-note"
                  className="block text-xs font-semibold text-[#475569] mb-1"
                >
                  Quick Message (optional)
                </label>
                <textarea
                  id="wa-quick-note"
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Bedrooms, timing, or questions..."
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1]/80 bg-white/75 backdrop-blur-sm text-sm text-brand resize-none focus:outline-none focus:border-brand"
                />
              </div>

              {waUrl ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    trackEvent('whatsapp_click', { source: 'floating_widget' });
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-brand text-white text-sm font-semibold hover:bg-brand-surface transition-colors"
                >
                  <WhatsAppBrandIcon className="w-4 h-4 text-[#25D366]" />
                  <span>Start WhatsApp Chat</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              ) : (
                <div className="space-y-2.5">
                  <p className="text-xs text-[#475569] bg-[#F1F5F9] border border-[#CBD5E1]/80 rounded-lg px-3 py-2 leading-relaxed">
                    WhatsApp direct chat activates once <code className="font-mono-tabular">WHATSAPP_ADMIN_PHONE</code> is configured in environment settings.
                  </p>
                  <Link
                    to="/request-a-quote"
                    onClick={handleClose}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-brand text-white text-sm font-semibold hover:bg-brand-surface transition-colors"
                  >
                    <span>Request Quote Online</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {showTrigger && (
        <button
          type="button"
          aria-label={open ? 'Close WhatsApp chat' : 'Chat on WhatsApp'}
          aria-expanded={open}
          onClick={handleToggle}
          className="inline-flex items-center justify-center gap-2.5 h-12 w-12 sm:w-auto sm:px-4 rounded-full bg-brand/90 backdrop-blur-xl text-white text-xs font-semibold shadow-[0_14px_34px_-8px_rgba(16,29,50,0.5)] border border-white/25 hover:bg-brand active:scale-[0.97] transition-all duration-200 ease-editorial cursor-pointer whitespace-nowrap"
        >
          <WhatsAppBrandIcon className="w-5 h-5 text-[#25D366] shrink-0" />
          <span className="hidden sm:inline">WhatsApp Chat</span>
        </button>
      )}
    </div>
  );
}
