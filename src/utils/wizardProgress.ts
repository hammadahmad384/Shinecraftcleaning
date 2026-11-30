export interface WizardStepMeta {
  number: number;
  label: string;
  description: string;
}

export const QUOTE_WIZARD_STEPS: WizardStepMeta[] = [
  { number: 1, label: 'Services', description: 'Select cleaning types' },
  { number: 2, label: 'Property', description: 'Size & layout details' },
  { number: 3, label: 'Location', description: 'Melbourne suburb check' },
  { number: 4, label: 'Schedule', description: 'Date & frequency' },
  { number: 5, label: 'Contact', description: 'Your details' },
  { number: 6, label: 'Review', description: 'Confirm & submit' },
];

export const BOOKING_WIZARD_STEPS: WizardStepMeta[] = [
  { number: 1, label: 'Services', description: 'Choose cleaning scope' },
  { number: 2, label: 'Property', description: 'Rooms & extras' },
  { number: 3, label: 'Location', description: 'Suburb & access' },
  { number: 4, label: 'Date & Time', description: 'Preferred window' },
  { number: 5, label: 'Your Details', description: 'Contact information' },
  { number: 6, label: 'Confirm', description: 'Review & request booking' },
];

export function getWizardStepsForMode(mode: 'quote' | 'booking'): WizardStepMeta[] {
  return mode === 'booking' ? BOOKING_WIZARD_STEPS : QUOTE_WIZARD_STEPS;
}

export type StepStatus = 'completed' | 'current' | 'upcoming';

export interface StepProgressSummary {
  currentStep: number;
  maxReachedStep: number;
  totalSteps: number;
  isCompleted: boolean;
  trackScaleX: number;
  percentComplete: number;
  stepsRemaining: number;
  stepStates: Array<
    WizardStepMeta & {
      status: StepStatus;
      isVisited: boolean;
      canNavigate: boolean;
    }
  >;
}

export function computeWizardProgress(
  currentStep: number,
  isCompleted = false,
  steps: WizardStepMeta[] = QUOTE_WIZARD_STEPS,
  maxReachedStep?: number
): StepProgressSummary {
  const totalSteps = steps.length;
  const clampedStep = Math.max(1, Math.min(totalSteps, Math.trunc(currentStep) || 1));
  const clampedMaxReached = Math.max(
    clampedStep,
    Math.min(totalSteps, Math.trunc(maxReachedStep ?? clampedStep) || clampedStep)
  );

  const trackScaleX = isCompleted
    ? 1
    : totalSteps <= 1
      ? 1
      : (clampedStep - 1) / (totalSteps - 1);

  const percentComplete = isCompleted
    ? 100
    : Math.round(((clampedStep - 1) / totalSteps) * 100);

  const stepsRemaining = isCompleted ? 0 : Math.max(0, totalSteps - clampedStep);

  const stepStates = steps.map((meta) => {
    let status: StepStatus = 'upcoming';
    if (isCompleted || meta.number < clampedStep) {
      status = 'completed';
    } else if (meta.number === clampedStep) {
      status = 'current';
    }

    const isVisited = !isCompleted && meta.number <= clampedMaxReached && meta.number !== clampedStep;
    const canNavigate = !isCompleted && meta.number !== clampedStep && meta.number <= clampedMaxReached;

    return {
      ...meta,
      status,
      isVisited,
      canNavigate,
    };
  });

  return {
    currentStep: clampedStep,
    maxReachedStep: clampedMaxReached,
    totalSteps,
    isCompleted,
    trackScaleX,
    percentComplete,
    stepsRemaining,
    stepStates,
  };
}
