import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';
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
  authUser: User | null;
  authLoading: boolean;
  getAuthToken: () => Promise<string | null>;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [businessSettings, setBusinessSettings] = useState<BusinessSettings | null>(null);
  const [whatsappAdminPhone, setWhatsappAdminPhone] = useState('');
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [locations, setLocations] = useState<ServiceAreaItem[]>([]);
  const [pricingRules, setPricingRules] = useState<PricingRuleItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [integrations, setIntegrations] = useState<PublicIntegrationsMap>({});
  const [themeConfig, setThemeConfig] = useState<BrandThemeState>({
    enabled: false,
    primaryColor: DEFAULT_PRIMARY_BRAND_COLOR,
    presetName: 'Original Deep Navy',
  });

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const previewThemeConfig = useCallback((next: BrandThemeState) => {
    setThemeConfig(next);
    applyThemeCssVariables(next);
  }, []);

  useEffect(() => {
    applyThemeCssVariables(themeConfig);
  }, [themeConfig]);

  const refreshBootstrap = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch('/api/public/bootstrap');
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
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
    } catch (err) {
      console.error('Failed to load site bootstrap:', err);
      setError('Unable to load live service catalogue. Please refresh the page.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshBootstrap();
  }, [refreshBootstrap]);

  useEffect(() => {
    if (!auth) {
      setAuthLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const getAuthToken = useCallback(async () => {
    if (!auth?.currentUser) return null;
    return await auth.currentUser.getIdToken();
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (!auth || !googleAuthProvider) {
      throw new Error(
        'Firebase Authentication is not configured in firebase-applet-config.json.'
      );
    }
    await signInWithPopup(auth, googleAuthProvider);
  }, []);

  const logout = useCallback(async () => {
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
