import Link from "next/link";
import {
  Bookmark,
  BookOpen,
  Bot,
  Building2,
  HeartPulse,
  PlaySquare,
  Search,
  ShieldCheck,
  Stethoscope,
  UserCircle2,
} from "lucide-react";

interface NavbarProps {
  defaultQuery?: string;
  userEmail?: string | null;
  isAdmin?: boolean;
}

export function Navbar({
  userEmail = null,
  isAdmin = false,
}: NavbarProps) {
  return (
    <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-3">
          {/* Brand */}
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 group focus:outline-none"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-clinical-700 text-white shadow-xs group-hover:bg-medical-600 transition-colors">
              <HeartPulse className="h-5 w-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-extrabold tracking-tight text-navy-950 leading-none">
                Health<span className="text-clinical-700">Tube</span>
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mt-0.5">
                Patient Health Library
              </span>
            </div>
          </Link>

          {/* 5 Core Platform Modules + AI Assistant */}
          <nav
            aria-label="Primary health modules"
            className="hidden lg:flex items-center gap-1"
          >
            <Link
              href="/search"
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-clinical-50 hover:text-clinical-700 transition-colors"
            >
              <Search className="h-4 w-4 text-clinical-600" />
              <span>Health Search</span>
            </Link>
            <Link
              href="/diseases"
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-clinical-50 hover:text-clinical-700 transition-colors"
            >
              <Stethoscope className="h-4 w-4 text-medical-600" />
              <span>Disease Library</span>
            </Link>
            <Link
              href="/videos"
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-clinical-50 hover:text-clinical-700 transition-colors"
            >
              <PlaySquare className="h-4 w-4 text-clinical-600" />
              <span>Videos</span>
            </Link>
            <Link
              href="/education"
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-clinical-50 hover:text-clinical-700 transition-colors"
            >
              <BookOpen className="h-4 w-4 text-medical-600" />
              <span>Patient Education</span>
            </Link>
            <Link
              href="/sources"
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-clinical-50 hover:text-clinical-700 transition-colors"
            >
              <Building2 className="h-4 w-4 text-clinical-600" />
              <span>Trusted Sources</span>
            </Link>
            <Link
              href="/assistant"
              className="inline-flex items-center gap-1.5 rounded-xl bg-medical-50 border border-medical-100 px-3 py-1.5 text-sm font-bold text-medical-700 hover:bg-medical-100 transition-colors ml-1"
            >
              <Bot className="h-4 w-4 text-medical-600" />
              <span>Ask Health AI</span>
            </Link>
          </nav>

          {/* Right User & Governance Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link
              href="/saved"
              title="Saved Pages, Collections & Reading History"
              className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <Bookmark className="h-4 w-4 text-clinical-600" />
              <span className="hidden sm:inline">Saved</span>
            </Link>
            <Link
              href="/admin"
              title="Clinical Review & Governance Dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <ShieldCheck className="h-4 w-4 text-medical-600" />
              <span className="hidden xl:inline">
                {isAdmin ? "Clinical Admin" : "Review"}
              </span>
            </Link>
            <Link
              href="/auth"
              className="inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-3.5 py-1.5 text-xs sm:text-sm font-bold text-white hover:bg-clinical-700 transition-colors"
            >
              <UserCircle2 className="h-4 w-4" />
              <span className="max-w-[100px] truncate">
                {userEmail ? userEmail.split("@")[0] : "Sign In"}
              </span>
            </Link>
          </div>
        </div>

        {/* Mobile Accessible Module Strip */}
        <nav
          aria-label="Mobile module links"
          className="flex lg:hidden items-center gap-1.5 overflow-x-auto no-scrollbar pb-2.5 text-xs font-semibold"
        >
          <Link
            href="/search"
            className="shrink-0 rounded-full bg-slate-100 px-3 py-1.5 text-navy-900 hover:bg-clinical-50 hover:text-clinical-700"
          >
            Search
          </Link>
          <Link
            href="/diseases"
            className="shrink-0 rounded-full bg-slate-100 px-3 py-1.5 text-navy-900 hover:bg-clinical-50 hover:text-clinical-700"
          >
            Diseases
          </Link>
          <Link
            href="/videos"
            className="shrink-0 rounded-full bg-slate-100 px-3 py-1.5 text-navy-900 hover:bg-clinical-50 hover:text-clinical-700"
          >
            Videos
          </Link>
          <Link
            href="/education"
            className="shrink-0 rounded-full bg-slate-100 px-3 py-1.5 text-navy-900 hover:bg-clinical-50 hover:text-clinical-700"
          >
            Tests &amp; Medicines
          </Link>
          <Link
            href="/sources"
            className="shrink-0 rounded-full bg-slate-100 px-3 py-1.5 text-navy-900 hover:bg-clinical-50 hover:text-clinical-700"
          >
            Trusted Sources
          </Link>
          <Link
            href="/assistant"
            className="shrink-0 rounded-full bg-medical-50 border border-medical-100 px-3 py-1.5 text-medical-700 font-bold"
          >
            Ask Health AI
          </Link>
        </nav>
      </div>
    </header>
  );
}
