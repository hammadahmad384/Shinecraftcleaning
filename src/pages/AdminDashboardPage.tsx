import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Building2,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  DollarSign,
  ExternalLink,
  LogOut,
  MapPin,
  MessageSquareQuote,
  Palette,
  PlugZap,
  RefreshCw,
  Send,
  Settings,
  ShieldAlert,
  Sparkles,
  Trash2,
  Users,
  Wrench,
} from 'lucide-react';
import { AdminThemeCustomizer } from '../components/AdminThemeCustomizer';
import { SeoHead } from '../components/SeoHead';
import { ShineCraftLogo } from '../components/ShineCraftLogo';
import { useSite } from '../context/SiteContext';
import { BrandThemeState, THEME_CUSTOMIZER_PROVIDER_KEY } from '../utils/themeCustomizer';
import {
  BookingItem,
  BusinessSettings,
  CustomerItem,
  EnquiryItem,
  IntegrationItem,
  NotificationItem,
  PricingRuleItem,
  ReviewItem,
  ServiceAreaItem,
  ServiceItem,
} from '../types/shinecraft';

type AdminTab =
  | 'overview'
  | 'enquiries'
  | 'bookings'
  | 'customers'
  | 'services'
  | 'pricing'
  | 'locations'
  | 'reviews'
  | 'settings'
  | 'integrations'
  | 'analytics';

interface OverviewData {
  totals: {
    totalEnquiries: number;
    pendingQuotations: number;
    quotedEnquiries: number;
    confirmedBookings: number;
    completedJobs: number;
    totalCustomers: number;
  };
  statusCounts: Record<string, number>;
  servicePopularity: Array<{ name: string; count: number }>;
  monthlyTrends: Array<{ month: string; count: number }>;
  recentEnquiries: EnquiryItem[];
  recentNotifications: NotificationItem[];
}

const TABS: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'enquiries', label: 'Enquiries', icon: ClipboardList },
  { id: 'bookings', label: 'Bookings', icon: CalendarCheck },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'services', label: 'Services', icon: Wrench },
  { id: 'pricing', label: 'Pricing', icon: DollarSign },
  { id: 'locations', label: 'Locations', icon: MapPin },
  { id: 'reviews', label: 'Reviews', icon: MessageSquareQuote },
  { id: 'settings', label: 'Business Settings', icon: Settings },
  { id: 'integrations', label: 'Integrations', icon: PlugZap },
  { id: 'analytics', label: 'Analytics', icon: Building2 },
];

const ENQUIRY_STATUSES = ['pending', 'contacted', 'quoted', 'confirmed', 'completed', 'cancelled'];
const BOOKING_STATUSES = ['confirmed', 'in_progress', 'completed', 'cancelled'];

function statusBadgeClass(status: string): string {
  switch (status) {
    case 'confirmed':
    case 'completed':
    case 'sent':
      return 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30';
    case 'quoted':
    case 'in_progress':
      return 'bg-[#20C7C6]/15 text-[#0E7473] border-[#20C7C6]/35';
    case 'pending':
    case 'contacted':
      return 'bg-amber-500/15 text-amber-800 border-amber-500/30';
    case 'cancelled':
    case 'failed':
      return 'bg-rose-500/15 text-rose-700 border-rose-500/30';
    default:
      return 'bg-slate-200/80 text-slate-700 border-slate-300';
  }
}

