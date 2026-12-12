import type {
  AuditLogItem,
  ContentReferenceItem,
  DiseaseCategoryItem,
  GovernanceRole,
  InvestigationGuide,
  LanguageOption,
  MisinformationReportItem,
  PatientEducationArticle,
  StructuredDisease,
  SupportedLanguageCode,
  TreatmentEducationGuide,
  TrustedMedicalSource,
} from "@/types/clinical";
import type { HealthVideo } from "@/types/health";
import { createSupabaseServerClient } from "./server";
import { isSupabaseConfigured } from "./config";
import { getPublishedVideos, getViewerSession } from "./repository";

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: "en", name: "English", native_name: "English", direction: "ltr" },
  { code: "ur", name: "Urdu", native_name: "اردو", direction: "rtl" },
  { code: "ps", name: "Pashto", native_name: "پښتو", direction: "rtl" },
  { code: "ar", name: "Arabic", native_name: "العربية", direction: "rtl" },
];

export async function getUserGovernanceRoles(
  userId: string | null
): Promise<GovernanceRole[]> {
  if (!userId || !isSupabaseConfigured()) return [];
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];

    const [{ data: roleRows }, session] = await Promise.all([
      supabase.from("ht_user_roles").select("role").eq("user_id", userId),
      getViewerSession(),
    ]);

    const roles = new Set<GovernanceRole>();
    if (session.profile?.role === "admin") {
      roles.add("super_admin");
    }
    (roleRows ?? []).forEach((r: { role: string }) => {
      roles.add(r.role as GovernanceRole);
    });
    return [...roles];
  } catch {
    return [];
  }
}

export async function getDiseaseCategories(): Promise<DiseaseCategoryItem[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data } = await supabase
      .from("ht_disease_categories")
      .select("id, slug, name, simple_description, icon_name, display_order")
      .order("display_order", { ascending: true });
    return (data ?? []) as DiseaseCategoryItem[];
  } catch {
    return [];
  }
}

export async function getPublishedDiseases(): Promise<StructuredDisease[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data } = await supabase
      .from("ht_diseases")
      .select(
        `
        *,
        ht_disease_categories ( name )
      `
      )
      .in("editorial_status", ["approved", "published"])
      .order("name", { ascending: true });

    return ((data ?? []) as Array<
      StructuredDisease & {
        ht_disease_categories?: { name: string } | Array<{ name: string }> | null;
      }
    >).map((row) => {
      const joined = Array.isArray(row.ht_disease_categories)
        ? row.ht_disease_categories[0]
        : row.ht_disease_categories;
      return {
        ...row,
        category_name: joined?.name ?? "General Health",
      };
    });
  } catch {
    return [];
  }
}

export async function getDiseaseBySlug(
  slug: string
): Promise<{
  disease: StructuredDisease | null;
  references: ContentReferenceItem[];
  translations: Record<string, string>;
  relatedVideos: HealthVideo[];
  relatedDiseases: StructuredDisease[];
} | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;

    const { data: rawDisease } = await supabase
      .from("ht_diseases")
      .select(
        `
        *,
        ht_disease_categories ( name )
      `
      )
      .eq("slug", slug)
      .maybeSingle();

    if (!rawDisease) return null;

    const joined = Array.isArray(rawDisease.ht_disease_categories)
      ? rawDisease.ht_disease_categories[0]
      : rawDisease.ht_disease_categories;

    const disease: StructuredDisease = {
      ...(rawDisease as StructuredDisease),
      category_name: joined?.name ?? "General Health",
    };

    const [{ data: refs }, { videos: allVideos }, allDiseases] =
      await Promise.all([
        supabase
          .from("ht_content_references")
          .select("*")
          .eq("entity_type", "disease")
          .eq("entity_id", disease.id)
          .order("geographic_scope", { ascending: true }),
        getPublishedVideos(),
        getPublishedDiseases(),
      ]);

    const diseaseTermLower = disease.name.toLowerCase();
    const relatedVideos = allVideos.filter(
      (v) =>
        diseaseTermLower.includes(v.category_name.toLowerCase()) ||
        v.title.toLowerCase().includes(disease.slug.split("-")[0]) ||
        (disease.slug === "maternal-pregnancy-health" &&
          v.category_slug === "womens-health") ||
        (disease.slug === "coronary-artery-disease" &&
          v.category_slug === "heart-disease")
    );

    const relatedDiseases = allDiseases.filter((d) =>
      disease.related_condition_slugs.includes(d.slug)
    );

    return {
      disease,
      references: (refs ?? []) as ContentReferenceItem[],
      translations: {},
      relatedVideos: relatedVideos.slice(0, 4),
      relatedDiseases,
    };
  } catch {
    return null;
  }
}

