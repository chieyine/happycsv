import { Check, LockKeyhole, Zap } from "lucide-react";

export default function PrivacyTrustPanel() {
  return (
    <div className="mb-8 grid w-full max-w-xl gap-3 text-left sm:grid-cols-3" aria-label="Privacy and speed benefits">
      <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-3">
        <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-800"><LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" /> Private by design</p>
        <p className="mt-1 text-xs leading-relaxed text-emerald-700">Files are processed locally in your browser.</p>
      </div>
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
        <p className="flex items-center gap-1.5 text-xs font-bold text-slate-700"><Check className="h-3.5 w-3.5" aria-hidden="true" /> No account</p>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">Start immediately without signing up.</p>
      </div>
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
        <p className="flex items-center gap-1.5 text-xs font-bold text-slate-700"><Zap className="h-3.5 w-3.5" aria-hidden="true" /> Fast output</p>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">Your result is ready when processing finishes.</p>
      </div>
    </div>
  );
}
