import { Check, ShieldCheck } from 'lucide-react';
import {
  computeWizardProgress,
  getWizardStepsForMode,
} from '../utils/wizardProgress';

interface WizardProgressBarProps {
  mode: 'quote' | 'booking';
  currentStep: number;
  maxReachedStep?: number;
  isCompleted?: boolean;
  stepSummaries?: Partial<Record<number, string>>;
  onStepSelect?: (stepNumber: number) => void;
}

export function WizardProgressBar({
  mode,
  currentStep,
  maxReachedStep,
  isCompleted = false,
  stepSummaries,
  onStepSelect,
}: WizardProgressBarProps) {
  const steps = getWizardStepsForMode(mode);
  const progress = computeWizardProgress(currentStep, isCompleted, steps, maxReachedStep);
  const activeStepMeta = steps[progress.currentStep - 1] || steps[0];

  const remainingLabel = isCompleted
    ? 'Submitted'
    : progress.stepsRemaining === 0
      ? 'Final review'
      : progress.stepsRemaining === 1
        ? '1 step left'
        : `${progress.stepsRemaining} steps left`;

  return (
    <div
      data-testid="wizard-progress-bar"
      className="bg-gradient-to-r from-[#0D192B]/96 via-brand/95 to-[#152844]/95 backdrop-blur-xl text-[#F8FAFC] px-5 sm:px-8 py-5 sm:py-6 border-b border-white/15"
    >
      {/* Top Status & Conversion Reassurance Row */}
      <div className="flex flex-wrap items-start sm:items-center justify-between gap-3 mb-5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="text-xs font-semibold text-[#94E2E0]">
              {mode === 'booking'
                ? 'Book a Cleaning · Appointment Request'
                : 'Free Quotation Request'}
            </p>
            <span className="hidden md:inline text-white/25" aria-hidden="true">
              |
            </span>
            <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-[#CBD5E1]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#94E2E0]" aria-hidden="true" />
              <span>No upfront card required · Written AUD confirmation</span>
            </span>
          </div>
          <p className="text-sm font-medium text-white">
            {isCompleted
              ? 'All 6 steps completed — request logged'
              : `Step ${progress.currentStep} of ${progress.totalSteps}: ${activeStepMeta.label} — ${activeStepMeta.description}`}
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono-tabular shrink-0">
          <span className="text-[#CBD5E1]">{remainingLabel}</span>
          <span className="text-white/25" aria-hidden="true">
            ·
          </span>
          <span className="font-semibold text-[#94E2E0]">
            {progress.percentComplete}% complete
          </span>
        </div>
      </div>

      {/* Desktop / Tablet Visual Connected Stepper */}
      <nav aria-label="Booking progress" className="hidden sm:block relative">
        {/* Continuous horizontal connector line centered behind step nodes */}
        <div
          aria-hidden="true"
          className="absolute top-[18px] left-[8.333%] right-[8.333%] h-[2px] bg-white/15 rounded-full overflow-hidden"
        >
          <div
            data-testid="wizard-progress-fill"
            className="h-full w-full bg-[#7CD4D2] origin-left transition-transform duration-300 ease-out"
            style={{ transform: `scaleX(${progress.trackScaleX})` }}
          />
        </div>

        <ol className="relative z-10 grid grid-cols-6 gap-2">
          {progress.stepStates.map((item) => {
            const isStepDone = item.status === 'completed';
            const isStepCurrent = item.status === 'current';
            const clickable = item.canNavigate && Boolean(onStepSelect);
            const summary = stepSummaries?.[item.number];

            return (
              <li key={item.number} className="flex flex-col items-center text-center min-w-0">
                <button
                  type="button"
                  disabled={!clickable}
                  aria-current={isStepCurrent ? 'step' : undefined}
                  aria-label={`Step ${item.number}: ${item.label}${
                    isStepDone
                      ? ' (completed, click to edit)'
                      : isStepCurrent
                        ? ' (current step)'
                        : clickable
                          ? ' (visited, click to return)'
                          : ''
                  }`}
                  onClick={() => clickable && onStepSelect?.(item.number)}
                  className={`group flex flex-col items-center w-full focus:outline-none ${
                    clickable ? 'cursor-pointer' : 'cursor-default'
                  }`}
                >
                  <span
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-mono-tabular font-bold transition-all duration-200 ${
                      isStepDone
                        ? 'bg-[#7CD4D2] text-brand-deep shadow-sm group-hover:bg-white group-hover:scale-105 group-focus-visible:ring-2 group-focus-visible:ring-white'
                        : isStepCurrent
                          ? 'bg-white text-brand ring-4 ring-white/25 shadow-md'
                          : clickable
                            ? 'bg-white/10 backdrop-blur-sm text-white border border-white/40 group-hover:border-white group-hover:bg-white/20 group-focus-visible:ring-2 group-focus-visible:ring-white'
                            : 'bg-white/[0.06] backdrop-blur-sm text-[#CBD5E1]/65 border border-white/15'
                    }`}
                  >
                    {isStepDone ? (
                      <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                    ) : (
                      item.number
                    )}
                  </span>

                  <span
                    className={`text-xs mt-2 whitespace-nowrap transition-colors ${
                      isStepCurrent
                        ? 'text-white font-semibold'
                        : isStepDone
                          ? 'text-[#94E2E0] font-medium group-hover:text-white'
                          : clickable
                            ? 'text-[#E2E8F0] font-medium group-hover:text-white'
                            : 'text-[#CBD5E1]/60 font-normal'
                    }`}
                  >
                    {item.label}
                  </span>

                  {summary && (
                    <span
                      title={summary}
                      className="mt-0.5 text-[11px] leading-tight text-[#CBD5E1]/75 max-w-[116px] truncate"
                    >
                      {summary}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Mobile Interactive Linear Progress Bar + Quick Step Switcher */}
      <nav aria-label="Mobile booking progress" className="sm:hidden space-y-3">
        <div
          aria-hidden="true"
          className="w-full h-1.5 bg-white/15 rounded-full overflow-hidden"
        >
          <div
            className="h-full w-full bg-[#7CD4D2] origin-left transition-transform duration-300 ease-out"
            style={{
              transform: `scaleX(${isCompleted ? 1 : progress.currentStep / progress.totalSteps})`,
            }}
          />
        </div>

        <ol className="grid grid-cols-6 gap-1.5">
          {progress.stepStates.map((item) => {
            const isStepDone = item.status === 'completed';
            const isStepCurrent = item.status === 'current';
            const clickable = item.canNavigate && Boolean(onStepSelect);

            return (
              <li key={item.number}>
                <button
                  type="button"
                  disabled={!clickable}
                  aria-current={isStepCurrent ? 'step' : undefined}
                  aria-label={`Step ${item.number}: ${item.label}`}
                  onClick={() => clickable && onStepSelect?.(item.number)}
                  className={`w-full h-9 rounded-lg flex items-center justify-center text-xs font-mono-tabular font-bold transition-colors ${
                    isStepDone
                      ? 'bg-[#7CD4D2] text-brand-deep cursor-pointer'
                      : isStepCurrent
                        ? 'bg-white text-brand ring-2 ring-white/30'
                        : clickable
                          ? 'bg-white/10 backdrop-blur-sm text-white border border-white/40 cursor-pointer'
                          : 'bg-white/[0.06] backdrop-blur-sm text-[#CBD5E1]/55 border border-white/15'
                  }`}
                >
                  {isStepDone ? (
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
                  ) : (
                    item.number
                  )}
                </button>
              </li>
            );
          })}
        </ol>

        <div className="flex items-center justify-between gap-2 text-xs pt-0.5">
          <span className="font-semibold text-white">
            {isCompleted ? 'Submitted' : `${activeStepMeta.number}. ${activeStepMeta.label}`}
          </span>
          <span className="text-[#CBD5E1] truncate">
            {stepSummaries?.[progress.currentStep] ||
              (isCompleted ? 'Enquiry logged' : activeStepMeta.description)}
          </span>
        </div>
      </nav>
    </div>
  );
}
