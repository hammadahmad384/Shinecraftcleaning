import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  MessageSquareQuote,
  Quote,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import {
  clampReviewRating,
  formatReviewerInitials,
  resolveReviewServiceLabel,
  summarizeVerifiedReviews,
} from '../utils/testimonials';

export function ClientTestimonials() {
  const { reviews, services, loading } = useSite();
  const summary = summarizeVerifiedReviews(reviews);

  return (
    <section
      aria-labelledby="client-testimonials-heading"
      data-testid="client-testimonials-section"
      className="py-16 lg:py-20 bg-white/55 backdrop-blur-sm border-y border-[#CBD5E1]/50"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-sm font-semibold text-[#475569]">
              Client Testimonials
            </p>
            <h2
              id="client-testimonials-heading"
              className="font-display text-3xl font-bold text-brand"
            >
              Genuine Reviews from Melbourne Clients
            </h2>
            {summary.hasReviews && summary.averageRating !== null && (
              <p className="text-sm text-[#475569] flex items-center gap-2">
                <span className="font-semibold text-brand font-mono-tabular">
                  {summary.averageRating.toFixed(1)} / 5.0
                </span>
                <span>
                  across {summary.count} verified {summary.count === 1 ? 'review' : 'reviews'}
                </span>
              </p>
            )}
          </div>

          <Link
            to="/contact#leave-review"
            className="text-sm font-semibold text-brand hover:text-[#3B828C] transition-colors whitespace-nowrap"
          >
            Share your experience →
          </Link>
        </div>

        {/* Loading Skeleton Grid */}
        {loading && reviews.length === 0 ? (
          <div
            aria-hidden="true"
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-[#F5F8FA] border border-[#CBD5E1]/60 space-y-4 animate-pulse"
              >
                <div className="h-4 w-28 rounded bg-[#CBD5E1]/50" />
                <div className="space-y-2">
                  <div className="h-3.5 w-full rounded bg-[#CBD5E1]/40" />
                  <div className="h-3.5 w-5/6 rounded bg-[#CBD5E1]/40" />
                  <div className="h-3.5 w-2/3 rounded bg-[#CBD5E1]/30" />
                </div>
                <div className="pt-4 border-t border-[#CBD5E1]/40 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#CBD5E1]/50" />
                  <div className="space-y-1.5">
                    <div className="h-3.5 w-24 rounded bg-[#CBD5E1]/50" />
                    <div className="h-3 w-32 rounded bg-[#CBD5E1]/35" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : reviews.length > 0 ? (
          /* Published Verified Reviews — Responsive Horizontal Grid */
          <div
            data-testid="testimonials-grid"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {reviews.map((rev) => {
              const rating = clampReviewRating(rev.rating);
              const serviceLabel = resolveReviewServiceLabel(rev.serviceSlug, services);

              return (
                <article
                  key={rev.id}
                  className="p-6 sm:p-7 rounded-2xl bg-white/75 backdrop-blur-xl border border-white/90 ring-1 ring-brand/[0.07] shadow-[0_14px_34px_-20px_rgba(16,29,50,0.12)] flex flex-col justify-between gap-5 hover:bg-white/90 hover:ring-brand/15 hover:-translate-y-0.5 transition-all duration-300 ease-editorial"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div
                        className="flex items-center gap-1"
                        aria-label={`${rating} out of 5 stars`}
                      >
                        {Array.from({ length: 5 }).map((_, starIdx) => (
                          <Star
                            key={starIdx}
                            className={`w-4 h-4 ${
                              starIdx < rating
                                ? 'fill-[#D97706] text-[#D97706]'
                                : 'text-[#CBD5E1]'
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      {rev.isVerified && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#3B828C]">
                          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Verified Client</span>
                        </span>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Quote
                        className="w-4 h-4 text-[#94A3B8]"
                        aria-hidden="true"
                      />
                      <p className="text-sm sm:text-[15px] text-brand/90 leading-relaxed">
                        “{rev.quoteText}”
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#CBD5E1]/60 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        aria-hidden="true"
                        className="w-9 h-9 rounded-full bg-brand text-white text-xs font-semibold flex items-center justify-center shrink-0"
                      >
                        {formatReviewerInitials(rev.customerName)}
                      </div>
                      <div className="min-w-0 text-xs">
                        <p className="font-semibold text-brand truncate">
                          {rev.customerName}
                        </p>
                        <p className="text-[#475569] truncate">
                          {rev.customerRoleOrContext || 'Melbourne Client'} · {rev.suburb}
                        </p>
                      </div>
                    </div>

                    {serviceLabel && (
                      <span className="text-[11px] font-medium text-[#475569] text-right shrink-0">
                        {serviceLabel}
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* Honest Empty-State Social Proof Grid (No Fabricated Ratings) */
          <div
            data-testid="testimonials-grid"
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            <article className="p-6 sm:p-7 rounded-2xl bg-white/75 backdrop-blur-xl border border-white/90 ring-1 ring-brand/[0.07] shadow-[0_14px_34px_-20px_rgba(16,29,50,0.12)] flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <ShieldCheck className="w-6 h-6 text-[#3B828C]" aria-hidden="true" />
                <h3 className="font-display text-base font-bold text-brand">
                  Verified Reviews Only
                </h3>
                <p className="text-sm text-brand/75 leading-relaxed">
                  ShineCraft publishes only authentic testimonials approved by our Melbourne team—never fabricated star counts or stock quotes.
                </p>
              </div>
              <p className="text-xs font-medium text-[#475569] pt-3 border-t border-[#CBD5E1]/50">
                100% authentic client moderation
              </p>
            </article>

            <article className="p-6 sm:p-7 rounded-2xl bg-white/75 backdrop-blur-xl border border-white/90 ring-1 ring-brand/[0.07] shadow-[0_14px_34px_-20px_rgba(16,29,50,0.12)] flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <CheckCircle2 className="w-6 h-6 text-[#3B828C]" aria-hidden="true" />
                <h3 className="font-display text-base font-bold text-brand">
                  Written Scope &amp; Accountability
                </h3>
                <p className="text-sm text-brand/75 leading-relaxed">
                  Every home clean, bond vacate, and commercial site includes a clear written AUD scope and checklist reviewed prior to arrival.
                </p>
              </div>
              <p className="text-xs font-medium text-[#475569] pt-3 border-t border-[#CBD5E1]/50">
                Residential, vacate &amp; commercial Melbourne
              </p>
            </article>

            <article className="p-6 sm:p-7 rounded-2xl bg-gradient-to-br from-brand/96 to-brand-surface/95 backdrop-blur-xl border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_18px_40px_-22px_rgba(9,20,35,0.45)] text-[#F8FAFC] flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <MessageSquareQuote className="w-6 h-6 text-[#94E2E0]" aria-hidden="true" />
                <h3 className="font-display text-base font-bold text-white">
                  Booked with ShineCraft Recently?
                </h3>
                <p className="text-sm text-[#CBD5E1] leading-relaxed">
                  Share feedback from your recent Melbourne service. Once verified, your review appears right here for future clients.
                </p>
              </div>
              <Link
                to="/contact#leave-review"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white text-brand text-xs font-semibold hover:bg-[#E2E8F0] transition-colors w-full sm:w-auto"
              >
                <span>Submit a Client Review</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </article>
          </div>
        )}
      </div>
    </section>
  );
}
