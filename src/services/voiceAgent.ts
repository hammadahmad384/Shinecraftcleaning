import {
  GoogleGenAI,
  Modality,
  Type,
  type FunctionDeclaration,
  type LiveServerMessage,
} from '@google/genai';
import { asc, eq } from 'drizzle-orm';
import type { WebSocket } from 'ws';
import { db } from '../db/index.ts';
import {
  businessSettings,
  pricingRules,
  serviceAreas,
  services,
} from '../db/schema.ts';
import { ensureSeedData } from '../db/seed.ts';
import { validateMelbournePostcode } from '../utils/validation.ts';
import {
  buildQuotePrefillUrl,
  buildShineCraftVoiceSystemInstruction,
  type VoiceServerMessage,
} from '../utils/voiceAgent.ts';
import {
  getVoiceFallbackCatalog,
  isDatabaseConfigured,
} from '../utils/previewFallback.ts';

const LIVE_MODEL = 'gemini-3.8-live';
const VOICE_NAME = 'Kore';

const checkMelbourneSuburbCoverageDecl: FunctionDeclaration = {
  name: 'checkMelbourneSuburbCoverage',
  description:
    'Check whether ShineCraft services a Melbourne or Victorian postcode (3000-3999) or suburb name.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      postcode: {
        type: Type.STRING,
        description: '4-digit Victorian postcode such as 3006 or 3121.',
      },
      suburb: {
        type: Type.STRING,
        description: 'Melbourne suburb name such as Southbank, Richmond, or Carlton.',
      },
    },
  },
};

const prepareQuoteRedirectDecl: FunctionDeclaration = {
  name: 'prepareQuoteRedirect',
  description:
    'Prepare a direct pre-filled ShineCraft quote or booking link for the customer UI based on discussed service and Melbourne location.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      intent: {
        type: Type.STRING,
        description: 'Either "quote" (Request a Quote) or "booking" (Book a Cleaning).',
      },
      serviceSlug: {
        type: Type.STRING,
        description: 'Matching ShineCraft service slug or title if mentioned.',
      },
      suburb: {
        type: Type.STRING,
        description: 'Melbourne suburb name if mentioned.',
      },
      postcode: {
        type: Type.STRING,
        description: '4-digit Melbourne postcode if mentioned.',
      },
    },
  },
};

