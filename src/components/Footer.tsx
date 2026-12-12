import Link from "next/link";
import { Flag, HeartPulse, Lock, ShieldAlert } from "lucide-react";

export function Footer() {
  return (
    <footer className="no-print mt-auto border-t border-slate-200 bg-slate-50 text-slate-700">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Brand & Patient Safety Principle */}
          <div className="md:col-span-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-clinical-700 text-white">
                <HeartPulse className="h-5 w-5" />
              </div>
              <div>
                <span className="text-lg font-extrabold tracking-tight text-navy-950">
                  Health<span className="text-clinical-700">Tube</span>
                </span>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Digital Health Library • Mate Technologies
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-600 leading-relaxed">
              Built to protect patients and families from misleading online
              medical claims through plain-language, source-verified health
              education in English, Urdu, Pashto, and Arabic.
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-medical-700">
              <Lock className="h-3.5 w-3.5 shrink-0" />
              <span>
                Privacy by Design: Zero sale of health-search data • Zero ad
                trackers
              </span>
            </div>
          </div>

          {/* 5 Core Platform Modules */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-navy-950">
              Health Modules
            </h3>
            <ul className="mt-3 space-y-2 text-sm font-medium">
              <li>
                <Link
                  href="/search"
                  className="text-slate-600 hover:text-clinical-700"
                >
                  1. Health Search
                </Link>
              </li>
              <li>
                <Link
                  href="/diseases"
                  className="text-slate-600 hover:text-clinical-700"
                >
                  2. Disease Library
                </Link>
              </li>
              <li>
                <Link
                  href="/videos"
                  className="text-slate-600 hover:text-clinical-700"
                >
                  3. HealthTube Videos
                </Link>
              </li>
              <li>
                <Link
                  href="/education"
                  className="text-slate-600 hover:text-clinical-700"
                >
                  4. Patient Education
                </Link>
              </li>
              <li>
                <Link
                  href="/sources"
                  className="text-slate-600 hover:text-clinical-700"
                >
                  5. Trusted Sources
                </Link>
              </li>
            </ul>
          </div>

          {/* Patient Tools & Safety Governance */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-navy-950">
              Tools &amp; Governance
            </h3>
            <ul className="mt-3 space-y-2 text-sm font-medium">
              <li>
                <Link
                  href="/assistant"
                  className="text-slate-600 hover:text-clinical-700"
                >
                  AI Health Assistant
                </Link>
              </li>
              <li>
                <Link
                  href="/saved"
                  className="text-slate-600 hover:text-clinical-700"
                >
                  Bookmarks &amp; Privacy
                </Link>
              </li>
              <li>
                <Link
                  href="/report-misinformation"
                  className="inline-flex items-center gap-1 text-amber-800 hover:text-amber-950 font-semibold"
                >
                  <Flag className="h-3.5 w-3.5" />
                  Report Misinformation
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="text-slate-600 hover:text-clinical-700"
                >
                  Clinical Review Studio
                </Link>
              </li>
            </ul>
          </div>

          {/* Clinical Safety Disclaimer */}
          <div className="md:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-600 leading-relaxed shadow-2xs">
              <div className="flex items-center gap-2 font-extrabold text-navy-950 mb-1.5">
                <ShieldAlert className="h-4 w-4 text-clinical-700 shrink-0" />
                <span>Clinical Safety &amp; Scope Notice</span>
              </div>
              <p>
                HealthTube provides educational health information only and is{" "}
                <strong>not</strong> a replacement for a qualified physician,
                physical examination, or emergency care. We never invent doctor
                credentials or treat unreviewed videos as medically verified. In
                an emergency (chest pain, stroke signs, severe breathing
                trouble, pregnancy bleeding), call{" "}
                <strong>Rescue 1122 / 115</strong> or visit your nearest
                emergency department immediately.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            &copy; {new Date().getFullYear()} Mate Technologies • Patient Safety
            Before Views or Engagement.
          </p>
          <p>
            Supports English, اردو (Urdu), پښتو (Pashto) &amp; العربية (Arabic)
          </p>
        </div>
      </div>
    </footer>
  );
}
