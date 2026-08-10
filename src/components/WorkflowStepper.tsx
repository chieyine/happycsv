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
    <ol aria-label="Workflow progress" className="mx-auto mb-8 flex max-w-2xl items-center justify-between gap-2">
      {STEPS.map(([label, description], index) => {
        const step = index + 1;
        const active = currentStep >= step;
        const complete = currentStep > step;

        return (
          <li key={label} className="flex min-w-0 flex-1 items-center gap-2">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${active ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-500"}`}
              aria-current={currentStep === step ? "step" : undefined}
            >
              {complete ? <Check className="h-4 w-4" aria-hidden="true" /> : step}
            </div>
            <div className="hidden min-w-0 sm:block">
              <p className={`truncate text-sm font-bold ${active ? "text-slate-800" : "text-slate-400"}`}>{label}</p>
              <p className="truncate text-xs text-slate-400">{description}</p>
            </div>
            {step < STEPS.length && <div className={`h-px flex-1 ${complete ? "bg-emerald-400" : "bg-slate-200"}`} aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}
