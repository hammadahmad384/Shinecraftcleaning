import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  BusinessSettings,
  PricingRuleItem,
  ReviewItem,
  ServiceAreaItem,
  ServiceItem,
} from '../types/shinecraft';
import { initAnalytics } from '../utils/analytics';
import {
  applyThemeCssVariables,
  BrandThemeState,
  DEFAULT_PRIMARY_BRAND_COLOR,
  getThemeStateFromIntegrations,
} from '../utils/themeCustomizer';

interface PublicIntegrationsMap {
  [key: string]: {
    isEnabled: boolean;
    publicConfig: Record<string, string>;
  };
}

interface SiteContextValue {
  loading: boolean;
  error: string | null;
  businessSettings: BusinessSettings | null;
  whatsappAdminPhone: string;
  services: ServiceItem[];
  locations: ServiceAreaItem[];
  pricingRules: PricingRuleItem[];
  reviews: ReviewItem[];
  integrations: PublicIntegrationsMap;
  themeConfig: BrandThemeState;
  previewThemeConfig: (next: BrandThemeState) => void;
  refreshBootstrap: () => Promise<void>;
  ensureAuthReady: () => Promise<void>;
  authUser: User | null;
  authLoading: boolean;
  getAuthToken: () => Promise<string | null>;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const BOOTSTRAP_CACHE_KEY = 'shinecraft_bootstrap_v1';

interface BootstrapPayload {
  businessSettings?: BusinessSettings | null;
  whatsappAdminPhone?: string;
  services?: ServiceItem[];
  locations?: ServiceAreaItem[];
  pricingRules?: PricingRuleItem[];
  reviews?: ReviewItem[];
  integrations?: PublicIntegrationsMap;
}

function readCachedBootstrap(): BootstrapPayload | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(BOOTSTRAP_CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as BootstrapPayload;
  } catch {
    return null;
  }
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const initialCache = useRef<BootstrapPayload | null>(readCachedBootstrap());
  const cached = initialCache.current;

  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState<string | null>(null);
  const [businessSettings, setBusinessSettings] = useState<BusinessSettings | null>(
    cached?.businessSettings || null
  );
  const [whatsappAdminPhone, setWhatsappAdminPhone] = useState(
    typeof cached?.whatsappAdminPhone === 'string' ? cached.whatsappAdminPhone.trim() : ''
  );
  const [services, setServices] = useState<ServiceItem[]>(cached?.services || []);
  const [locations, setLocations] = useState<ServiceAreaItem[]>(cached?.locations || []);
  const [pricingRules, setPricingRules] = useState<PricingRuleItem[]>(cached?.pricingRules || []);
  const [reviews, setReviews] = useState<ReviewItem[]>(cached?.reviews || []);
  const [integrations, setIntegrations] = useState<PublicIntegrationsMap>(
    cached?.integrations || {}
  );
  const [themeConfig, setThemeConfig] = useState<BrandThemeState>(() =>
    cached?.integrations
      ? getThemeStateFromIntegrations(cached.integrations)
      : {
          enabled: false,
          primaryColor: DEFAULT_PRIMARY_BRAND_COLOR,
          presetName: 'Original Deep Navy',
        }
  );

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(() =>
    typeof window !== 'undefined' ? window.location.pathname.startsWith('/admin') : false
  );
  const authInitPromiseRef = useRef<Promise<void> | null>(null);
  const authUnsubscribeRef = useRef<(() => void) | null>(null);

  const previewThemeConfig = useCallback((next: BrandThemeState) => {
    setThemeConfig(next);
    applyThemeCssVariables(next);
  }, []);

  useEffect(() => {
    applyThemeCssVariables(themeConfig);
  }, [themeConfig]);

