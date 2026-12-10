import Link from "next/link";
import { Compass, HeartPulse } from "lucide-react";
import { MedicalDisclaimerBanner } from "@/components/MedicalDisclaimerBanner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <MedicalDisclaimerBanner />
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-medical-50 text-medical-700">
            <HeartPulse className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-extrabold text-navy-900">
            Educational Video or Page Not Found
          </h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            The resource you requested may be unpublished, under editorial
            review, or moved within the HealthTube catalog.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/explore"
              className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-medical-600 transition-colors"
            >
              <Compass className="h-4 w-4" />
              Browse Catalog
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
