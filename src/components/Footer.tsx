import Link from "next/link";
import { HeartPulse, ShieldAlert } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-navy-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-medical-600 text-white">
                <HeartPulse className="h-5 w-5" />
              </div>
              <div>
                <span className="text-lg font-bold tracking-tight text-white">
                  Health<span className="text-medical-500">Tube</span>
                </span>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  by Mate Technologies
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-400 leading-relaxed max-w-md">
              Curated healthcare education video discovery platform helping
              patients, medical students, and families find structured,
              transparent health literacy resources.
            </p>
            <p className="mt-3 text-xs text-slate-500">
              Built for Supabase Builder Day Peshawar • Powered by Next.js &amp;
              Supabase
            </p>
          </div>

          {/* Quick Discovery Links */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  href="/explore"
                  className="text-slate-400 hover:text-medical-500 transition-colors"
                >
                  Explore All Videos
                </Link>
              </li>
              <li>
                <Link
                  href="/#categories"
                  className="text-slate-400 hover:text-medical-500 transition-colors"
                >
                  Disease &amp; Health Categories
                </Link>
              </li>
              <li>
                <Link
                  href="/saved"
                  className="text-slate-400 hover:text-medical-500 transition-colors"
                >
                  Saved Study Library
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="text-slate-400 hover:text-medical-500 transition-colors"
                >
                  Editorial Curation Studio
                </Link>
              </li>
            </ul>
          </div>

          {/* Trust & Safety Standards */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Trust &amp; Medical Disclaimer
            </h3>
            <div className="mt-3 rounded-xl bg-navy-900/90 border border-navy-800 p-4 text-xs text-slate-300 leading-relaxed">
              <div className="flex items-center gap-2 font-semibold text-white mb-1.5">
                <ShieldAlert className="h-4 w-4 text-medical-500 shrink-0" />
                <span>No Clinical Diagnosis or Prescriptions</span>
              </div>
              <p className="text-slate-400">
                Videos indexed on HealthTube are provided strictly for general
                educational purposes. Creator credential verification and
                editorial review status are displayed separately and never
                constitute medical endorsement or individualized advice. If you
                are experiencing a medical emergency, contact local emergency
                services immediately.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-navy-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            &copy; {new Date().getFullYear()} Mate Technologies. All rights
            reserved.
          </p>
          <p>
            Original HealthTube editorial interface • Demonstration data
            transparently labeled
          </p>
        </div>
      </div>
    </footer>
  );
}