function sendJson(ws: WebSocket, payload: VoiceServerMessage) {
  if (ws.readyState === ws.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

async function loadVoiceCatalog() {
  if (!isDatabaseConfigured(process.env)) {
    return getVoiceFallbackCatalog();
  }

  try {
    await ensureSeedData();
    const [settings] = await db.select().from(businessSettings).limit(1);
    const activeServices = await db
      .select({
        slug: services.slug,
        title: services.title,
        category: services.category,
        shortDescription: services.shortDescription,
      })
      .from(services)
      .where(eq(services.isActive, true))
      .orderBy(asc(services.sortOrder), asc(services.title));

    const publishedLocations = await db
      .select({
        slug: serviceAreas.slug,
        suburb: serviceAreas.suburb,
        postcode: serviceAreas.postcode,
        region: serviceAreas.region,
      })
      .from(serviceAreas)
      .where(eq(serviceAreas.isPublished, true))
      .orderBy(asc(serviceAreas.suburb));

    const activePricing = await db
      .select({
        ruleName: pricingRules.ruleName,
        unitType: pricingRules.unitType,
        pricingNote: pricingRules.pricingNote,
        guideFromAud: pricingRules.guideFromAud,
        guideToAud: pricingRules.guideToAud,
        recurringDiscountNote: pricingRules.recurringDiscountNote,
      })
      .from(pricingRules)
      .where(eq(pricingRules.isActive, true))
      .orderBy(asc(pricingRules.ruleName));

    return {
      settings: settings || null,
      services: activeServices,
      locations: publishedLocations,
      pricingRules: activePricing,
    };
  } catch (error) {
    console.warn('Voice agent DB unavailable, using static Melbourne catalog fallback:', error);
    return getVoiceFallbackCatalog();
  }
}

export async function handleVoiceAgentConnection(clientWs: WebSocket) {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    sendJson(clientWs, {
      type: 'error',
      code: 'GEMINI_NOT_CONFIGURED',
      message:
        'Live voice concierge requires GEMINI_API_KEY in the server environment. Please use the online quote form or WhatsApp Chat.',
    });
    clientWs.close(1008, 'GEMINI_API_KEY not configured');
    return;
  }

  let closed = false;
  let liveSession: Awaited<ReturnType<GoogleGenAI['live']['connect']>> | null = null;
  const pendingClientMessages: Array<{ type: 'audio' | 'text'; payload: string }> = [];

  const cleanup = () => {
    if (closed) return;
    closed = true;
    try {
      liveSession?.close();
    } catch {
      // ignore close errors
    }
    liveSession = null;
  };

  clientWs.on('close', cleanup);
  clientWs.on('error', cleanup);

  clientWs.on('message', (raw) => {
    if (closed) return;
    try {
      const parsed = JSON.parse(raw.toString()) as {
        type?: string;
        data?: string;
        text?: string;
      };
      if (parsed.type === 'stop') {
        cleanup();
        if (clientWs.readyState === clientWs.OPEN) {
          clientWs.close(1000, 'Client ended session');
        }
        return;
      }
      if (parsed.type === 'audio' && typeof parsed.data === 'string' && parsed.data) {
        if (liveSession) {
          liveSession.sendRealtimeInput({
            audio: { data: parsed.data, mimeType: 'audio/pcm;rate=16000' },
          });
        } else if (pendingClientMessages.length < 40) {
          pendingClientMessages.push({ type: 'audio', payload: parsed.data });
        }
      } else if (parsed.type === 'text' && typeof parsed.text === 'string' && parsed.text.trim()) {
        const cleanText = parsed.text.trim().slice(0, 800);
        if (liveSession) {
          liveSession.sendRealtimeInput({ text: cleanText });
        } else if (pendingClientMessages.length < 40) {
          pendingClientMessages.push({ type: 'text', payload: cleanText });
        }
      }
    } catch {
      // ignore malformed JSON frames
    }
  });

  try {
    const catalog = await loadVoiceCatalog();
    if (closed) return;

    const systemInstruction = buildShineCraftVoiceSystemInstruction({
      businessName: catalog.settings?.businessName || 'ShineCraft',
      officialPhone: catalog.settings?.officialPhone,
      businessEmail: catalog.settings?.businessEmail,
      openingHours: catalog.settings?.openingHours,
      services: catalog.services,
      locations: catalog.locations,
      pricingRules: catalog.pricingRules,
    });

    const ai = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const session = await ai.live.connect({
      model: LIVE_MODEL,
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: VOICE_NAME },
          },
        },
        systemInstruction,
        inputAudioTranscription: {},
        outputAudioTranscription: {},
        tools: [
          {
            functionDeclarations: [
              checkMelbourneSuburbCoverageDecl,
              prepareQuoteRedirectDecl,
            ],
          },
        ],
      },
      callbacks: {
        onopen: () => {
          sendJson(clientWs, {
            type: 'ready',
            voiceName: VOICE_NAME,
            model: LIVE_MODEL,
          });
        },
        onmessage: async (message: LiveServerMessage) => {
          if (closed) return;

          if (message.serverContent?.interrupted) {
            sendJson(clientWs, { type: 'interrupted' });
          }

          if (message.serverContent?.inputTranscription?.text) {
            sendJson(clientWs, {
              type: 'input_transcript',
              text: message.serverContent.inputTranscription.text,
            });
          }

          if (message.serverContent?.outputTranscription?.text) {
            sendJson(clientWs, {
              type: 'output_transcript',
              text: message.serverContent.outputTranscription.text,
            });
          }

          const parts = message.serverContent?.modelTurn?.parts || [];
          for (const part of parts) {
            if (
              part.inlineData?.data &&
              (!part.inlineData.mimeType || part.inlineData.mimeType.startsWith('audio/'))
            ) {
              sendJson(clientWs, {
                type: 'audio',
                data: part.inlineData.data,
              });
            }
          }

          if (message.serverContent?.turnComplete) {
            sendJson(clientWs, { type: 'turn_complete' });
          }

          if (message.toolCall?.functionCalls?.length && liveSession) {
            const functionResponses = [];
            for (const call of message.toolCall.functionCalls) {
              const args = (call.args || {}) as Record<string, unknown>;

              if (call.name === 'checkMelbourneSuburbCoverage') {
                const rawPostcode = String(args.postcode || '').trim();
                const rawSuburb = String(args.suburb || '').trim();
                const pcValidation = rawPostcode
                  ? validateMelbournePostcode(rawPostcode)
                  : null;

                const matchedLocations = catalog.locations.filter((loc) => {
                  const pcMatch = rawPostcode && loc.postcode === rawPostcode;
                  const subMatch =
                    rawSuburb &&
                    loc.suburb.toLowerCase().includes(rawSuburb.toLowerCase());
                  return Boolean(pcMatch || subMatch);
                });

                const covered = rawPostcode
                  ? Boolean(pcValidation?.valid)
                  : matchedLocations.length > 0;

                functionResponses.push({
                  id: call.id,
                  name: call.name,
                  response: {
                    covered,
                    postcodeValid: pcValidation ? pcValidation.valid : undefined,
                    validationMessage: pcValidation?.message,
                    matchedLocations,
                    coveragePolicy:
                      'ShineCraft serves Greater Melbourne Metro (postcodes 3000-3207) and surrounding Victorian regions (3000-3999) subject to booking schedule.',
                  },
                });
              } else if (call.name === 'prepareQuoteRedirect') {
                const intent =
                  String(args.intent || 'quote').toLowerCase() === 'booking'
                    ? 'booking'
                    : 'quote';
                const rawService = String(args.serviceSlug || '').trim();
                const rawSuburb = String(args.suburb || '').trim();
                const rawPostcode = String(args.postcode || '').trim();

                const matchedService = rawService
                  ? catalog.services.find(
                      (s) =>
                        s.slug.toLowerCase() === rawService.toLowerCase() ||
                        s.title.toLowerCase().includes(rawService.toLowerCase())
                    )
                  : undefined;

                const url = buildQuotePrefillUrl({
                  intent,
                  serviceSlug: matchedService?.slug,
                  suburb: rawSuburb || undefined,
                  postcode: rawPostcode || undefined,
                });

                const summaryParts = [
                  matchedService?.title || 'Tailored ShineCraft Clean',
                  [rawSuburb, rawPostcode].filter(Boolean).join(' '),
                ].filter(Boolean);

                sendJson(clientWs, {
                  type: 'quote_prefill',
                  url,
                  intent,
                  serviceTitle: matchedService?.title,
                  suburb: rawSuburb || undefined,
                  postcode: rawPostcode || undefined,
                  summary: summaryParts.join(' — '),
                });

                functionResponses.push({
                  id: call.id,
                  name: call.name,
                  response: {
                    ready: true,
                    url,
                    serviceTitle: matchedService?.title || null,
                    suburb: rawSuburb || null,
                    postcode: rawPostcode || null,
                  },
                });
              }
            }

            if (functionResponses.length > 0) {
              liveSession.sendToolResponse({ functionResponses });
            }
          }
        },
        onerror: (err: unknown) => {
          const detail =
            err instanceof Error
              ? err.message
              : typeof err === 'object' && err !== null
                ? ((err as { message?: string; error?: { message?: string } }).message ||
                    (err as { error?: { message?: string } }).error?.message ||
                    '')
                : '';
          console.error('Gemini Live error:', err);
          sendJson(clientWs, {
            type: 'error',
            code: 'GEMINI_LIVE_ERROR',
            message: detail || 'Gemini Live session encountered an unexpected error.',
          });
        },
        onclose: (closeEv: unknown) => {
          const ev = (closeEv || {}) as { code?: number; reason?: string };
          if (!closed && ev.reason && ev.code && ev.code !== 1000) {
            sendJson(clientWs, {
              type: 'error',
              code: 'GEMINI_LIVE_CLOSED',
              message: `Gemini Live (${ev.code}): ${ev.reason}`,
            });
          }
          if (!closed && clientWs.readyState === clientWs.OPEN) {
            clientWs.close(1000, 'Gemini Live session closed');
          }
          closed = true;
          liveSession = null;
        },
      },
    });

    if (closed) {
      session.close();
      return;
    }

    liveSession = session;
    for (const queued of pendingClientMessages) {
      if (queued.type === 'audio') {
        liveSession.sendRealtimeInput({
          audio: { data: queued.payload, mimeType: 'audio/pcm;rate=16000' },
        });
      } else {
        liveSession.sendRealtimeInput({ text: queued.payload });
      }
    }
    pendingClientMessages.length = 0;
  } catch (error) {
    console.error('Failed to connect Gemini Live voice session:', error);
    sendJson(clientWs, {
      type: 'error',
      code: 'GEMINI_CONNECT_FAILED',
      message:
        error instanceof Error
          ? error.message
          : 'Unable to open live voice session with Gemini.',
    });
    cleanup();
    if (clientWs.readyState === clientWs.OPEN) {
      clientWs.close(1011, 'Voice agent initialization failed');
    }
  }
}
