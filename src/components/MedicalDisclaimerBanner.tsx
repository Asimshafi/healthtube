import { AlertTriangle, ShieldAlert } from "lucide-react";

export function MedicalDisclaimerBanner() {
  return (
    <div
      role="region"
      aria-label="Educational Medical Disclaimer"
      className="bg-navy-950 text-slate-200 border-b border-navy-800 text-xs"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-3.5 w-3.5 text-medical-500 shrink-0" />
          <p className="leading-snug">
            <strong className="font-semibold text-white">
              Educational Information Only:
            </strong>{" "}
            HealthTube does not provide medical diagnosis, clinical advice, or
            treatment prescriptions. Always consult a qualified healthcare
            professional.
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded bg-navy-800 px-2 py-0.5 text-[11px] font-medium text-amber-300 border border-navy-700">
          <AlertTriangle className="h-3 w-3" />
          Curated Demo Dataset Clearly Labeled
        </span>
      </div>
    </div>
  );
}
