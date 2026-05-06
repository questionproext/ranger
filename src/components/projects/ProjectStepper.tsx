interface Step {
  label: string;
}

interface ProjectStepperProps {
  steps: Step[];
  currentStep: number; // 1-indexed
}

export function ProjectStepper({ steps, currentStep }: ProjectStepperProps) {
  return (
    <nav aria-label="Project creation steps">
      <ol className="flex items-center">
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber < currentStep;
          const isActive = stepNumber === currentStep;

          return (
            <li key={step.label} className="flex items-center">
              {/* Step circle + label */}
              <div className="flex items-center gap-2">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 transition-colors ${
                    isCompleted
                      ? 'bg-[var(--wu-primary,#0052CC)] text-white'
                      : isActive
                      ? 'bg-[var(--wu-primary,#0052CC)] text-white ring-4 ring-blue-100'
                      : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  {isCompleted ? (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path
                        d="M2 6l3 3 5-5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    stepNumber
                  )}
                </div>
                <span
                  className={`text-sm font-medium whitespace-nowrap ${
                    isActive ? 'text-gray-900' : isCompleted ? 'text-gray-600' : 'text-gray-400'
                  }`}
                >
                  {step.label}
                </span>
              </div>

              {/* Connector line */}
              {index < steps.length - 1 && (
                <div
                  className={`mx-3 h-px w-10 shrink-0 ${
                    isCompleted ? 'bg-[var(--wu-primary,#0052CC)]' : 'bg-gray-200'
                  }`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
