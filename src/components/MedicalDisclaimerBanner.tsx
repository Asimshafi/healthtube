import Link from "next/link";
import { Flag, PhoneCall, ShieldAlert } from "lucide-react";

export function MedicalDisclaimerBanner() {
  return (
    <div
      role="region"
      aria-label="Patient Safety & Medical Disclaimer"
      className="no-print bg-navy-950 text-slate-100 border-b border-navy-800 text-xs"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-medical-500 shrink-0" />
          <p className="leading-snug">
            <strong className="font-bold text-white">
              Educational Health Library:
            </strong>{" "}
            Not a substitute for a qualified doctor or clinical examination.{" "}
            <span className="hidden md:inline text-slate-300">
              Never start or stop prescribed medicines without medical advice.
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-red-950/90 border border-red-800 px-2.5 py-0.5 text-[11px] font-semibold text-red-200">
            <PhoneCall className="h-3 w-3 text-red-400" />
            Emergency: Rescue 1122 / 115
          </span>
          <Link
            href="/report-misinformation"
            className="inline-flex items-center gap-1 rounded-full bg-navy-800 border border-navy-700 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300 hover:bg-navy-700 transition-colors"
          >
            <Flag className="h-3 w-3" />
            Report Misinformation
          </Link>
        </div>
      </div>
    </div>
  );
}
