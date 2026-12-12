import {
  Building2,
  CheckCircle2,
  ExternalLink,
  Globe2,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { MedicalDisclaimerBanner } from "@/components/MedicalDisclaimerBanner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import {
  getTrustedSources,
  getUserGovernanceRoles,
} from "@/lib/supabase/clinical-repository";
import { getViewerSession } from "@/lib/supabase/repository";

export default async function TrustedSourcesPage() {
  const [sources, session] = await Promise.all([
    getTrustedSources(),
    getViewerSession(),
  ]);
  const roles = await getUserGovernanceRoles(session.userId);

  const pakistanSources = sources.filter(
    (s) => s.geographic_relevance === "pakistan"
  );
  const internationalSources = sources.filter(
    (s) => s.geographic_relevance !== "pakistan"
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <MedicalDisclaimerBanner />
      <Navbar userEmail={session.email} isAdmin={roles.length > 0} />

      <main className="flex-1">
        <section className="border-b border-slate-200 bg-white py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-clinical-700">
              <Building2 className="h-4 w-4" />
              <span>Module 5 • Trusted Medical Sources &amp; Clinical Review</span>
            </div>
            <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-navy-950">
              Authoritative Source Registry &amp; Verification Standards
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-3xl">
              HealthTube references recognized global public health institutions,
              Pakistan national health authorities, and specialty clinical
              guidelines—using original plain-language summaries with direct
              attribution links.
            </p>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-10">
          {/* Clinical Review & Integrity Policy */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs">
            <div className="flex items-center gap-2 text-medical-700">
              <ShieldCheck className="h-5 w-5" />
              <span className="text-xs font-extrabold uppercase tracking-wider">
                HealthTube Clinical Integrity Standards
              </span>
            </div>
            <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-navy-950">
              How We Verify Sources, Credentials &amp; Clinical Reviews
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3 text-sm">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="font-extrabold text-navy-950">
                  1. Strict Reviewer Qualification Rules
                </p>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                  Only verified independent practitioners matched to the
                  relevant medical specialty can approve content as
                  &ldquo;Clinically Reviewed.&rdquo; MBBS students, unverified
                  creators, and out-of-specialty reviewers are blocked at the
                  database trigger level.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="font-extrabold text-navy-950">
                  2. 8-State Editorial Lifecycle
                </p>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                  Every medical record moves through{" "}
                  <em>
                    Draft &rarr; Awaiting Clinical Review &rarr; Under Review
                    &rarr; Approved &rarr; Published
                  </em>{" "}
                  (with <em>Flagged</em>, <em>Rejected</em>, and{" "}
                  <em>Expired / Re-Review</em> safety states) logged in an
                  immutable audit trail.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="font-extrabold text-navy-950">
                  3. Copyright &amp; Attribution Discipline
                </p>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                  HealthTube never copies proprietary textbooks or hospital
                  articles wholesale. We author original plain-language
                  explanations and link directly to primary WHO, NHS, NIH, CDC,
                  and Pakistan health ministry sources.
                </p>
              </div>
            </div>
          </section>

          {/* Pakistan National Health Authorities */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-medical-600" />
              <h2 className="text-xl font-extrabold text-navy-950">
                Pakistan-Specific Healthcare Authorities ({pakistanSources.length})
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {pakistanSources.map((src) => (
                <div
                  key={src.id}
                  className="rounded-2xl border border-medical-200 bg-white p-6 shadow-2xs space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-medical-50 border border-medical-100 px-3 py-0.5 text-xs font-bold text-medical-700">
                      Pakistan National Guidance
                    </span>
                    <span className="text-xs text-slate-500">
                      Accessed: {src.date_accessed}
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-navy-950">
                    {src.organization_name}{" "}
                    {src.abbreviation ? `(${src.abbreviation})` : ""}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    <strong>Reliability Assessment:</strong>{" "}
                    {src.reliability_assessment}
                  </p>
                  <p className="text-xs text-slate-500">
                    <strong>Licensing / Attribution:</strong>{" "}
                    {src.license_status}
                  </p>
                  <div className="pt-2 flex items-center justify-between text-xs border-t border-slate-100">
                    <span className="font-semibold text-slate-500">
                      {src.reliability_tier.replace(/_/g, " ")}
                    </span>
                    <a
                      href={src.official_website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-clinical-700 hover:underline"
                    >
                      <span>Visit Official Site</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* International Medical & Public Health Authorities */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Globe2 className="h-5 w-5 text-clinical-700" />
              <h2 className="text-xl font-extrabold text-navy-950">
                International Medical &amp; Public Health Authorities (
                {internationalSources.length})
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {internationalSources.map((src) => (
                <div
                  key={src.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-3"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-clinical-50 border border-clinical-100 px-2.5 py-0.5 text-[11px] font-bold text-clinical-700">
                        {src.country_or_region}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        Accessed {src.date_accessed}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-navy-950">
                      {src.organization_name}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {src.reliability_assessment}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {src.license_status}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500 truncate">
                      {src.source_type.replace(/_/g, " ")}
                    </span>
                    <a
                      href={src.official_website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-clinical-700 hover:underline shrink-0"
                    >
                      <span>Official Portal</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Traditional Medicine Policy Callout */}
          <section className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-xs sm:text-sm text-amber-950">
            <div className="flex items-start gap-3">
              <ShieldAlert className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold">
                  Separate Evaluation Policy for Traditional &amp; Alternative
                  Medicine Claims
                </p>
                <p className="mt-1 leading-relaxed">
                  Unverified traditional healer (Hakeem), herbal, or influencer
                  claims are evaluated strictly separately from established
                  clinical guidelines and are never labeled as proven medical
                  care without rigorous peer-reviewed clinical trial evidence.
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
