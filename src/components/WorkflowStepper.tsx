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
    <ol aria-label="Workflow progress" className="mx-auto mb-7 flex max-w-3xl items-center gap-2 rounded-2xl border border-line bg-white/70 p-2">
      {STEPS.map(([label, description], index) => {
        const step = index + 1;
        const active = currentStep >= step;
        const complete = currentStep > step;

        return (
          <li key={label} className="flex min-w-0 flex-1 items-center gap-2">
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${active ? "bg-[#10211f] text-[#b6ed76]" : "bg-slate-100 text-slate-500"}`}
              aria-current={currentStep === step ? "step" : undefined}
            >
              {complete ? <Check className="h-4 w-4" aria-hidden="true" /> : <span aria-hidden="true">{step}</span>}
            </div>
            <div className="sr-only min-w-0 sm:not-sr-only">
              <p className={`truncate text-xs font-bold uppercase tracking-[0.12em] ${active ? "text-ink" : "text-slate-500"}`}>{label}{complete && <span className="sr-only"> (completed)</span>}{currentStep === step && <span className="sr-only"> (current step)</span>}</p>
              <p className="truncate text-[11px] text-slate-500">{description}</p>
            </div>
            {step < STEPS.length && <div className={`h-px flex-1 ${complete ? "bg-[#9acfb0]" : "bg-slate-200"}`} aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}
