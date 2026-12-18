import { Check } from "lucide-react";

type WorkflowStepperProps = {
  currentStep: 1 | 2 | 3;
};

const STEPS = ["Upload", "Configure", "Download"] as const;

export default function WorkflowStepper({ currentStep }: WorkflowStepperProps) {
  return (
    <ol aria-label="Workflow progress" className="flex items-center gap-2 text-sm">
      {STEPS.map((label, index) => {
        const step = index + 1;
        const current = currentStep === step;
        const complete = currentStep > step;

        return (
          <li key={label} aria-current={current ? "step" : undefined} className="flex items-center gap-2">
            {index > 0 && <span aria-hidden="true" className={`h-px w-4 sm:w-6 ${complete || current ? "bg-ink" : "bg-line"}`} />}
            <span className={`flex items-center gap-1.5 font-semibold ${current ? "text-ink" : complete ? "text-ink" : "text-muted"}`}>
              <span
                aria-hidden="true"
                className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] tabular ${current ? "bg-signal text-[#170b06]" : complete ? "bg-ink text-paper" : "border border-line"}`}
              >
                {complete ? <Check className="h-3 w-3" strokeWidth={3} /> : step}
              </span>
              {label}
              {complete && <span className="sr-only"> (completed)</span>}
              {current && <span className="sr-only"> (current step)</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
