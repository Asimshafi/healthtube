export type SupportedLanguageCode = "en" | "ur" | "ps" | "ar";

export type ClinicalEditorialStatus =
  | "draft"
  | "awaiting_clinical_review"
  | "under_review"
  | "approved"
  | "published"
  | "flagged"
  | "rejected"
  | "expired";

export type GovernanceRole =
  | "super_admin"
  | "medical_editor"
  | "clinical_reviewer"
  | "content_researcher"
  | "video_editor"
  | "institution_admin";

export type EvidenceClassification =
  | "systematic_review"
  | "clinical_practice_guideline"
  | "official_guideline_synthesis"
  | "peer_reviewed_consensus"
  | "limited_or_emerging_evidence"
  | "traditional_unproven_claim";

export interface LanguageOption {
  code: SupportedLanguageCode;
  name: string;
  native_name: string;
  direction: "ltr" | "rtl";
}

export interface TrustedMedicalSource {
  id: string;
  slug: string;
  organization_name: string;
  abbreviation: string | null;
  official_website: string;
  source_type: string;
  geographic_relevance: string;
  country_or_region: string;
  date_accessed: string;
  license_status: string;
  reliability_tier: string;
  reliability_assessment: string;
  review_history: string;
}

export interface DiseaseSymptomItem {
  symptom: string;
  simple_note: string;
  detailed_note?: string;
}

export interface DiseaseWarningSignItem {
  sign: string;
  action_note: string;
  is_emergency: boolean;
}

export interface DiseaseInvestigationItem {
  test: string;
  purpose: string;
}

export interface DiseaseFaqItem {
  question: string;
  answer: string;
}

export interface ContentReferenceItem {
  id: string;
  entity_type: string;
  entity_id: string;
  section_key: string;
  citation_title: string;
  source_organization: string;
  reference_url: string;
  geographic_scope: "international" | "pakistan";
  publication_date_label: string | null;
  accessed_date: string;
}

export interface DiseaseCategoryItem {
  id: string;
  slug: string;
  name: string;
  simple_description: string;
  icon_name: string;
  display_order: number;
}

export interface StructuredDisease {
  id: string;
  slug: string;
  name: string;
  medical_term: string;
  simple_title: string;
  category_id: string | null;
  category_name?: string;
  primary_specialty: string;
  summary_one_liner: string;
  what_is_simple: string;
  what_is_detailed: string;
  body_mechanism_simple: string;
  body_mechanism_detailed: string;
  common_symptoms: DiseaseSymptomItem[];
  warning_signs: DiseaseWarningSignItem[];
  causes_and_risk_factors: string[];
  diagnosis_simple: string;
  diagnosis_detailed: string;
  common_investigations: DiseaseInvestigationItem[];
  treatments_simple: string;
  treatments_detailed: string;
  traditional_remedies_safety_note: string;
  prevention_steps: string[];
  when_to_see_doctor: string[];
  faqs: DiseaseFaqItem[];
  related_condition_slugs: string[];
  international_guidance_note: string;
  pakistan_healthcare_guidance: string;
  visual_diagram_key: string;
  urdu_audio_script: string | null;
  pashto_audio_script: string | null;
  author_or_source_attribution: string;
  primary_source_organization: string;
  evidence_classification: EvidenceClassification;
  editorial_status: ClinicalEditorialStatus;
  is_source_verified: boolean;
  is_author_credentials_verified: boolean;
  is_clinically_reviewed: boolean;
  is_evidence_supported: boolean;
  is_official_institutional_guidance: boolean;
  clinical_reviewer_label: string | null;
  clinical_reviewer_credentials: string | null;
  last_medical_review_at: string | null;
  review_expires_at: string | null;
  published_at: string | null;
  updated_at: string;
}

export interface InvestigationGuide {
  id: string;
  slug: string;
  name: string;
  short_name: string | null;
  test_category: string;
  what_it_measures_simple: string;
  what_it_measures_detailed: string;
  how_to_prepare: string;
  why_doctors_order_it: string;
  important_limitations: string;
  primary_source_organization: string;
  editorial_status: ClinicalEditorialStatus;
  is_source_verified: boolean;
  is_clinically_reviewed: boolean;
}

export interface TreatmentEducationGuide {
  id: string;
  slug: string;
  name: string;
  treatment_type: string;
  purpose_simple: string;
  how_it_works_simple: string;
  safety_and_adherence_rules: string;
  is_established_medical_care: boolean;
  primary_source_organization: string;
  editorial_status: ClinicalEditorialStatus;
  is_source_verified: boolean;
  is_clinically_reviewed: boolean;
}

export interface PatientEducationArticle {
  id: string;
  slug: string;
  title: string;
  topic_category: string;
  reading_time_minutes: number;
  summary_simple: string;
  content_simple_markdown: string;
  content_detailed_markdown: string;
  key_safety_points: string[];
  primary_specialty: string;
  author_attribution: string;
  primary_source_organization: string;
  geographic_scope: "international" | "pakistan" | "both";
  evidence_classification: string;
  editorial_status: ClinicalEditorialStatus;
  is_source_verified: boolean;
  is_clinically_reviewed: boolean;
  is_evidence_supported: boolean;
  is_official_institutional_guidance: boolean;
  last_medical_review_at: string | null;
  published_at: string | null;
}

export interface MisinformationReportItem {
  id: string;
  reporter_role_context: string;
  target_type: string;
  target_slug_or_url: string;
  target_title: string;
  reason_category: string;
  details: string;
  severity: "low" | "medium" | "high" | "critical_urgent";
  review_status: string;
  final_decision: string | null;
  action_taken: string | null;
  created_at: string;
}

export interface AuditLogItem {
  id: string;
  actor_user_id: string | null;
  entity_type: string;
  entity_id: string;
  action: string;
  editorial_reason: string | null;
  previous_status: string | null;
  new_status: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}
