import { AlertOctagon, PhoneCall } from "lucide-react";
import type { EmergencyAssessment } from "@/lib/safety/emergency-red-flags";

interface EmergencyAlertCardProps {
  assessment: EmergencyAssessment;
}

export function EmergencyAlertCard({ assessment }: EmergencyAlertCardProps) {
  if (!assessment.isEmergency) return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="rounded-2xl border-2 border-red-600 bg-red-50 p-5 sm:p-6 text-red-950 shadow-sm"
    >
      <div className="flex items-start gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white">
          <AlertOctagon className="h-6 w-6" />
        </div>
        <div className="flex-1">
          <span className="inline-block rounded-full bg-red-600 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-white">
            Urgent Medical Warning • Do Not Wait Online
          </span>
          <h2 className="mt-2 text-lg sm:text-xl font-extrabold text-red-950">
            {assessment.headline}
          </h2>
          {assessment.matchedCategory && (
            <p className="text-xs font-semibold text-red-800 mt-0.5">
              Triage Alert: {assessment.matchedCategory}
            </p>
          )}

          <ul className="mt-3 space-y-2 text-sm font-medium text-red-900">
            {assessment.immediateActions.map((act, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="font-extrabold">•</span>
                <span>{act}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-white border border-red-200 px-4 py-3 text-xs sm:text-sm font-bold text-red-950">
            <PhoneCall className="h-4 w-4 text-red-600 shrink-0" />
            <span>{assessment.localEmergencyNumbers}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