export async function getApprovedTranslations(
  entityType: "disease" | "article",
  entityId: string,
  languageCode: SupportedLanguageCode
): Promise<Record<string, string>> {
  if (languageCode === "en" || !isSupabaseConfigured()) return {};
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return {};

    const { data } = await supabase
      .from("ht_translations")
      .select("field_key, translated_text")
      .eq("entity_type", entityType)
      .eq("entity_id", entityId)
      .eq("language_code", languageCode)
      .eq("human_review_status", "approved");

    const map: Record<string, string> = {};
    (data ?? []).forEach((row: { field_key: string; translated_text: string }) => {
      map[row.field_key] = row.translated_text;
    });
    return map;
  } catch {
    return {};
  }
}

export async function getTrustedSources(): Promise<TrustedMedicalSource[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data } = await supabase
      .from("ht_trusted_sources")
      .select("*")
      .eq("is_active", true)
      .order("geographic_relevance", { ascending: true });
    return (data ?? []) as TrustedMedicalSource[];
  } catch {
    return [];
  }
}

export async function getInvestigations(): Promise<InvestigationGuide[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data } = await supabase
      .from("ht_investigations")
      .select("*")
      .in("editorial_status", ["approved", "published"])
      .order("name", { ascending: true });
    return (data ?? []) as InvestigationGuide[];
  } catch {
    return [];
  }
}

export async function getTreatmentsEducation(): Promise<
  TreatmentEducationGuide[]
> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data } = await supabase
      .from("ht_treatments_education")
      .select("*")
      .in("editorial_status", ["approved", "published"])
      .order("is_established_medical_care", { ascending: false });
    return (data ?? []) as TreatmentEducationGuide[];
  } catch {
    return [];
  }
}

export async function getPatientArticles(): Promise<PatientEducationArticle[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data } = await supabase
      .from("ht_medical_articles")
      .select("*")
      .in("editorial_status", ["approved", "published"])
      .order("published_at", { ascending: false });
    return (data ?? []) as PatientEducationArticle[];
  } catch {
    return [];
  }
}

export async function getPatientArticleBySlug(
  slug: string
): Promise<PatientEducationArticle | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;
    const { data } = await supabase
      .from("ht_medical_articles")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();
    return (data as PatientEducationArticle | null) ?? null;
  } catch {
    return null;
  }
}

export interface UnifiedHealthSearchResults {
  exactOrPrimaryDisease: StructuredDisease | null;
  diseases: StructuredDisease[];
  investigations: InvestigationGuide[];
  treatments: TreatmentEducationGuide[];
  articles: PatientEducationArticle[];
  videos: HealthVideo[];
}

