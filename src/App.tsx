import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { HelmetProvider } from 'react-helmet-async';
import { SiteProvider } from './context/SiteContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';

const AboutPage = lazy(() =>
  import('./pages/InfoAndLegalPages').then((m) => ({ default: m.AboutPage }))
);
const PricingPage = lazy(() =>
  import('./pages/InfoAndLegalPages').then((m) => ({ default: m.PricingPage }))
);
const FaqPage = lazy(() =>
  import('./pages/InfoAndLegalPages').then((m) => ({ default: m.FaqPage }))
);
const LegalPolicyPage = lazy(() =>
  import('./pages/InfoAndLegalPages').then((m) => ({ default: m.LegalPolicyPage }))
);

const AllServicesPage = lazy(() =>
  import('./pages/ServicesPages').then((m) => ({ default: m.AllServicesPage }))
);
const ResidentialCleaningPage = lazy(() =>
  import('./pages/ServicesPages').then((m) => ({ default: m.ResidentialCleaningPage }))
);
const CommercialCleaningPage = lazy(() =>
  import('./pages/ServicesPages').then((m) => ({ default: m.CommercialCleaningPage }))
);
const ServiceDetailPage = lazy(() =>
  import('./pages/ServicesPages').then((m) => ({ default: m.ServiceDetailPage }))
);

const LocationsIndexPage = lazy(() =>
  import('./pages/LocationsPages').then((m) => ({ default: m.LocationsIndexPage }))
);
const LocationDetailPage = lazy(() =>
  import('./pages/LocationsPages').then((m) => ({ default: m.LocationDetailPage }))
);

const RequestQuotePage = lazy(() =>
  import('./pages/QuoteBookingContactPages').then((m) => ({ default: m.RequestQuotePage }))
);
const BookCleaningPage = lazy(() =>
  import('./pages/QuoteBookingContactPages').then((m) => ({ default: m.BookCleaningPage }))
);
const ContactPage = lazy(() =>
  import('./pages/QuoteBookingContactPages').then((m) => ({ default: m.ContactPage }))
);

const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);

function RouteFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center text-sm text-brand/65">
      Loading ShineCraft...
    </div>
  );
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <HelmetProvider>
      <MotionConfig reducedMotion="user">
        <ErrorBoundary>
          <SiteProvider>
            <BrowserRouter>
              <ScrollToTop />
            <Suspense fallback={<RouteFallback />}>
              <Routes>
              <Route
                path="/"
                element={
                  <Layout>
                    <HomePage />
                  </Layout>
                }
              />
              <Route
                path="/about"
                element={
                  <Layout>
                    <AboutPage />
                  </Layout>
                }
              />
              <Route
                path="/services"
                element={
                  <Layout>
                    <AllServicesPage />
                  </Layout>
                }
              />
              <Route
                path="/services/:slug"
                element={
                  <Layout>
                    <ServiceDetailPage />
                  </Layout>
                }
              />
              <Route
                path="/residential-cleaning"
                element={
                  <Layout>
                    <ResidentialCleaningPage />
                  </Layout>
                }
              />
              <Route
                path="/commercial-cleaning"
                element={
                  <Layout>
                    <CommercialCleaningPage />
                  </Layout>
                }
              />
              <Route
                path="/pricing"
                element={
                  <Layout>
                    <PricingPage />
                  </Layout>
                }
              />
              <Route
                path="/locations"
                element={
                  <Layout>
                    <LocationsIndexPage />
                  </Layout>
                }
              />
              <Route
                path="/locations/:slug"
                element={
                  <Layout>
                    <LocationDetailPage />
                  </Layout>
                }
              />
              <Route
                path="/request-a-quote"
                element={
                  <Layout>
                    <RequestQuotePage />
                  </Layout>
                }
              />
              <Route
                path="/book-a-cleaning"
                element={
                  <Layout>
                    <BookCleaningPage />
                  </Layout>
                }
              />
              <Route
                path="/contact"
                element={
                  <Layout>
                    <ContactPage />
                  </Layout>
                }
              />
              <Route
                path="/faq"
                element={
                  <Layout>
                    <FaqPage />
                  </Layout>
                }
              />
              <Route
                path="/privacy-policy"
                element={
                  <Layout>
                    <LegalPolicyPage type="privacy" />
                  </Layout>
                }
              />
              <Route
                path="/terms-and-conditions"
                element={
                  <Layout>
                    <LegalPolicyPage type="terms" />
                  </Layout>
                }
              />
              <Route
                path="/cancellation-policy"
                element={
                  <Layout>
                    <LegalPolicyPage type="cancellation" />
                  </Layout>
                }
              />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            </Suspense>
          </BrowserRouter>
        </SiteProvider>
      </ErrorBoundary>
    </MotionConfig>
    </HelmetProvider>
  );
}
