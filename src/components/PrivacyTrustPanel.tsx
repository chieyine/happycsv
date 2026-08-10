import { Check, LockKeyhole, Zap } from "lucide-react";

export default function PrivacyTrustPanel() {
  return (
    <div className="mb-8 grid w-full max-w-2xl gap-3 text-left sm:grid-cols-3" aria-label="Privacy and speed benefits">
      <div className="rounded-2xl border border-[#cfe5d3] bg-[#f1faee] p-4">
        <p className="flex items-center gap-1.5 text-xs font-bold text-[#2f7d57]"><LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" /> Private by design</p>
        <p className="mt-1 text-xs leading-relaxed text-[#51715a]">Files are processed locally in your browser.</p>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-[#f7f9f6] p-4">
        <p className="flex items-center gap-1.5 text-xs font-bold text-[#263b37]"><Check className="h-3.5 w-3.5" aria-hidden="true" /> No account</p>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">Start immediately without signing up.</p>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-[#f7f9f6] p-4">
        <p className="flex items-center gap-1.5 text-xs font-bold text-[#263b37]"><Zap className="h-3.5 w-3.5" aria-hidden="true" /> Fast output</p>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">Your result is ready when processing finishes.</p>
      </div>
    </div>
  );
}