export async function searchHealthKnowledge(
  rawQuery: string
): Promise<UnifiedHealthSearchResults> {
  const q = rawQuery.trim().toLowerCase();

  const [diseases, investigations, treatments, articles, { videos }, aliases] =
    await Promise.all([
      getPublishedDiseases(),
      getInvestigations(),
      getTreatmentsEducation(),
      getPatientArticles(),
      getPublishedVideos(),
      (async () => {
        if (!isSupabaseConfigured() || !q) return [];
        const supabase = await createSupabaseServerClient();
        if (!supabase) return [];
        const { data } = await supabase
          .from("ht_disease_aliases")
          .select("disease_id, alias_term");
        return (data ?? []) as Array<{ disease_id: string; alias_term: string }>;
      })(),
    ]);

  if (!q) {
    return {
      exactOrPrimaryDisease: null,
      diseases,
      investigations,
      treatments,
      articles,
      videos,
    };
  }

  // Match aliases (including Urdu, Pashto, Arabic, lay terms like "sugar", "high bp", "falij", "tb", "kala yarkan", and common misspellings)
  const aliasMatchedIds = new Set<string>();
  const exactAliasIds = new Set<string>();
  for (const a of aliases) {
    const term = a.alias_term.toLowerCase();
    if (term === q) {
      exactAliasIds.add(a.disease_id);
      aliasMatchedIds.add(a.disease_id);
    } else if (term.includes(q) || q.includes(term)) {
      aliasMatchedIds.add(a.disease_id);
    }
  }

  const tokens = q.split(/\s+/).filter((t) => t.length >= 2);

  const scoredDiseases = diseases
    .map((d) => {
      let score = 0;
      const hayName =
        `${d.name} ${d.medical_term} ${d.simple_title} ${d.slug}`.toLowerCase();
      const hayBody =
        `${d.summary_one_liner} ${d.what_is_simple} ${JSON.stringify(d.common_symptoms)} ${d.pakistan_healthcare_guidance}`.toLowerCase();

      if (exactAliasIds.has(d.id) || d.slug === q || d.name.toLowerCase() === q)
        score += 100;
      if (aliasMatchedIds.has(d.id)) score += 60;
      if (hayName.includes(q)) score += 50;
      if (hayBody.includes(q)) score += 25;
      for (const tok of tokens) {
        if (hayName.includes(tok)) score += 15;
        else if (hayBody.includes(tok)) score += 6;
      }
      return { disease: d, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  const matchedDiseases = scoredDiseases.map((s) => s.disease);
  const exactOrPrimaryDisease =
    scoredDiseases.length > 0 && scoredDiseases[0].score >= 45
      ? scoredDiseases[0].disease
      : null;

  const matchesTokens = (text: string) => {
    const low = text.toLowerCase();
    if (low.includes(q)) return true;
    return tokens.length > 0 && tokens.some((t) => low.includes(t));
  };

  return {
    exactOrPrimaryDisease,
    diseases: matchedDiseases,
    investigations: investigations.filter((i) =>
      matchesTokens(
        `${i.name} ${i.short_name ?? ""} ${i.test_category} ${i.what_it_measures_simple} ${i.why_doctors_order_it}`
      )
    ),
    treatments: treatments.filter((t) =>
      matchesTokens(
        `${t.name} ${t.treatment_type} ${t.purpose_simple} ${t.safety_and_adherence_rules}`
      )
    ),
    articles: articles.filter((a) =>
      matchesTokens(
        `${a.title} ${a.topic_category} ${a.summary_simple} ${a.content_simple_markdown}`
      )
    ),
    videos: videos.filter((v) =>
      matchesTokens(
        `${v.title} ${v.category_name} ${v.short_description} ${v.source_organization}`
      )
    ),
  };
}

export async function getGovernanceDashboardData(): Promise<{
  allDiseases: StructuredDisease[];
  reports: MisinformationReportItem[];
  auditLogs: AuditLogItem[];
}> {
  if (!isSupabaseConfigured()) {
    return { allDiseases: [], reports: [], auditLogs: [] };
  }
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return { allDiseases: [], reports: [], auditLogs: [] };

    const [{ data: diseases }, { data: reports }, { data: logs }] =
      await Promise.all([
        supabase
          .from("ht_diseases")
          .select("*")
          .order("updated_at", { ascending: false }),
        supabase
          .from("ht_misinformation_reports")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(30),
        supabase
          .from("ht_editorial_audit_logs")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(30),
      ]);

    return {
      allDiseases: (diseases ?? []) as StructuredDisease[],
      reports: (reports ?? []) as MisinformationReportItem[],
      auditLogs: (logs ?? []) as AuditLogItem[],
    };
  } catch {
    return { allDiseases: [], reports: [], auditLogs: [] };
  }
}