  const applyBootstrapData = useCallback((data: BootstrapPayload) => {
    setBusinessSettings(data.businessSettings || null);
    setWhatsappAdminPhone(
      typeof data.whatsappAdminPhone === 'string' ? data.whatsappAdminPhone.trim() : ''
    );
    setServices(data.services || []);
    setLocations(data.locations || []);
    setPricingRules(data.pricingRules || []);
    setReviews(data.reviews || []);
    const nextIntegrations = data.integrations || {};
    setIntegrations(nextIntegrations);

    const parsedTheme = getThemeStateFromIntegrations(nextIntegrations);
    setThemeConfig(parsedTheme);
    applyThemeCssVariables(parsedTheme);

    const ga4Id = nextIntegrations?.ga4?.publicConfig?.measurementId;
    const adsConfig = nextIntegrations?.google_ads?.publicConfig;
    initAnalytics(
      ga4Id,
      adsConfig?.conversionId,
      adsConfig?.quoteLabel,
      adsConfig?.bookingLabel
    );
  }, []);

  const refreshBootstrap = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch('/api/public/bootstrap');
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as BootstrapPayload;
      applyBootstrapData(data);
      try {
        sessionStorage.setItem(BOOTSTRAP_CACHE_KEY, JSON.stringify(data));
      } catch {
        // ignore storage quota failures
      }
    } catch (err) {
      console.error('Failed to load site bootstrap:', err);
      if (!initialCache.current) {
        setError('Unable to load live service catalogue. Please refresh the page.');
      }
    } finally {
      setLoading(false);
    }
  }, [applyBootstrapData]);

  useEffect(() => {
    refreshBootstrap();
  }, [refreshBootstrap]);

  const ensureAuthReady = useCallback(async () => {
    if (authInitPromiseRef.current) {
      return authInitPromiseRef.current;
    }

    setAuthLoading(true);
    authInitPromiseRef.current = (async () => {
      try {
        const [{ auth }, { onAuthStateChanged }] = await Promise.all([
          import('../lib/firebase'),
          import('firebase/auth'),
        ]);
        if (!auth) {
          setAuthLoading(false);
          return;
        }
        await new Promise<void>((resolve) => {
          let resolved = false;
          authUnsubscribeRef.current = onAuthStateChanged(auth, (user) => {
            setAuthUser(user);
            setAuthLoading(false);
            if (!resolved) {
              resolved = true;
              resolve();
            }
          });
        });
      } catch (err) {
        console.error('Failed to initialize auth:', err);
        setAuthLoading(false);
      }
    })();

    return authInitPromiseRef.current;
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
      ensureAuthReady();
    }
    return () => {
      authUnsubscribeRef.current?.();
    };
  }, [ensureAuthReady]);

  const getAuthToken = useCallback(async () => {
    await ensureAuthReady();
    const { auth } = await import('../lib/firebase');
    if (!auth?.currentUser) return null;
    return await auth.currentUser.getIdToken();
  }, [ensureAuthReady]);

  const signInWithGoogle = useCallback(async () => {
    await ensureAuthReady();
    const [{ auth, googleAuthProvider }, { signInWithPopup }] = await Promise.all([
      import('../lib/firebase'),
      import('firebase/auth'),
    ]);
    if (!auth || !googleAuthProvider) {
      throw new Error(
        'Firebase Authentication is not configured in firebase-applet-config.json.'
      );
    }
    await signInWithPopup(auth, googleAuthProvider);
  }, [ensureAuthReady]);

  const logout = useCallback(async () => {
    const [{ auth }, { signOut }] = await Promise.all([
      import('../lib/firebase'),
      import('firebase/auth'),
    ]);
    if (!auth) return;
    await signOut(auth);
  }, []);

  return (
    <SiteContext.Provider
      value={{
        loading,
        error,
        businessSettings,
        whatsappAdminPhone,
        services,
        locations,
        pricingRules,
        reviews,
        integrations,
        themeConfig,
        previewThemeConfig,
        refreshBootstrap,
        ensureAuthReady,
        authUser,
        authLoading,
        getAuthToken,
        signInWithGoogle,
        logout,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error('useSite must be used inside SiteProvider');
  }
  return ctx;
}
