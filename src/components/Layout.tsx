import React, { Suspense, lazy, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { AudioLines } from 'lucide-react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

const LazyWhatsAppFloatingButton = lazy(() =>
  import('./WhatsAppFloatingButton').then((m) => ({ default: m.WhatsAppFloatingButton }))
);
const LazyVoiceAgentWidget = lazy(() =>
  import('./VoiceAgentWidget').then((m) => ({ default: m.VoiceAgentWidget }))
);

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const [activeDockPanel, setActiveDockPanel] = useState<'voice' | 'whatsapp' | null>(null);
  const [mountedVoice, setMountedVoice] = useState(false);
  const [mountedWhatsApp, setMountedWhatsApp] = useState(false);

  const togglePanel = (panel: 'voice' | 'whatsapp') => {
    if (panel === 'voice') setMountedVoice(true);
    if (panel === 'whatsapp') setMountedWhatsApp(true);
    setActiveDockPanel((prev) => (prev === panel ? null : panel));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FA] text-brand">
      <Navbar />
      <motion.main
        key={location.pathname}
        initial={{ opacity: 0.92, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="flex-1"
      >
        {children}
      </motion.main>
      <Footer />

      <div
        data-testid="floating-concierge-dock"
        className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-30 flex flex-col items-end gap-3 max-w-[calc(100vw-2rem)]"
      >
        {mountedVoice && (
          <Suspense fallback={null}>
            <LazyVoiceAgentWidget
              open={activeDockPanel === 'voice'}
              onToggle={() => togglePanel('voice')}
              onClose={() => setActiveDockPanel(null)}
              showTrigger={false}
            />
          </Suspense>
        )}

        {mountedWhatsApp && (
          <Suspense fallback={null}>
            <LazyWhatsAppFloatingButton
              embedded
              open={activeDockPanel === 'whatsapp'}
              onToggle={() => togglePanel('whatsapp')}
              onClose={() => setActiveDockPanel(null)}
              showTrigger={false}
            />
          </Suspense>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="voice-agent-trigger"
            aria-label={
              activeDockPanel === 'voice' ? 'Close Voice Assistant' : 'Open Voice Assistant'
            }
            aria-expanded={activeDockPanel === 'voice'}
            onClick={() => togglePanel('voice')}
            className={`inline-flex items-center justify-center gap-2 h-12 px-3.5 sm:px-4 rounded-full backdrop-blur-xl text-xs font-semibold shadow-[0_14px_34px_-8px_rgba(16,29,50,0.45)] border active:scale-[0.97] transition-all duration-200 ease-editorial cursor-pointer whitespace-nowrap ${
              activeDockPanel === 'voice'
                ? 'bg-[#3B828C] text-white border-white/40'
                : 'bg-brand/90 text-white border-white/25 hover:bg-brand'
            }`}
          >
            <AudioLines className="w-4 h-4 text-[#94E2E0] shrink-0" />
            <span>Voice Assistant</span>
          </button>

          <button
            type="button"
            data-testid="whatsapp-dock-trigger"
            aria-label={
              activeDockPanel === 'whatsapp' ? 'Close WhatsApp chat' : 'Chat on WhatsApp'
            }
            aria-expanded={activeDockPanel === 'whatsapp'}
            onClick={() => togglePanel('whatsapp')}
            className={`inline-flex items-center justify-center gap-2 h-12 w-12 sm:w-auto sm:px-4 rounded-full backdrop-blur-xl text-xs font-semibold shadow-[0_14px_34px_-8px_rgba(16,29,50,0.45)] border active:scale-[0.97] transition-all duration-200 ease-editorial cursor-pointer whitespace-nowrap ${
              activeDockPanel === 'whatsapp'
                ? 'bg-[#1E293B] text-white border-white/40'
                : 'bg-brand/90 text-white border-white/25 hover:bg-brand'
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
              className="w-5 h-5 text-[#25D366] shrink-0"
            >
              <path d="M12.04 2C6.51 2 2.02 6.49 2.02 12.02c0 1.77.46 3.5 1.34 5.02L2 22l5.1-1.34a9.97 9.97 0 0 0 4.94 1.31h.01c5.52 0 10.01-4.49 10.01-10.02A9.95 9.95 0 0 0 12.04 2Zm5.82 14.23c-.25.7-1.44 1.34-1.99 1.42-.51.08-1.15.11-1.85-.11-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.6-.37.8-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.84 2.06.92 2.21.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.18-.32.39-.45.52-.15.15-.31.31-.13.61.18.3.79 1.3 1.7 2.11 1.17 1.04 2.15 1.37 2.45 1.52.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.67-.15.27.1 1.75.83 2.05.98.3.15.5.22.57.35.08.12.08.73-.17 1.43Z" />
            </svg>
            <span className="hidden sm:inline">WhatsApp Chat</span>
          </button>
        </div>
      </div>
    </div>
  );
}
