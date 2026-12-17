import { Check } from "lucide-react";

type WorkflowStepperProps = {
  currentStep: 1 | 2 | 3;
};

const STEPS = [
  ["Upload", "Choose your files"],
  ["Configure", "Set your options"],
  ["Download", "Get your result"],
] as const;

export default function WorkflowStepper({ currentStep }: WorkflowStepperProps) {
  return (
    <ol aria-label="Workflow progress" className="mb-6 grid grid-cols-3 gap-2 sm:gap-4">
      {STEPS.map(([label, description], index) => {
        const step = index + 1;
        const current = currentStep === step;
        const complete = currentStep > step;

        return (
          <li key={label} aria-current={current ? "step" : undefined} className="min-w-0">
            <div aria-hidden="true" className={`h-[3px] rounded-full ${current ? "bg-signal" : complete ? "bg-ink" : "bg-line"}`} />
            <p className={`mt-2.5 flex items-center gap-1.5 truncate text-sm font-semibold ${current || complete ? "text-ink" : "text-muted"}`}>
              {complete ? <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : <span className="tabular" aria-hidden="true">{step}</span>}
              {label}
              {complete && <span className="sr-only"> (completed)</span>}
              {current && <span className="sr-only"> (current step)</span>}
            </p>
            <p className="hidden truncate text-[13px] text-muted sm:block">{description}</p>
          </li>
        );
      })}
    </ol>
  );
}