export function AdminDashboardPage() {
  const {
    ensureAuthReady,
    authUser,
    authLoading,
    signInWithGoogle,
    logout,
    getAuthToken,
    refreshBootstrap,
    themeConfig,
    previewThemeConfig,
  } = useSite();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [themeDrawerOpen, setThemeDrawerOpen] = useState(false);
  const [adminCheckError, setAdminCheckError] = useState<string | null>(null);
  const [adminVerified, setAdminVerified] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [pricing, setPricing] = useState<PricingRuleItem[]>([]);
  const [locations, setLocations] = useState<ServiceAreaItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [integrations, setIntegrations] = useState<IntegrationItem[]>([]);
  const [envStatus, setEnvStatus] = useState<Record<string, boolean>>({});

  // Enquiry filter & inspector state
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState<string>('all');
  const [enquirySearch, setEnquirySearch] = useState('');
  const [selectedEnquiryId, setSelectedEnquiryId] = useState<string | null>(null);
  const [quoteAmountDraft, setQuoteAmountDraft] = useState('');
  const [quoteNotesDraft, setQuoteNotesDraft] = useState('');
  const [enquiryStatusDraft, setEnquiryStatusDraft] = useState('pending');
  const [newNoteText, setNewNoteText] = useState('');

  // Customer note draft
  const [customerNoteDrafts, setCustomerNoteDrafts] = useState<Record<string, string>>({});

  // New Service / Location forms
  const [newService, setNewService] = useState({
    title: '',
    shortTitle: '',
    slug: '',
    category: 'residential',
    shortDescription: '',
  });
  const [newLocation, setNewLocation] = useState({
    suburb: '',
    postcode: '',
    region: 'Melbourne Metro',
    introText: '',
  });

  const showToast = useCallback((type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 4500);
  }, []);

  const adminFetch = useCallback(
    async <T,>(url: string, init?: RequestInit): Promise<T> => {
      const token = await getAuthToken();
      if (!token) throw new Error('Authentication token unavailable');
      const res = await fetch(url, {
        ...init,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          ...(init?.headers || {}),
        },
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload.error || `HTTP ${res.status}`);
      }
      return payload as T;
    },
    [getAuthToken]
  );

  const loadAllAdminData = useCallback(async () => {
    setBusy(true);
    setAdminCheckError(null);
    try {
      await adminFetch('/api/admin/me');
      setAdminVerified(true);

      const [ov, enq, bkg, cust, svc, prc, loc, rev, setg, intg] = await Promise.all([
        adminFetch<OverviewData>('/api/admin/overview'),
        adminFetch<EnquiryItem[]>('/api/admin/enquiries'),
        adminFetch<BookingItem[]>('/api/admin/bookings'),
        adminFetch<CustomerItem[]>('/api/admin/customers'),
        adminFetch<ServiceItem[]>('/api/admin/services'),
        adminFetch<PricingRuleItem[]>('/api/admin/pricing'),
        adminFetch<ServiceAreaItem[]>('/api/admin/locations'),
        adminFetch<ReviewItem[]>('/api/admin/reviews'),
        adminFetch<BusinessSettings>('/api/admin/settings'),
        adminFetch<{ integrations: IntegrationItem[]; envStatus: Record<string, boolean> }>(
          '/api/admin/integrations'
        ),
      ]);

      setOverview(ov);
      setEnquiries(enq);
      setBookings(bkg);
      setCustomers(cust);
      setServices(svc);
      setPricing(prc);
      setLocations(loc);
      setReviews(rev);
      setSettings(setg);
      setIntegrations(intg.integrations);
      setEnvStatus(intg.envStatus);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to verify admin permissions';
      setAdminCheckError(msg);
      setAdminVerified(false);
    } finally {
      setBusy(false);
    }
  }, [adminFetch]);

  useEffect(() => {
    ensureAuthReady();
  }, [ensureAuthReady]);

  useEffect(() => {
    if (authUser) {
      loadAllAdminData();
    } else {
      setAdminVerified(false);
    }
  }, [authUser, loadAllAdminData]);

  const selectedEnquiry = enquiries.find((e) => e.id === selectedEnquiryId) || null;

  useEffect(() => {
    if (selectedEnquiry) {
      setQuoteAmountDraft(selectedEnquiry.quotedAmountAud || '');
      setQuoteNotesDraft(selectedEnquiry.quoteNotes || '');
      setEnquiryStatusDraft(selectedEnquiry.status);
    }
  }, [selectedEnquiry]);

  const handleUpdateEnquiry = async (opts: { sendQuoteEmail?: boolean; convertToBooking?: boolean }) => {
    if (!selectedEnquiry) return;
    setBusy(true);
    try {
      const res = await adminFetch<{ quoteEmailStatus: string | null; createdBooking: BookingItem | null }>(
        `/api/admin/enquiries/${selectedEnquiry.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            status: enquiryStatusDraft,
            quotedAmountAud: quoteAmountDraft,
            quoteNotes: quoteNotesDraft,
            ...opts,
          }),
        }
      );
      await loadAllAdminData();
      if (opts.convertToBooking && res.createdBooking) {
        showToast('ok', `Booking ${res.createdBooking.referenceCode} created and confirmed.`);
      } else if (opts.sendQuoteEmail) {
        showToast(
          res.quoteEmailStatus === 'sent' ? 'ok' : 'err',
          res.quoteEmailStatus === 'sent'
            ? 'Quotation updated and email sent to customer.'
            : `Quotation saved. Email log status: ${res.quoteEmailStatus || 'not_configured'} (configure Resend env vars to send).`
        );
      } else {
        showToast('ok', 'Enquiry updated.');
      }
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to update enquiry');
    } finally {
      setBusy(false);
    }
  };

  const handleAddInternalNote = async (entityType: 'enquiry' | 'customer', entityId: string, text: string) => {
    if (!text.trim()) return;
    setBusy(true);
    try {
      await adminFetch('/api/admin/notes', {
        method: 'POST',
        body: JSON.stringify({ entityType, entityId, noteText: text.trim() }),
      });
      if (entityType === 'enquiry') setNewNoteText('');
      else setCustomerNoteDrafts((prev) => ({ ...prev, [entityId]: '' }));
      await loadAllAdminData();
      showToast('ok', 'Internal note saved.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to save note');
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateBooking = async (booking: BookingItem, patch: Record<string, unknown>) => {
    setBusy(true);
    try {
      await adminFetch(`/api/admin/bookings/${booking.id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      await loadAllAdminData();
      showToast('ok', `Booking ${booking.referenceCode} updated.`);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to update booking');
    } finally {
      setBusy(false);
    }
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await adminFetch('/api/admin/services', {
        method: 'POST',
        body: JSON.stringify(newService),
      });
      setNewService({ title: '', shortTitle: '', slug: '', category: 'residential', shortDescription: '' });
      await loadAllAdminData();
      await refreshBootstrap();
      showToast('ok', 'New service created.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to create service');
    } finally {
      setBusy(false);
    }
  };

  const handleCreateLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await adminFetch('/api/admin/locations', {
        method: 'POST',
        body: JSON.stringify(newLocation),
      });
      setNewLocation({ suburb: '', postcode: '', region: 'Melbourne Metro', introText: '' });
      await loadAllAdminData();
      await refreshBootstrap();
      showToast('ok', 'Melbourne suburb added.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to add location');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setBusy(true);
    try {
      await adminFetch('/api/admin/settings', {
        method: 'PATCH',
        body: JSON.stringify(settings),
      });
      await refreshBootstrap();
      showToast('ok', 'Business settings updated across the live site.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to save settings');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveTheme = async (nextTheme: BrandThemeState) => {
    setBusy(true);
    try {
      await adminFetch(`/api/admin/integrations/${THEME_CUSTOMIZER_PROVIDER_KEY}`, {
        method: 'PATCH',
        body: JSON.stringify({
          isEnabled: nextTheme.enabled,
          publicConfig: {
            primaryColor: nextTheme.primaryColor,
            presetName: nextTheme.presetName || '',
          },
        }),
      });
      previewThemeConfig(nextTheme);
      await loadAllAdminData();
      await refreshBootstrap();
      showToast(
        'ok',
        nextTheme.enabled
          ? `Brand theme updated to ${nextTheme.primaryColor} across the live site.`
          : 'Brand theme reset to default #101D32.'
      );
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to save brand theme');
    } finally {
      setBusy(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-deep text-white">
        <div className="flex items-center gap-3 text-sm text-[#B6C5D2]">
          <RefreshCw className="h-4 w-4 animate-spin text-[#20C7C6]" /> Checking admin session...
        </div>
      </div>
    );
  }

  if (!authUser) {
    return (
      <>
        <SeoHead title="Admin Sign In | ShineCraft" description="ShineCraft Melbourne operations portal." noIndex />
        <div className="flex min-h-screen items-center justify-center bg-brand-deep px-4 py-12">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-brand p-8 text-white shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <ShineCraftLogo variant="light" />
              <Link to="/" className="text-xs text-[#B6C5D2] hover:text-[#20C7C6]">
                Back to Site
              </Link>
            </div>
            <h1 className="font-display text-2xl font-bold">ShineCraft Admin Portal</h1>
            <p className="mt-2 text-sm leading-relaxed text-[#B6C5D2]">
              Sign in with your authorized Google account to manage quote enquiries, Melbourne service areas, pricing guides, bookings, and business settings.
            </p>
            <button
              type="button"
              onClick={() => signInWithGoogle().catch((err) => showToast('err', err.message))}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#20C7C6] px-5 py-3 text-sm font-semibold text-brand-deep transition hover:bg-[#3ad8d7]"
            >
              <Sparkles className="h-4 w-4" /> Sign in with Google
            </button>
            <p className="mt-4 text-xs text-[#B6C5D2]/80">
              All admin routes enforce Firebase ID token verification and PostgreSQL administrator role checks.
            </p>
          </div>
        </div>
      </>
    );
  }

  if (adminCheckError && !adminVerified) {
    return (
      <>
        <SeoHead title="Admin Access Restricted | ShineCraft" description="Restricted portal." noIndex />
        <div className="flex min-h-screen items-center justify-center bg-brand-deep px-4 py-12 text-white">
          <div className="w-full max-w-lg rounded-2xl border border-rose-500/30 bg-brand p-8">
            <div className="flex items-center gap-3 text-rose-400">
              <ShieldAlert className="h-6 w-6" />
              <h1 className="font-display text-xl font-bold">Administrator Access Denied</h1>
            </div>
            <p className="mt-3 text-sm text-[#B6C5D2]">
              Signed in as <span className="font-semibold text-white">{authUser.email}</span>. {adminCheckError}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={loadAllAdminData}
                className="rounded-lg bg-[#20C7C6] px-4 py-2 text-sm font-semibold text-brand-deep"
              >
                Retry Verification
              </button>
              <button
                type="button"
                onClick={() => logout()}
                className="rounded-lg border border-white/20 px-4 py-2 text-sm text-white hover:bg-white/10"
              >
                Sign Out
              </button>
              <Link to="/" className="rounded-lg border border-white/10 px-4 py-2 text-sm text-[#B6C5D2]">
                Return Home
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  const filteredEnquiries = enquiries.filter((e) => {
    const matchesStatus = enquiryStatusFilter === 'all' || e.status === enquiryStatusFilter;
    const q = enquirySearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      e.referenceCode.toLowerCase().includes(q) ||
      e.suburb.toLowerCase().includes(q) ||
      e.postcode.includes(q) ||
      (e.customer?.fullName || '').toLowerCase().includes(q) ||
      (e.customer?.email || '').toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <>
      <SeoHead title="Operations Dashboard | ShineCraft Admin" description="ShineCraft Melbourne management portal." noIndex />
      <div className="min-h-screen bg-[#F5F8FA] text-brand">
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-[#B6C5D2]/40 bg-brand-deep text-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
            <div className="flex items-center gap-4">
              <ShineCraftLogo variant="light" />
              <span className="hidden rounded-md bg-[#20C7C6]/15 px-2.5 py-0.5 text-xs font-semibold text-[#20C7C6] sm:inline-block">
                Melbourne Operations Portal
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setThemeDrawerOpen((prev) => !prev)}
                aria-expanded={themeDrawerOpen}
                aria-label="Toggle Theme Customizer"
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  themeDrawerOpen
                    ? 'border-[#20C7C6] bg-[#20C7C6]/15 text-white'
                    : 'border-white/15 text-[#B6C5D2] hover:border-[#20C7C6] hover:text-white'
                }`}
              >
                <Palette className="h-3.5 w-3.5 text-[#20C7C6]" />
                <span>Theme</span>
                <span
                  className="h-2.5 w-2.5 rounded-full border border-white/40"
                  style={{
                    backgroundColor: themeConfig.enabled ? themeConfig.primaryColor : '#101D32',
                  }}
                />
              </button>
              <button
                type="button"
                onClick={loadAllAdminData}
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-[#B6C5D2] hover:border-[#20C7C6] hover:text-white"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} /> Refresh
              </button>
              <Link
                to="/"
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-[#B6C5D2] hover:text-white"
              >
                Live Site <ExternalLink className="h-3 w-3" />
              </Link>
              <button
                type="button"
                onClick={() => logout()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
              >
                <LogOut className="h-3.5 w-3.5" /> {authUser.email?.split('@')[0]}
              </button>
            </div>
          </div>
          {/* Horizontal tab bar */}
          <div className="border-t border-white/10 bg-brand">
            <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-2 sm:px-6" aria-label="Admin sections">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                      active
                        ? 'bg-[#20C7C6] text-brand-deep'
                        : 'text-[#B6C5D2] hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </header>

        {toast && (
          <div className="mx-auto mt-4 max-w-7xl px-4 sm:px-6">
            <div
              className={`rounded-xl border px-4 py-3 text-sm font-medium ${
                toast.type === 'ok'
                  ? 'border-emerald-500/30 bg-emerald-50 text-emerald-800'
                  : 'border-rose-500/30 bg-rose-50 text-rose-800'
              }`}
            >
              {toast.text}
            </div>
          </div>
        )}

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          {themeDrawerOpen && activeTab !== 'settings' && (
            <div className="mb-6">
              <AdminThemeCustomizer
                themeConfig={themeConfig}
                onPreviewTheme={previewThemeConfig}
                onSaveTheme={handleSaveTheme}
                busy={busy}
              />
            </div>
          )}
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && overview && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
                {[
                  { label: 'Total Enquiries', val: overview.totals.totalEnquiries },
                  { label: 'Pending / Contacted', val: overview.totals.pendingQuotations },
                  { label: 'Quoted', val: overview.totals.quotedEnquiries },
                  { label: 'Confirmed Bookings', val: overview.totals.confirmedBookings },
                  { label: 'Completed Jobs', val: overview.totals.completedJobs },
                  { label: 'Customers CRM', val: overview.totals.totalCustomers },
                ].map((kpi) => (
                  <div key={kpi.label} className="rounded-xl border border-[#B6C5D2]/40 bg-white p-4 shadow-sm">
                    <div className="text-xs font-medium text-slate-500">{kpi.label}</div>
                    <div className="mt-1 font-mono text-2xl font-bold text-brand">{kpi.val}</div>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <section className="rounded-xl border border-[#B6C5D2]/40 bg-white p-5 shadow-sm">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-display text-base font-bold">Recent Enquiries</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('enquiries')}
                      className="text-xs font-semibold text-[#0E7473] hover:underline"
                    >
                      Manage all
                    </button>
                  </div>
                  {overview.recentEnquiries.length === 0 ? (
                    <p className="text-sm text-slate-500">No customer quote enquiries recorded yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {overview.recentEnquiries.map((enq) => (
                        <div key={enq.id} className="flex items-center justify-between py-2.5 text-sm">
                          <div>
                            <div className="font-semibold text-brand">
                              <span className="font-mono text-xs text-slate-500">{enq.referenceCode}</span> ·{' '}
                              {enq.customer?.fullName || 'Customer'}
                            </div>
                            <div className="text-xs text-slate-500">
                              {enq.suburb} {enq.postcode} · {enq.selectedServices.join(', ')}
                            </div>
                          </div>
                          <span
                            className={`rounded-md border px-2 py-0.5 text-xs font-semibold capitalize ${statusBadgeClass(enq.status)}`}
                          >
                            {enq.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section className="rounded-xl border border-[#B6C5D2]/40 bg-white p-5 shadow-sm">
                  <h2 className="mb-4 font-display text-base font-bold">Notification Dispatch Log</h2>
                  {overview.recentNotifications.length === 0 ? (
                    <p className="text-sm text-slate-500">No email or WhatsApp events logged yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {overview.recentNotifications.map((n) => (
                        <div key={n.id} className="py-2.5 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-brand">
                              [{n.channel.toUpperCase()}] {n.eventType}
                            </span>
                            <span
                              className={`rounded-md border px-2 py-0.5 font-semibold ${statusBadgeClass(n.deliveryStatus)}`}
                            >
                              {n.deliveryStatus}
                            </span>
                          </div>
                          <div className="mt-1 text-slate-600">{n.bodyPreview}</div>
                          {n.errorReason && <div className="mt-0.5 text-slate-400">{n.errorReason}</div>}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </div>
          )}

          {/* ENQUIRIES TAB */}
          {activeTab === 'enquiries' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#B6C5D2]/40 bg-white p-4">
                  <input
                    type="search"
                    value={enquirySearch}
                    onChange={(e) => setEnquirySearch(e.target.value)}
                    placeholder="Search reference, name, suburb or postcode..."
                    className="min-w-[220px] flex-1 rounded-lg border border-[#B6C5D2] px-3 py-2 text-sm"
                  />
                  <select
                    value={enquiryStatusFilter}
                    onChange={(e) => setEnquiryStatusFilter(e.target.value)}
                    className="rounded-lg border border-[#B6C5D2] px-3 py-2 text-sm"
                  >
                    <option value="all">All Statuses</option>
                    {ENQUIRY_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="divide-y divide-slate-100 rounded-xl border border-[#B6C5D2]/40 bg-white">
                  {filteredEnquiries.length === 0 ? (
                    <div className="p-8 text-center text-sm text-slate-500">
                      No matching quote enquiries found.
                    </div>
                  ) : (
                    filteredEnquiries.map((enq) => (
                      <button
                        key={enq.id}
                        type="button"
                        onClick={() => setSelectedEnquiryId(enq.id)}
                        className={`block w-full p-4 text-left transition hover:bg-[#F5F8FA] ${
                          selectedEnquiryId === enq.id ? 'bg-[#20C7C6]/10' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold text-[#0E7473]">{enq.referenceCode}</span>
                          <span
                            className={`rounded-md border px-2 py-0.5 text-xs font-semibold capitalize ${statusBadgeClass(enq.status)}`}
                          >
                            {enq.status}
                          </span>
                        </div>
                        <div className="mt-1 font-semibold text-brand">
                          {enq.customer?.fullName || 'Unknown'} — {enq.suburb} {enq.postcode}
                        </div>
                        <div className="mt-1 text-xs text-slate-600">
                          {enq.selectedServices.join(', ')} · {enq.preferredDate} ({enq.preferredTime})
                        </div>
                        {enq.quotedAmountAud && (
                          <div className="mt-1 font-mono text-xs font-semibold text-brand">
                            Quoted: ${enq.quotedAmountAud} AUD
                          </div>
                        )}
                      </button>
                    ))
                  )}
                </div>
              </div>

              <div className="lg:col-span-5">
                {selectedEnquiry ? (
                  <div className="space-y-4 rounded-xl border border-[#B6C5D2]/40 bg-white p-5 shadow-sm">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-mono text-xs font-bold text-[#0E7473]">
                          {selectedEnquiry.referenceCode}
                        </div>
                        <h3 className="font-display text-lg font-bold">
                          {selectedEnquiry.customer?.fullName}
                        </h3>
                        <p className="text-xs text-slate-600">
                          {selectedEnquiry.customer?.email} · {selectedEnquiry.customer?.phone}
                        </p>
                      </div>
                      <span
                        className={`rounded-md border px-2.5 py-1 text-xs font-semibold capitalize ${statusBadgeClass(selectedEnquiry.status)}`}
                      >
                        {selectedEnquiry.status}
                      </span>
                    </div>

                    <div className="rounded-lg bg-[#F5F8FA] p-3 text-xs leading-relaxed text-slate-700">
                      <div>
                        <strong>Services:</strong> {selectedEnquiry.selectedServices.join(', ')}
                      </div>
                      <div>
                        <strong>Property:</strong> {selectedEnquiry.propertyCategory} / {selectedEnquiry.propertyType}{' '}
                        ({selectedEnquiry.bedrooms} bed, {selectedEnquiry.bathrooms} bath
                        {selectedEnquiry.approxSizeSqm ? `, ${selectedEnquiry.approxSizeSqm} sqm` : ''})
                      </div>
                      <div>
                        <strong>Address:</strong> {selectedEnquiry.streetAddress || 'Suburb only'},{' '}
                        {selectedEnquiry.suburb} VIC {selectedEnquiry.postcode}
                      </div>
                      <div>
                        <strong>Schedule:</strong> {selectedEnquiry.preferredDate} ({selectedEnquiry.preferredTime}) ·{' '}
                        {selectedEnquiry.frequency}
                      </div>
                      {selectedEnquiry.additionalRequirements.length > 0 && (
                        <div>
                          <strong>Extras:</strong> {selectedEnquiry.additionalRequirements.join(', ')}
                        </div>
                      )}
                      {selectedEnquiry.instructions && (
                        <div>
                          <strong>Notes:</strong> {selectedEnquiry.instructions}
                        </div>
                      )}
                    </div>

                    <div className="space-y-3 border-t border-slate-100 pt-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="mb-1 block text-xs font-semibold">Status</label>
                          <select
                            value={enquiryStatusDraft}
                            onChange={(e) => setEnquiryStatusDraft(e.target.value)}
                            className="w-full rounded-lg border border-[#B6C5D2] px-3 py-2 text-sm"
                          >
                            {ENQUIRY_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold">Quoted Amount (AUD)</label>
                          <input
                            type="number"
                            step="0.01"
                            value={quoteAmountDraft}
                            onChange={(e) => setQuoteAmountDraft(e.target.value)}
                            placeholder="e.g. 320.00"
                            className="w-full rounded-lg border border-[#B6C5D2] px-3 py-2 font-mono text-sm"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold">Customer Quote Scope Notes</label>
                        <textarea
                          rows={3}
                          value={quoteNotesDraft}
                          onChange={(e) => setQuoteNotesDraft(e.target.value)}
                          className="w-full rounded-lg border border-[#B6C5D2] px-3 py-2 text-sm"
                          placeholder="Outline inclusions, crew size, or access assumptions..."
                        />
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleUpdateEnquiry({})}
                          className="rounded-lg bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-surface"
                        >
                          Save Changes
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleUpdateEnquiry({ sendQuoteEmail: true })}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#20C7C6] px-3.5 py-2 text-xs font-semibold text-brand-deep"
                        >
                          <Send className="h-3.5 w-3.5" /> Save & Email Quote
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleUpdateEnquiry({ convertToBooking: true })}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-600 px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Convert to Booking
                        </button>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 pt-3">
                      <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Internal Team Notes
                      </h4>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newNoteText}
                          onChange={(e) => setNewNoteText(e.target.value)}
                          placeholder="Add internal staff note..."
                          className="flex-1 rounded-lg border border-[#B6C5D2] px-3 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleAddInternalNote('enquiry', selectedEnquiry.id, newNoteText)}
                          className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Add
                        </button>
                      </div>
                      <ul className="mt-2 space-y-1.5">
                        {(selectedEnquiry.notes || []).map((note) => (
                          <li key={note.id} className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700">
                            <span className="font-semibold">{note.authorEmail}:</span> {note.noteText}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-[#B6C5D2] bg-white p-8 text-center text-sm text-slate-500">
                    Select an enquiry from the list to inspect details, issue a quotation, or convert to a booking.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* BOOKINGS TAB */}
          {activeTab === 'bookings' && (
            <div className="space-y-4">
              {bookings.length === 0 ? (
                <div className="rounded-xl border border-[#B6C5D2]/40 bg-white p-8 text-center text-sm text-slate-500">
                  No confirmed bookings yet. Convert an approved quotation enquiry to schedule a booking.
                </div>
              ) : (
                bookings.map((b) => (
                  <div
                    key={b.id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-[#B6C5D2]/40 bg-white p-5 md:flex-row md:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#0E7473]">{b.referenceCode}</span>
                        <span
                          className={`rounded-md border px-2 py-0.5 text-xs font-semibold capitalize ${statusBadgeClass(b.status)}`}
                        >
                          {b.status}
                        </span>
                      </div>
                      <div className="mt-1 font-semibold text-brand">
                        {b.customer?.fullName} · {b.streetAddress} ({b.suburb} {b.postcode})
                      </div>
                      <div className="mt-1 text-xs text-slate-600">
                        {b.scheduledDate} ({b.scheduledTime}) · {b.frequency} · Services:{' '}
                        {b.services.map((s) => s.serviceTitle).join(', ')}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={b.status}
                        onChange={(e) => handleUpdateBooking(b, { status: e.target.value })}
                        className="rounded-lg border border-[#B6C5D2] px-3 py-1.5 text-xs font-semibold"
                      >
                        {BOOKING_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleUpdateBooking(b, { sendReminderEmail: true })}
                        className="rounded-lg border border-[#20C7C6] px-3 py-1.5 text-xs font-semibold text-[#0E7473] hover:bg-[#20C7C6]/10"
                      >
                        Send Reminder Email
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* CUSTOMERS CRM TAB */}
          {activeTab === 'customers' && (
            <div className="space-y-4">
              {customers.length === 0 ? (
                <div className="rounded-xl border border-[#B6C5D2]/40 bg-white p-8 text-center text-sm text-slate-500">
                  No customers recorded yet. Customers are created automatically when enquiries are submitted.
                </div>
              ) : (
                customers.map((c) => (
                  <div key={c.id} className="rounded-xl border border-[#B6C5D2]/40 bg-white p-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <h3 className="font-display text-base font-bold">{c.fullName}</h3>
                        <p className="text-xs text-slate-600">
                          {c.email} · {c.phone} · {c.defaultSuburb || 'Melbourne'} {c.defaultPostcode || ''}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Enquiries: <strong>{c.enquiryCount ?? 0}</strong> · Bookings:{' '}
                          <strong>{c.bookingCount ?? 0}</strong> · Type: {c.customerType}
                        </p>
                      </div>
                      <select
                        value={c.communicationStatus}
                        onChange={async (e) => {
                          await adminFetch(`/api/admin/customers/${c.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({ communicationStatus: e.target.value }),
                          });
                          loadAllAdminData();
                        }}
                        className="rounded-lg border border-[#B6C5D2] px-3 py-1.5 text-xs font-semibold"
                      >
                        <option value="active">Communication: Active</option>
                        <option value="do_not_contact">Communication: Do Not Contact</option>
                      </select>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <input
                        type="text"
                        value={customerNoteDrafts[c.id] || ''}
                        onChange={(e) =>
                          setCustomerNoteDrafts((prev) => ({ ...prev, [c.id]: e.target.value }))
                        }
                        placeholder="Add CRM note for customer..."
                        className="flex-1 rounded-lg border border-[#B6C5D2] px-3 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          handleAddInternalNote('customer', c.id, customerNoteDrafts[c.id] || '')
                        }
                        className="rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Save Note
                      </button>
                    </div>
                    {(c.notes || []).length > 0 && (
                      <div className="mt-2 space-y-1">
                        {c.notes!.map((n) => (
                          <div key={n.id} className="rounded bg-slate-50 px-2.5 py-1 text-xs text-slate-700">
                            <strong>{n.authorEmail}:</strong> {n.noteText}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* SERVICES TAB */}
          {activeTab === 'services' && (
            <div className="space-y-6">
              <form
                onSubmit={handleCreateService}
                className="grid gap-3 rounded-xl border border-[#B6C5D2]/40 bg-white p-5 md:grid-cols-5"
              >
                <input
                  required
                  value={newService.title}
                  onChange={(e) => setNewService({ ...newService, title: e.target.value })}
                  placeholder="Service title (e.g. Tile & Grout Cleaning)"
                  className="rounded-lg border border-[#B6C5D2] px-3 py-2 text-xs md:col-span-2"
                />
                <input
                  required
                  value={newService.slug}
                  onChange={(e) => setNewService({ ...newService, slug: e.target.value })}
                  placeholder="slug-melbourne"
                  className="rounded-lg border border-[#B6C5D2] px-3 py-2 text-xs"
                />
                <select
                  value={newService.category}
                  onChange={(e) => setNewService({ ...newService, category: e.target.value })}
                  className="rounded-lg border border-[#B6C5D2] px-3 py-2 text-xs"
                >
                  <option value="residential">residential</option>
                  <option value="commercial">commercial</option>
                  <option value="specialist">specialist</option>
                </select>
                <button
                  type="submit"
                  className="rounded-lg bg-[#20C7C6] px-4 py-2 text-xs font-bold text-brand-deep"
                >
                  + Add Service
                </button>
              </form>

              <div className="grid gap-4 md:grid-cols-2">
                {services.map((svc) => (
                  <div key={svc.id} className="rounded-xl border border-[#B6C5D2]/40 bg-white p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-sm font-bold">{svc.title}</h3>
                        <p className="text-xs text-slate-500">
                          /{svc.slug} · {svc.category}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await adminFetch(`/api/admin/services/${svc.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ isFeatured: !svc.isFeatured }),
                            });
                            await loadAllAdminData();
                            await refreshBootstrap();
                          }}
                          className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                            svc.isFeatured
                              ? 'bg-[#20C7C6]/20 text-[#0E7473]'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {svc.isFeatured ? 'Featured' : 'Standard'}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await adminFetch(`/api/admin/services/${svc.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ isActive: !svc.isActive }),
                            });
                            await loadAllAdminData();
                            await refreshBootstrap();
                          }}
                          className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                            svc.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {svc.isActive ? 'Active' : 'Hidden'}
                        </button>
                      </div>
                    </div>
                    <p className="mt-2 text-xs text-slate-600">{svc.shortDescription}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PRICING TAB */}
          {activeTab === 'pricing' && (
            <div className="space-y-4">
              {pricing.map((rule) => (
                <div
                  key={rule.id}
                  className="grid gap-3 rounded-xl border border-[#B6C5D2]/40 bg-white p-4 md:grid-cols-12 md:items-center"
                >
                  <div className="md:col-span-4">
                    <div className="font-semibold text-brand">{rule.ruleName}</div>
                    <div className="text-xs text-slate-500">{rule.unitType}</div>
                  </div>
                  <div className="md:col-span-5">
                    <div className="text-xs text-slate-700">{rule.pricingNote}</div>
                    <div className="mt-1 font-mono text-xs text-[#0E7473]">
                      {rule.guideFromAud ? `Guide from $${rule.guideFromAud} AUD` : 'Custom Quote Upon Inspection'}
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-2 md:col-span-3">
                    <button
                      type="button"
                      onClick={async () => {
                        const nextFrom = window.prompt(
                          'Enter guide starting price in AUD (leave blank for Custom Quote):',
                          rule.guideFromAud || ''
                        );
                        if (nextFrom === null) return;
                        await adminFetch(`/api/admin/pricing/${rule.id}`, {
                          method: 'PATCH',
                          body: JSON.stringify({ guideFromAud: nextFrom.trim() || null }),
                        });
                        await loadAllAdminData();
                        await refreshBootstrap();
                        showToast('ok', 'Pricing rule updated.');
                      }}
                      className="rounded-lg border border-[#B6C5D2] px-3 py-1.5 text-xs font-semibold hover:bg-slate-50"
                    >
                      Edit Guide AUD
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminFetch(`/api/admin/pricing/${rule.id}`, {
                          method: 'PATCH',
                          body: JSON.stringify({ isActive: !rule.isActive }),
                        });
                        await loadAllAdminData();
                        await refreshBootstrap();
                      }}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                        rule.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {rule.isActive ? 'Published' : 'Hidden'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* LOCATIONS TAB */}
          {activeTab === 'locations' && (
            <div className="space-y-6">
              <form
                onSubmit={handleCreateLocation}
                className="grid gap-3 rounded-xl border border-[#B6C5D2]/40 bg-white p-5 md:grid-cols-5"
              >
                <input
                  required
                  value={newLocation.suburb}
                  onChange={(e) => setNewLocation({ ...newLocation, suburb: e.target.value })}
                  placeholder="Suburb (e.g. Kew)"
                  className="rounded-lg border border-[#B6C5D2] px-3 py-2 text-xs"
                />
                <input
                  required
                  value={newLocation.postcode}
                  onChange={(e) => setNewLocation({ ...newLocation, postcode: e.target.value })}
                  placeholder="Postcode (e.g. 3101)"
                  className="rounded-lg border border-[#B6C5D2] px-3 py-2 font-mono text-xs"
                />
                <input
                  value={newLocation.region}
                  onChange={(e) => setNewLocation({ ...newLocation, region: e.target.value })}
                  placeholder="Region (e.g. Inner East)"
                  className="rounded-lg border border-[#B6C5D2] px-3 py-2 text-xs"
                />
                <input
                  value={newLocation.introText}
                  onChange={(e) => setNewLocation({ ...newLocation, introText: e.target.value })}
                  placeholder="Optional local intro..."
                  className="rounded-lg border border-[#B6C5D2] px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#20C7C6] px-4 py-2 text-xs font-bold text-brand-deep"
                >
                  + Add Suburb
                </button>
              </form>

              <div className="grid gap-4 md:grid-cols-3">
                {locations.map((loc) => (
                  <div key={loc.id} className="rounded-xl border border-[#B6C5D2]/40 bg-white p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-display text-sm font-bold">
                          {loc.suburb} ({loc.postcode})
                        </h3>
                        <p className="text-xs text-slate-500">{loc.region}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminFetch(`/api/admin/locations/${loc.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({ isPublished: !loc.isPublished }),
                          });
                          await loadAllAdminData();
                          await refreshBootstrap();
                        }}
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                          loc.isPublished ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {loc.isPublished ? 'Published' : 'Unpublished'}
                      </button>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs text-slate-600">{loc.introText}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* REVIEWS TAB */}
          {activeTab === 'reviews' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#20C7C6]/30 bg-white p-4 text-xs text-slate-600">
                ShineCraft never displays fabricated reviews. Customer feedback submitted via the site remains hidden until marked both <strong>Verified</strong> and <strong>Published</strong> below.
              </div>
              {reviews.length === 0 ? (
                <div className="rounded-xl border border-[#B6C5D2]/40 bg-white p-8 text-center text-sm text-slate-500">
                  0 reviews submitted yet. Verified customer reviews will appear here for moderation.
                </div>
              ) : (
                reviews.map((rev) => (
                  <div key={rev.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#B6C5D2]/40 bg-white p-4">
                    <div className="max-w-2xl">
                      <div className="text-sm font-bold">
                        {rev.customerName} ({rev.suburb}) — {rev.rating}/5
                      </div>
                      <p className="mt-1 text-xs text-slate-600">"{rev.quoteText}"</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await adminFetch(`/api/admin/reviews/${rev.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({ isVerified: !rev.isVerified, isPublished: !rev.isPublished }),
                          });
                          await loadAllAdminData();
                          await refreshBootstrap();
                        }}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                          rev.isPublished ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {rev.isPublished ? 'Published & Verified' : 'Approve & Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminFetch(`/api/admin/reviews/${rev.id}`, { method: 'DELETE' });
                          await loadAllAdminData();
                          await refreshBootstrap();
                        }}
                        className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                        aria-label="Delete review"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* BUSINESS SETTINGS TAB */}
          {activeTab === 'settings' && settings && (
            <div className="space-y-6">
              <AdminThemeCustomizer
                themeConfig={themeConfig}
                onPreviewTheme={previewThemeConfig}
                onSaveTheme={handleSaveTheme}
                busy={busy}
              />
              <form onSubmit={handleSaveSettings} className="space-y-5 rounded-xl border border-[#B6C5D2]/40 bg-white p-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Registered Business Name</label>
                  <input
                    value={settings.registeredBusinessName || ''}
                    onChange={(e) => setSettings({ ...settings, registeredBusinessName: e.target.value })}
                    placeholder="Pending owner verification"
                    className="w-full rounded-lg border border-[#B6C5D2] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Australian Business Number (ABN)</label>
                  <input
                    value={settings.abn || ''}
                    onChange={(e) => setSettings({ ...settings, abn: e.target.value })}
                    placeholder="XX XXX XXX XXX"
                    className="w-full rounded-lg border border-[#B6C5D2] px-3 py-2 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Official Melbourne Phone</label>
                  <input
                    value={settings.officialPhone || ''}
                    onChange={(e) => setSettings({ ...settings, officialPhone: e.target.value })}
                    placeholder="04XX XXX XXX or (03) XXXX XXXX"
                    className="w-full rounded-lg border border-[#B6C5D2] px-3 py-2 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Official Business Email</label>
                  <input
                    type="email"
                    value={settings.businessEmail || ''}
                    onChange={(e) => setSettings({ ...settings, businessEmail: e.target.value })}
                    placeholder="hello@yourdomain.com.au"
                    className="w-full rounded-lg border border-[#B6C5D2] px-3 py-2 text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="mb-1 block text-xs font-semibold">Official Address / Service Base</label>
                  <input
                    value={settings.businessAddress || ''}
                    onChange={(e) => setSettings({ ...settings, businessAddress: e.target.value })}
                    placeholder="Verified Melbourne office address (leave blank if mobile service only)"
                    className="w-full rounded-lg border border-[#B6C5D2] px-3 py-2 text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="mb-1 block text-xs font-semibold">Public Liability Insurance Summary</label>
                  <input
                    value={settings.insuranceDetails || ''}
                    onChange={(e) => setSettings({ ...settings, insuranceDetails: e.target.value })}
                    placeholder="e.g. Public Liability Insurance Policy verified — details available on request"
                    className="w-full rounded-lg border border-[#B6C5D2] px-3 py-2 text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="mb-1 block text-xs font-semibold">Cancellation Policy Summary</label>
                  <textarea
                    rows={2}
                    value={settings.cancellationPolicySummary || ''}
                    onChange={(e) => setSettings({ ...settings, cancellationPolicySummary: e.target.value })}
                    className="w-full rounded-lg border border-[#B6C5D2] px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex items-center gap-3 md:col-span-2">
                  <input
                    id="revealToggle"
                    type="checkbox"
                    checked={settings.revealAnimationEnabled}
                    onChange={(e) => setSettings({ ...settings, revealAnimationEnabled: e.target.checked })}
                    className="h-4 w-4 accent-[#20C7C6]"
                  />
                  <label htmlFor="revealToggle" className="text-sm font-medium">
                    Enable first-visit 3D Dusty-Glass Clean Reveal animation on homepage
                  </label>
                </div>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="rounded-xl bg-[#20C7C6] px-6 py-2.5 text-sm font-bold text-brand-deep"
              >
                Save Business Settings
              </button>
            </form>
            </div>
          )}

          {/* INTEGRATIONS TAB */}
          {activeTab === 'integrations' && (
            <div className="grid gap-4 md:grid-cols-2">
              {integrations.map((intg) => {
                const envReady = envStatus[intg.providerKey];
                return (
                  <div key={intg.id} className="rounded-xl border border-[#B6C5D2]/40 bg-white p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-sm font-bold">{intg.displayName}</h3>
                        <p className="font-mono text-xs text-slate-500">{intg.providerKey}</p>
                      </div>
                      <span
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                          envReady ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {envReady ? 'Ready / Configured' : 'Optional — Not Configured'}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                      <span className="text-xs text-slate-600">
                        Public config keys: {Object.keys(intg.publicConfig || {}).length || 'None'}
                      </span>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminFetch(`/api/admin/integrations/${intg.providerKey}`, {
                            method: 'PATCH',
                            body: JSON.stringify({ isEnabled: !intg.isEnabled }),
                          });
                          await loadAllAdminData();
                          await refreshBootstrap();
                        }}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                          intg.isEnabled ? 'bg-brand text-white' : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {intg.isEnabled ? 'Enabled' : 'Disabled'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ANALYTICS TAB */}
          {activeTab === 'analytics' && overview && (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-xl border border-[#B6C5D2]/40 bg-white p-5">
                <h3 className="mb-3 font-display text-base font-bold">Enquiries by Cleaning Service</h3>
                {overview.servicePopularity.length === 0 ? (
                  <p className="text-sm text-slate-500">Live service popularity will appear after quote submissions.</p>
                ) : (
                  <div className="space-y-2.5">
                    {overview.servicePopularity.map((item) => (
                      <div key={item.name}>
                        <div className="mb-1 flex justify-between text-xs">
                          <span className="font-medium">{item.name}</span>
                          <span className="font-mono font-bold">{item.count}</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full bg-[#20C7C6]"
                            style={{
                              width: `${Math.min(100, (item.count / Math.max(1, overview.totals.totalEnquiries)) * 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-[#B6C5D2]/40 bg-white p-5">
                <h3 className="mb-3 font-display text-base font-bold">Monthly Enquiry Volume</h3>
                {overview.monthlyTrends.length === 0 ? (
                  <p className="text-sm text-slate-500">Monthly database trends will appear as enquiries arrive.</p>
                ) : (
                  <div className="space-y-2.5">
                    {overview.monthlyTrends.map((m) => (
                      <div key={m.month} className="flex items-center justify-between text-xs">
                        <span className="font-mono">{m.month}</span>
                        <span className="rounded bg-brand px-2.5 py-0.5 font-mono font-bold text-white">
                          {m.count}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </>
  );
}
