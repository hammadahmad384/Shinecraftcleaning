import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  AudioLines,
  Mic,
  MicOff,
  PhoneOff,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import {
  computeRmsLevel,
  decodePcm24Base64ToFloat32,
  downsampleAndEncodePcm16,
  parseVoiceServerMessage,
  type QuotePrefillPayload,
} from '../utils/voiceAgent';
import { trackEvent } from '../utils/analytics';

type ConnectionPhase = 'idle' | 'connecting' | 'connected' | 'error';

interface TranscriptEntry {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  finalized?: boolean;
}

interface VoiceAgentWidgetProps {
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  showTrigger?: boolean;
}

const STARTER_PROMPTS = [
  'Do you cover Southbank 3006?',
  "What's included in Couch & Rug cleaning?",
  'Help me prepare a carpet clean quote',
];

const BAR_COUNT = 12;

export function VoiceAgentWidget({
  open,
  onToggle,
  onClose,
  showTrigger = true,
}: VoiceAgentWidgetProps) {
  const [phase, setPhase] = useState<ConnectionPhase>('idle');
  const [micActive, setMicActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isAssistantSpeaking, setIsAssistantSpeaking] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);
  const [quotePrefill, setQuotePrefill] = useState<QuotePrefillPayload | null>(null);
  const [textDraft, setTextDraft] = useState('');
  const [voiceConfigured, setVoiceConfigured] = useState<boolean | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const sessionReadyRef = useRef(false);
  const isMutedRef = useRef(false);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const nextStartTimeRef = useRef(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const audioLevelRef = useRef(0);
  const pendingTextQueueRef = useRef<string[]>([]);
  const barsRef = useRef<Array<HTMLSpanElement | null>>([]);
  const transcriptScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  // Auto-scroll transcript container when new items stream in
  useEffect(() => {
    if (transcriptScrollRef.current) {
      transcriptScrollRef.current.scrollTop = transcriptScrollRef.current.scrollHeight;
    }
  }, [transcripts, quotePrefill]);

  // Escape closes drawer
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  // Check whether server-side GEMINI_API_KEY is configured when drawer opens
  useEffect(() => {
    if (!open || voiceConfigured !== null) return;
    let active = true;
    fetch('/api/voice-agent/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setVoiceConfigured(Boolean(data.configured));
      })
      .catch(() => {
        // Leave null so real WS connection determines state on demand
      });
    return () => {
      active = false;
    };
  }, [open, voiceConfigured]);

  // Smooth RAF meter animation without triggering React re-renders
  useEffect(() => {
    if (!open) return;
    let rafId = 0;
    const tick = (now: number) => {
      const active = phase === 'connected' && (micActive || isAssistantSpeaking);
      const level = audioLevelRef.current;
      for (let i = 0; i < BAR_COUNT; i++) {
        const el = barsRef.current[i];
        if (!el) continue;
        if (!active) {
          el.style.transform = 'scaleY(0.22)';
          continue;
        }
        const phaseOffset = i * 0.55;
        const wave = 0.28 + 0.35 * Math.sin(now * 0.008 + phaseOffset);
        const speakingBoost = isAssistantSpeaking ? 0.58 : 0.2;
        const scale = Math.min(1, Math.max(0.22, level * 2.6 + wave * speakingBoost));
        el.style.transform = `scaleY(${scale.toFixed(3)})`;
      }
      audioLevelRef.current = Math.max(0, audioLevelRef.current * 0.86);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [open, phase, micActive, isAssistantSpeaking]);

  const flushPlaybackQueue = useCallback(() => {
    for (const src of activeSourcesRef.current) {
      try {
        src.stop();
      } catch {
        // already ended
      }
    }
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
    setIsAssistantSpeaking(false);
  }, []);

  const teardownAudioAndSocket = useCallback(
    (preserveError = false) => {
      sessionReadyRef.current = false;
      pendingTextQueueRef.current = [];
      flushPlaybackQueue();

      if (processorRef.current) {
        try {
          processorRef.current.disconnect();
        } catch {
          // ignore
        }
        processorRef.current.onaudioprocess = null;
        processorRef.current = null;
      }

      if (sourceNodeRef.current) {
        try {
          sourceNodeRef.current.disconnect();
        } catch {
          // ignore
        }
        sourceNodeRef.current = null;
      }

      if (micStreamRef.current) {
        for (const track of micStreamRef.current.getTracks()) {
          track.stop();
        }
        micStreamRef.current = null;
      }

      if (inputAudioCtxRef.current) {
        inputAudioCtxRef.current.close().catch(() => {});
        inputAudioCtxRef.current = null;
      }

      if (outputAudioCtxRef.current) {
        outputAudioCtxRef.current.close().catch(() => {});
        outputAudioCtxRef.current = null;
      }

      if (wsRef.current) {
        const ws = wsRef.current;
        wsRef.current = null;
        try {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'stop' }));
          }
          ws.close();
        } catch {
          // ignore
        }
      }

      setMicActive(false);
      setIsMuted(false);
      setIsAssistantSpeaking(false);
      if (!preserveError) {
        setPhase('idle');
      }
    },
    [flushPlaybackQueue]
  );

  // Clean up on unmount
  useEffect(() => {
    return () => {
      teardownAudioAndSocket(true);
    };
  }, [teardownAudioAndSocket]);

  const appendTranscriptChunk = useCallback((role: 'user' | 'assistant', chunk: string) => {
    const clean = chunk;
    if (!clean.trim()) return;
    setTranscripts((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.role === role && !last.finalized) {
        const separator =
          last.text.endsWith(' ') || clean.startsWith(' ') || /^[.,!?;:]/.test(clean)
            ? ''
            : ' ';
        const updated = [...prev];
        updated[updated.length - 1] = {
          ...last,
          text: `${last.text}${separator}${clean}`.trim(),
        };
        return updated;
      }
      return [
        ...prev,
        {
          id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role,
          text: clean.trim(),
          finalized: false,
        },
      ];
    });
  }, []);

  const finalizeTurns = useCallback(() => {
    setTranscripts((prev) => prev.map((item) => ({ ...item, finalized: true })));
  }, []);

  const ensureOutputAudioContext = useCallback(async () => {
    if (!outputAudioCtxRef.current || outputAudioCtxRef.current.state === 'closed') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      try {
        outputAudioCtxRef.current = new AudioCtx({ sampleRate: 24000 });
      } catch {
        outputAudioCtxRef.current = new AudioCtx();
      }
    }
    if (outputAudioCtxRef.current.state === 'suspended') {
      await outputAudioCtxRef.current.resume().catch(() => {});
    }
    return outputAudioCtxRef.current;
  }, []);

  const enqueuePcm24Audio = useCallback(
    async (base64: string) => {
      try {
        const ctx = await ensureOutputAudioContext();
        const float32 = decodePcm24Base64ToFloat32(base64);
        if (float32.length === 0) return;

        audioLevelRef.current = Math.max(audioLevelRef.current, computeRmsLevel(float32));
        const buffer = ctx.createBuffer(1, float32.length, 24000);
        buffer.getChannelData(0).set(float32);

        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);

        const startAt = Math.max(ctx.currentTime + 0.015, nextStartTimeRef.current);
        source.start(startAt);
        nextStartTimeRef.current = startAt + buffer.duration;
        activeSourcesRef.current.add(source);
        setIsAssistantSpeaking(true);

        source.onended = () => {
          activeSourcesRef.current.delete(source);
          if (activeSourcesRef.current.size === 0) {
            setIsAssistantSpeaking(false);
          }
        };
      } catch {
        // ignore decoding glitches on individual frames
      }
    },
    [ensureOutputAudioContext]
  );

  const openLiveSocket = useCallback((): Promise<WebSocket> => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      return Promise.resolve(wsRef.current);
    }

    setErrorMessage(null);
    setPhase('connecting');
    sessionReadyRef.current = false;

    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${proto}//${window.location.host}/api/voice-agent/ws`;

    return new Promise((resolve, reject) => {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;
      let settled = false;

      ws.onopen = () => {
        if (!settled) {
          settled = true;
          resolve(ws);
        }
      };

      ws.onmessage = (event) => {
        const msg = parseVoiceServerMessage(String(event.data || ''));
        if (!msg) return;

        switch (msg.type) {
          case 'ready':
            sessionReadyRef.current = true;
            setPhase('connected');
            for (const queuedText of pendingTextQueueRef.current) {
              if (ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({ type: 'text', text: queuedText }));
              }
            }
            pendingTextQueueRef.current = [];
            break;
          case 'audio':
            void enqueuePcm24Audio(msg.data);
            break;
          case 'input_transcript':
            appendTranscriptChunk('user', msg.text);
            break;
          case 'output_transcript':
            appendTranscriptChunk('assistant', msg.text);
            break;
          case 'interrupted':
            flushPlaybackQueue();
            finalizeTurns();
            break;
          case 'turn_complete':
            finalizeTurns();
            break;
          case 'quote_prefill':
            setQuotePrefill(msg);
            break;
          case 'error':
            setErrorMessage(msg.message);
            setPhase('error');
            teardownAudioAndSocket(true);
            if (!settled) {
              settled = true;
              reject(new Error(msg.message));
            }
            break;
        }
      };

      ws.onerror = () => {
        const err = 'Unable to connect to the ShineCraft voice service right now.';
        setErrorMessage(err);
        setPhase('error');
        teardownAudioAndSocket(true);
        if (!settled) {
          settled = true;
          reject(new Error(err));
        }
      };

      ws.onclose = () => {
        if (wsRef.current === ws) {
          wsRef.current = null;
          sessionReadyRef.current = false;
          setMicActive(false);
          setIsAssistantSpeaking(false);
          setPhase((prev) => (prev === 'error' ? 'error' : 'idle'));
        }
      };
    });
  }, [
    appendTranscriptChunk,
    enqueuePcm24Audio,
    finalizeTurns,
    flushPlaybackQueue,
    teardownAudioAndSocket,
  ]);

  const attachMicrophone = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error(
        'Microphone capture is unavailable in this browser. You can still type your question below.'
      );
    }

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });
    micStreamRef.current = stream;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    let inputCtx: AudioContext;
    try {
      inputCtx = new AudioCtx({ sampleRate: 16000 });
    } catch {
      inputCtx = new AudioCtx();
    }
    inputAudioCtxRef.current = inputCtx;

    if (inputCtx.state === 'suspended') {
      await inputCtx.resume().catch(() => {});
    }

    const source = inputCtx.createMediaStreamSource(stream);
    sourceNodeRef.current = source;

    const processor = inputCtx.createScriptProcessor(2048, 1, 1);
    processorRef.current = processor;

    processor.onaudioprocess = (e) => {
      const input = e.inputBuffer.getChannelData(0);
      if (!isMutedRef.current) {
        audioLevelRef.current = Math.max(audioLevelRef.current, computeRmsLevel(input));
      }
      if (
        isMutedRef.current ||
        !sessionReadyRef.current ||
        !wsRef.current ||
        wsRef.current.readyState !== WebSocket.OPEN
      ) {
        return;
      }
      const b64 = downsampleAndEncodePcm16(input, inputCtx.sampleRate, 16000);
      if (b64) {
        wsRef.current.send(JSON.stringify({ type: 'audio', data: b64 }));
      }
    };

    source.connect(processor);
    processor.connect(inputCtx.destination);
    setMicActive(true);
    setIsMuted(false);
  }, []);

  const handleStartVoiceCall = async () => {
    setErrorMessage(null);
    trackEvent('voice_agent_start', { mode: 'microphone' });
    try {
      await ensureOutputAudioContext();
      await openLiveSocket();
      await attachMicrophone();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not start microphone voice session.';
      setErrorMessage(msg);
      if (phase !== 'error') {
        teardownAudioAndSocket(true);
        setPhase('error');
      }
    }
  };

  const handleEndCall = () => {
    teardownAudioAndSocket(false);
  };

  const sendTextTurn = async (rawText: string) => {
    const clean = rawText.trim();
    if (!clean) return;
    setErrorMessage(null);
    setTextDraft('');
    appendTranscriptChunk('user', clean);
    finalizeTurns();

    try {
      await ensureOutputAudioContext();
      const ws = await openLiveSocket();
      if (sessionReadyRef.current && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'text', text: clean }));
      } else {
        pendingTextQueueRef.current.push(clean);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to send message to the voice assistant.'
      );
    }
  };

  const handleTextSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendTextTurn(textDraft);
  };

  const isVoiceUnavailable = voiceConfigured === false;

  const statusText =
    isVoiceUnavailable
      ? 'Voice key not configured'
      : phase === 'connecting'
        ? 'Connecting…'
        : phase === 'error'
          ? 'Connection unavailable'
          : phase === 'connected'
            ? isAssistantSpeaking
              ? 'Speaking'
              : micActive
                ? isMuted
                  ? 'Mic muted'
                  : 'Listening'
                : 'Live text & audio ready'
            : 'Melbourne Voice Concierge';

  return (
    <div data-testid="voice-agent-widget" className="flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="ShineCraft Voice Assistant"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="w-[348px] max-w-[calc(100vw-2rem)] rounded-2xl bg-white/88 backdrop-blur-2xl backdrop-saturate-150 border border-white/90 ring-1 ring-brand/10 shadow-[0_28px_60px_-16px_rgba(16,29,50,0.3)] overflow-hidden text-brand"
          >
            {/* Header */}
            <div className="bg-brand/95 backdrop-blur-md text-white px-4 py-3.5 flex items-center justify-between gap-3 border-b border-white/10">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-full bg-[#3B828C]/25 text-[#94E2E0] flex items-center justify-center shrink-0">
                  <AudioLines className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-sm font-semibold leading-tight truncate">
                    ShineCraft Voice Concierge
                  </p>
                  <p
                    data-testid="voice-agent-status"
                    className="text-[11px] text-[#CBD5E1] truncate"
                  >
                    {statusText}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close voice assistant panel"
                onClick={onClose}
                className="p-1.5 rounded-lg text-[#CBD5E1] hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Acoustic visualizer bar strip */}
            <div className="px-4 py-3 bg-[#F5F8FA]/80 border-b border-brand/8 flex items-center justify-between gap-3">
              <div
                aria-hidden="true"
                className="flex items-center gap-1.5 h-6"
              >
                {Array.from({ length: BAR_COUNT }).map((_, i) => (
                  <span
                    key={i}
                    ref={(el) => {
                      barsRef.current[i] = el;
                    }}
                    className={`w-1 h-5 rounded-full origin-center transition-colors duration-200 ${
                      phase === 'connected' ? 'bg-[#3B828C]' : 'bg-[#CBD5E1]'
                    }`}
                    style={{ transform: 'scaleY(0.22)' }}
                  />
                ))}
              </div>
              <span className="text-[11px] font-medium text-[#475569]">
                {phase === 'connected' ? 'Live Australian audio' : 'Real-time voice or text'}
              </span>
            </div>

            {/* Conversation transcript */}
            <div
              ref={transcriptScrollRef}
              className="p-4 space-y-2.5 max-h-[220px] overflow-y-auto text-sm"
            >
              {transcripts.length === 0 ? (
                <div className="space-y-3">
                  {isVoiceUnavailable ? (
                    <div className="space-y-2.5">
                      <p className="text-xs text-[#475569] bg-[#F1F5F9] border border-[#CBD5E1]/80 rounded-xl px-3 py-2.5 leading-relaxed">
                        Live Voice Concierge is inactive in this preview because <code className="font-mono-tabular">GEMINI_API_KEY</code> is not configured on the server. All quoting, booking, and service pages remain available.
                      </p>
                      <Link
                        to="/request-a-quote"
                        onClick={onClose}
                        className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-brand text-white text-xs font-semibold hover:bg-brand-surface transition-colors"
                      >
                        <span>Request Quote Online</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  ) : (
                    <>
                      <p className="text-xs text-[#475569] leading-relaxed">
                        Speak directly or type below to check Melbourne suburb coverage, review service inclusions, or prepare a tailored AUD quote.
                      </p>
                      <div className="flex flex-col gap-1.5">
                        {STARTER_PROMPTS.map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => void sendTextTurn(prompt)}
                            className="text-left text-xs px-3 py-2 rounded-xl bg-white/85 hover:bg-white border border-[#CBD5E1]/75 text-brand font-medium transition-colors cursor-pointer flex items-center justify-between gap-2"
                          >
                            <span className="truncate">{prompt}</span>
                            <Sparkles className="w-3.5 h-3.5 text-[#3B828C] shrink-0" />
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              ) : (
                transcripts.map((entry) => (
                  <div
                    key={entry.id}
                    className={`flex ${entry.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                        entry.role === 'user'
                          ? 'bg-brand text-white'
                          : 'bg-white/90 border border-[#CBD5E1]/75 text-brand'
                      }`}
                    >
                      {entry.text}
                    </div>
                  </div>
                ))
              )}

              {quotePrefill && (
                <div className="rounded-xl bg-[#3B828C]/10 border border-[#3B828C]/30 p-3 space-y-2">
                  <p className="text-xs font-semibold text-brand">
                    {quotePrefill.summary}
                  </p>
                  <Link
                    to={quotePrefill.url}
                    onClick={onClose}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-brand text-white text-xs font-semibold hover:bg-brand-surface transition-colors"
                  >
                    <span>
                      {quotePrefill.intent === 'booking'
                        ? 'Open Pre-Filled Booking'
                        : 'Open Pre-Filled Quote'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>

            {/* Honest error banner */}
            {errorMessage && (
              <div
                role="alert"
                data-testid="voice-agent-error"
                className="mx-4 mb-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-3 py-2.5 text-xs text-[#991B1B] leading-relaxed"
              >
                {errorMessage}
              </div>
            )}

            {/* Primary controls & text fallback */}
            <div className="p-4 pt-2 border-t border-brand/8 space-y-2.5 bg-white/60">
              <div className="flex items-center gap-2">
                {phase === 'connected' || phase === 'connecting' ? (
                  <>
                    <button
                      type="button"
                      onClick={handleEndCall}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-brand text-white text-xs font-semibold hover:bg-brand-surface transition-colors cursor-pointer"
                    >
                      <PhoneOff className="w-3.5 h-3.5 text-[#FDA4AF]" />
                      <span>End Session</span>
                    </button>
                    {micActive && (
                      <button
                        type="button"
                        aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
                        onClick={() => setIsMuted((prev) => !prev)}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-white border border-[#CBD5E1] text-brand text-xs font-semibold hover:bg-[#F1F5F9] transition-colors cursor-pointer"
                      >
                        {isMuted ? (
                          <>
                            <MicOff className="w-3.5 h-3.5 text-[#DC2626]" />
                            <span>Muted</span>
                          </>
                        ) : (
                          <>
                            <Mic className="w-3.5 h-3.5 text-[#3B828C]" />
                            <span>Mute</span>
                          </>
                        )}
                      </button>
                    )}
                  </>
                ) : (
                  <button
                    type="button"
                    data-testid="voice-agent-start-btn"
                    disabled={isVoiceUnavailable}
                    onClick={() => void handleStartVoiceCall()}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand text-white text-xs font-semibold hover:bg-brand-surface disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <Mic className="w-4 h-4 text-[#94E2E0]" />
                    <span>{isVoiceUnavailable ? 'Voice Unavailable (API Key Pending)' : 'Start Voice Call'}</span>
                  </button>
                )}
              </div>

              <form onSubmit={handleTextSubmit} className="flex items-center gap-2">
                <input
                  type="text"
                  aria-label="Ask voice concierge by text"
                  value={textDraft}
                  disabled={isVoiceUnavailable}
                  onChange={(e) => setTextDraft(e.target.value)}
                  placeholder={isVoiceUnavailable ? 'Requires GEMINI_API_KEY on server' : 'Or type a question...'}
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-[#CBD5E1]/85 bg-white/85 text-xs text-brand placeholder:text-[#64748B] focus:outline-none focus:border-brand disabled:opacity-60"
                />
                <button
                  type="submit"
                  aria-label="Send message to voice concierge"
                  disabled={isVoiceUnavailable || !textDraft.trim()}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#3B828C] text-white hover:bg-[#2F6D76] disabled:opacity-40 transition-colors cursor-pointer shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {showTrigger && (
        <button
          type="button"
          data-testid="voice-agent-trigger"
          aria-label={open ? 'Close Voice Assistant' : 'Open Voice Assistant'}
          aria-expanded={open}
          onClick={onToggle}
          className="inline-flex items-center justify-center gap-2 h-12 px-3.5 sm:px-4 rounded-full bg-brand/90 backdrop-blur-xl text-white text-xs font-semibold shadow-[0_14px_34px_-8px_rgba(16,29,50,0.5)] border border-white/25 hover:bg-brand active:scale-[0.97] transition-all duration-200 ease-editorial cursor-pointer whitespace-nowrap"
        >
          <AudioLines className="w-4 h-4 text-[#94E2E0] shrink-0" />
          <span>Voice Assistant</span>
        </button>
      )}
    </div>
  );
}
