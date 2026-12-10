import Link from "next/link";
import {
  Bookmark,
  Compass,
  HeartPulse,
  LayoutGrid,
  Search,
  ShieldCheck,
  UserCircle2,
} from "lucide-react";

interface NavbarProps {
  defaultQuery?: string;
  userEmail?: string | null;
  isAdmin?: boolean;
}

export function Navbar({
  defaultQuery = "",
  userEmail = null,
  isAdmin = false,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-3">
          {/* Brand */}
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 group focus:outline-none"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900 text-white shadow-xs group-hover:bg-medical-600 transition-colors">
              <HeartPulse className="h-5 w-5 text-medical-500 group-hover:text-white transition-colors" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold tracking-tight text-navy-900 leading-none">
                Health<span className="text-medical-600">Tube</span>
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mt-0.5">
                by Mate Technologies
              </span>
            </div>
          </Link>

          {/* Desktop Search Bar */}
          <form
            action="/explore"
            method="GET"
            className="hidden md:flex flex-1 max-w-xl mx-4"
          >
            <div className="relative flex w-full items-center">
              <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
              <input
                type="search"
                name="q"
                defaultValue={defaultQuery}
                placeholder="Search diseases, symptoms, prevention, treatments..."
                aria-label="Search educational healthcare videos"
                className="w-full rounded-full border border-slate-300 bg-slate-50 pl-10 pr-24 py-2 text-sm text-navy-900 placeholder:text-slate-400 focus:border-medical-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-medical-500/20"
              />
              <button
                type="submit"
                className="absolute right-1.5 rounded-full bg-navy-900 px-3.5 py-1 text-xs font-semibold text-white hover:bg-medical-600 transition-colors cursor-pointer"
              >
                Search
              </button>
            </div>
          </form>

          {/* Navigation Links */}
          <nav className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/explore"
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-navy-900 transition-colors"
            >
              <Compass className="h-4 w-4 text-medical-600" />
              <span>Explore</span>
            </Link>
            <Link
              href="/#categories"
              className="hidden lg:inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-navy-900 transition-colors"
            >
              <LayoutGrid className="h-4 w-4 text-slate-500" />
              <span>Categories</span>
            </Link>
            <Link
              href="/saved"
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-navy-900 transition-colors"
            >
              <Bookmark className="h-4 w-4 text-slate-500" />
              <span className="hidden sm:inline">Saved</span>
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-navy-900 transition-colors"
            >
              <ShieldCheck className="h-4 w-4 text-medical-600" />
              <span className="hidden sm:inline">
                {isAdmin ? "Admin Studio" : "Curation"}
              </span>
            </Link>
            <Link
              href="/auth"
              className="inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white hover:bg-medical-600 transition-colors"
            >
              <UserCircle2 className="h-4 w-4" />
              <span className="max-w-[110px] truncate">
                {userEmail ? userEmail.split("@")[0] : "Sign In"}
              </span>
            </Link>
          </nav>
        </div>

        {/* Mobile Search Bar */}
        <form action="/explore" method="GET" className="pb-3 md:hidden">
          <div className="relative flex w-full items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
            <input
              type="search"
              name="q"
              defaultValue={defaultQuery}
              placeholder="Search diseases, symptoms, treatments..."
              aria-label="Search educational healthcare videos"
              className="w-full rounded-full border border-slate-300 bg-slate-50 pl-10 pr-20 py-2 text-sm text-navy-900 placeholder:text-slate-400 focus:border-medical-600 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="absolute right-1.5 rounded-full bg-navy-900 px-3 py-1 text-xs font-semibold text-white"
            >
              Search
            </button>
          </div>
        </form>
      </div>
    </header>
  );
}
