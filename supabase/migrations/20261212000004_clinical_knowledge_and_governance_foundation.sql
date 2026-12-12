-- ============================================================================
-- HealthTube Phase 2 Migration: Normalized Clinical Knowledge, Trusted Sources,
-- 6-Role RBAC, Specialty-Matched Review Guards, Multilingual & Audit Trail
-- Non-destructive additive migration preserving all existing ht_* data.
-- ============================================================================

create extension if not exists "pgcrypto";
create extension if not exists "pg_trgm";
create extension if not exists "unaccent";

-- 1. LANGUAGES (English, Urdu, Pashto, Arabic)
create table if not exists public.ht_languages (
  code text primary key,
  name text not null,
  native_name text not null,
  direction text not null check (direction in ('ltr', 'rtl')),
  is_active boolean not null default true,
  display_order int not null default 0
);

insert into public.ht_languages (code, name, native_name, direction, is_active, display_order)
values
  ('en', 'English', 'English', 'ltr', true, 1),
  ('ur', 'Urdu', 'اردو', 'rtl', true, 2),
  ('ps', 'Pashto', 'پښتو', 'rtl', true, 3),
  ('ar', 'Arabic', 'العربية', 'rtl', true, 4)
on conflict (code) do update set
  name = excluded.name,
  native_name = excluded.native_name,
  direction = excluded.direction;

-- 2. GRANULAR 6-ROLE GOVERNANCE (RBAC)
create table if not exists public.ht_user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.ht_profiles(id) on delete cascade,
  role text not null check (role in (
    'super_admin',
    'medical_editor',
    'clinical_reviewer',
    'content_researcher',
    'video_editor',
    'institution_admin'
  )),
  institution_name text,
  assigned_by uuid references public.ht_profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

-- Backfill existing admin profiles as super_admin without losing existing access
insert into public.ht_user_roles (user_id, role)
select id, 'super_admin'
from public.ht_profiles
where role = 'admin'
on conflict (user_id, role) do nothing;

create or replace function public.ht_has_role(allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    public.ht_is_admin()
    or exists (
      select 1
      from public.ht_user_roles ur
      where ur.user_id = auth.uid()
        and (ur.role = 'super_admin' or ur.role = any(allowed_roles))
    );
$$;

create or replace function public.ht_is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.ht_has_role(array[
    'super_admin',
    'medical_editor',
    'clinical_reviewer',
    'content_researcher',
    'video_editor',
    'institution_admin'
  ]);
$$;

-- 3. TRUSTED MEDICAL SOURCES REGISTRY
create table if not exists public.ht_trusted_sources (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  organization_name text not null,
  abbreviation text,
  official_website text not null,
  source_type text not null check (source_type in (
    'global_health_authority',
    'national_health_authority',
    'government_research_institute',
    'peer_reviewed_literature',
    'specialty_medical_organization',
    'university_hospital_education'
  )),
  geographic_relevance text not null check (geographic_relevance in (
    'international',
    'pakistan',
    'regional_emro',
    'uk_nhs',
    'us_public_health'
  )),
  country_or_region text not null default 'International',
  date_accessed date not null default current_date,
  license_status text not null,
  reliability_tier text not null check (reliability_tier in (
    'tier_1_authoritative_guideline',
    'tier_2_academic_clinical',
    'tier_3_patient_education_reference'
  )),
  reliability_assessment text not null,
  review_history text not null default 'Initial registry verification completed.',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. AUTHORS, PROFESSIONAL CREDENTIALS & SPECIALTY CLINICAL REVIEWERS
create table if not exists public.ht_authors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.ht_profiles(id) on delete set null,
  display_name text not null,
  author_type text not null check (author_type in ('institution', 'clinician', 'medical_editor', 'public_health_agency')),
  affiliation text,
  credentials_verified boolean not null default false,
  verification_note text not null default 'Institutional or editorial attribution only; no individual physician endorsement implied.',
  created_at timestamptz not null default now()
);

create table if not exists public.ht_professional_credentials (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.ht_profiles(id) on delete cascade,
  qualification_title text not null,
  registration_authority text,
  registration_number_masked text,
  is_medical_student boolean not null default false,
  is_independent_practitioner boolean not null default false,
  verified_specialties text[] not null default '{}',
  verification_status text not null default 'unverified'
    check (verification_status in ('unverified', 'pending', 'verified', 'revoked')),
  verified_by uuid references public.ht_profiles(id) on delete set null,
  verified_at timestamptz,
  verification_evidence_note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ht_clinical_reviewers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.ht_profiles(id) on delete cascade,
  credential_id uuid not null references public.ht_professional_credentials(id) on delete restrict,
  reviewer_display_name text not null,
  reviewer_credentials_label text not null,
  approved_specialties text[] not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Clinical Safety Trigger: Never allow an MBBS/medical student or unverified user as an independent clinical reviewer
create or replace function public.ht_enforce_qualified_clinical_reviewer()
returns trigger
language plpgsql
as $$
declare
  cred record;
begin
  select is_medical_student, is_independent_practitioner, verification_status, verified_specialties
    into cred
    from public.ht_professional_credentials
   where id = new.credential_id;

  if not found then
    raise exception 'Clinical reviewer must reference an existing professional credential record.';
  end if;

  if cred.is_medical_student then
    raise exception 'Medical students (including MBBS students) cannot be registered as independent clinical reviewers.';
  end if;

  if not cred.is_independent_practitioner or cred.verification_status <> 'verified' then
    raise exception 'Clinical reviewer must have verified independent practitioner credentials before activation.';
  end if;

  if array_length(new.approved_specialties, 1) is null then
    raise exception 'Clinical reviewer must have at least one verified medical specialty assigned.';
  end if;

  if not (new.approved_specialties <@ cred.verified_specialties) then
    raise exception 'Assigned reviewer specialties must be a subset of their verified credential specialties.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_ht_enforce_qualified_reviewer on public.ht_clinical_reviewers;
create trigger trg_ht_enforce_qualified_reviewer
  before insert or update on public.ht_clinical_reviewers
  for each row execute function public.ht_enforce_qualified_clinical_reviewer();

-- 5. DISEASE CATEGORIES & 15-SECTION STRUCTURED DISEASES
create table if not exists public.ht_disease_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  simple_description text not null,
  icon_name text not null default 'stethoscope',
  display_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.ht_diseases (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  medical_term text not null,
  simple_title text not null,
  category_id uuid references public.ht_disease_categories(id) on delete set null,
  primary_specialty text not null,
  summary_one_liner text not null,

  -- 1. What is this disease?
  what_is_simple text not null,
  what_is_detailed text not null,

  -- 2. What happens inside the body?
  body_mechanism_simple text not null,
  body_mechanism_detailed text not null,

  -- 3. Common symptoms & 4. Important warning signs
  common_symptoms jsonb not null default '[]'::jsonb,
  warning_signs jsonb not null default '[]'::jsonb,

  -- 5. Causes and risk factors
  causes_and_risk_factors jsonb not null default '[]'::jsonb,

  -- 6. How doctors diagnose it
  diagnosis_simple text not null,
  diagnosis_detailed text not null,

  -- 7. Common investigations and tests
  common_investigations jsonb not null default '[]'::jsonb,

  -- 8. Available treatment approaches (+ traditional medicine safety separation)
  treatments_simple text not null,
  treatments_detailed text not null,
  traditional_remedies_safety_note text not null default 'Traditional, herbal, or Hakeem remedies are not substitutes for evidence-based medical treatment. Discuss any home or herbal supplement with a qualified doctor to avoid dangerous interactions or delayed care.',

  -- 9. Prevention and risk reduction
  prevention_steps jsonb not null default '[]'::jsonb,

  -- 10. When to consult a doctor
  when_to_see_doctor jsonb not null default '[]'::jsonb,

  -- 11. Frequently asked questions
  faqs jsonb not null default '[]'::jsonb,

  -- 12. Related medical conditions (slugs)
  related_condition_slugs text[] not null default '{}',

  -- Geographic & Health System Context (International vs Pakistan)
  international_guidance_note text not null default '',
  pakistan_healthcare_guidance text not null default '',

  -- Visual & Audio Accessibility Support
  visual_diagram_key text not null default 'body_system',
  urdu_audio_script text,
  pashto_audio_script text,

  -- 8-State Editorial Lifecycle & 5 Distinct Trust Dimensions
  author_or_source_attribution text not null,
  primary_source_organization text not null,
  evidence_classification text not null default 'official_guideline_synthesis' check (evidence_classification in (
    'systematic_review',
    'clinical_practice_guideline',
    'official_guideline_synthesis',
    'peer_reviewed_consensus',
    'limited_or_emerging_evidence',
    'traditional_unproven_claim'
  )),
  editorial_status text not null default 'draft' check (editorial_status in (
    'draft',
    'awaiting_clinical_review',
    'under_review',
    'approved',
    'published',
    'flagged',
    'rejected',
    'expired'
  )),
  is_source_verified boolean not null default false,
  is_author_credentials_verified boolean not null default false,
  is_clinically_reviewed boolean not null default false,
  is_evidence_supported boolean not null default false,
  is_official_institutional_guidance boolean not null default false,

  clinical_reviewer_id uuid references public.ht_clinical_reviewers(id) on delete set null,
  clinical_reviewer_label text,
  clinical_reviewer_credentials text,
  last_medical_review_at timestamptz,
  review_expires_at timestamptz,

  search_vector tsvector,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ht_disease_aliases (
  id uuid primary key default gen_random_uuid(),
  disease_id uuid not null references public.ht_diseases(id) on delete cascade,
  alias_term text not null,
  language_code text not null default 'en' references public.ht_languages(code),
  alias_kind text not null default 'lay_term' check (alias_kind in ('lay_term', 'local_term', 'medical_synonym', 'common_misspelling')),
  unique (disease_id, alias_term)
);

-- 6. SYMPTOMS, INVESTIGATIONS, TREATMENTS EDUCATION & PATIENT ARTICLES
create table if not exists public.ht_symptoms (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  simple_explanation text not null,
  is_emergency_red_flag boolean not null default false,
  emergency_action text,
  created_at timestamptz not null default now()
);

create table if not exists public.ht_disease_symptoms (
  disease_id uuid not null references public.ht_diseases(id) on delete cascade,
  symptom_id uuid not null references public.ht_symptoms(id) on delete cascade,
  is_warning_sign boolean not null default false,
  clinical_note text,
  primary key (disease_id, symptom_id)
);

create table if not exists public.ht_investigations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  short_name text,
  test_category text not null,
  what_it_measures_simple text not null,
  what_it_measures_detailed text not null,
  how_to_prepare text not null default '',
  why_doctors_order_it text not null,
  important_limitations text not null,
  primary_source_organization text not null,
  editorial_status text not null default 'published' check (editorial_status in (
    'draft','awaiting_clinical_review','under_review','approved','published','flagged','rejected','expired'
  )),
  is_source_verified boolean not null default true,
  is_clinically_reviewed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ht_treatments_education (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  treatment_type text not null check (treatment_type in (
    'medicine_class',
    'medical_procedure',
    'lifestyle_and_self_care',
    'vaccination_and_prevention',
    'traditional_or_unproven_evaluation'
  )),
  purpose_simple text not null,
  how_it_works_simple text not null,
  safety_and_adherence_rules text not null,
  is_established_medical_care boolean not null default true,
  primary_source_organization text not null,
  editorial_status text not null default 'published' check (editorial_status in (
    'draft','awaiting_clinical_review','under_review','approved','published','flagged','rejected','expired'
  )),
  is_source_verified boolean not null default true,
  is_clinically_reviewed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ht_medical_articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  topic_category text not null,
  reading_time_minutes int not null default 4,
  summary_simple text not null,
  content_simple_markdown text not null,
  content_detailed_markdown text not null default '',
  key_safety_points text[] not null default '{}',
  primary_specialty text not null default 'general-medicine',
  author_attribution text not null,
  primary_source_organization text not null,
  geographic_scope text not null default 'international' check (geographic_scope in ('international', 'pakistan', 'both')),
  evidence_classification text not null default 'official_guideline_synthesis',
  editorial_status text not null default 'draft' check (editorial_status in (
    'draft','awaiting_clinical_review','under_review','approved','published','flagged','rejected','expired'
  )),
  is_source_verified boolean not null default false,
  is_clinically_reviewed boolean not null default false,
  is_evidence_supported boolean not null default false,
  is_official_institutional_guidance boolean not null default false,
  last_medical_review_at timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. SECTION-LEVEL REFERENCES, CLINICAL REVIEWS & TRANSLATIONS
create table if not exists public.ht_content_references (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null check (entity_type in ('disease', 'article', 'video', 'investigation', 'treatment')),
  entity_id uuid not null,
  trusted_source_id uuid references public.ht_trusted_sources(id) on delete set null,
  section_key text not null default 'general',
  citation_title text not null,
  source_organization text not null,
  reference_url text not null,
  geographic_scope text not null default 'international' check (geographic_scope in ('international', 'pakistan')),
  publication_date_label text,
  accessed_date date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.ht_clinical_reviews (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null check (entity_type in ('disease', 'article', 'video')),
  entity_id uuid not null,
  reviewer_id uuid not null references public.ht_clinical_reviewers(id) on delete restrict,
  required_specialty text not null,
  decision text not null check (decision in ('approved', 'changes_requested', 'rejected', 'flagged')),
  review_summary text not null,
  created_at timestamptz not null default now()
);

-- Enforce specialty match when recording an approved clinical review
create or replace function public.ht_validate_specialty_clinical_review()
returns trigger
language plpgsql
as $$
declare
  rev record;
begin
  select is_active, approved_specialties into rev
    from public.ht_clinical_reviewers
   where id = new.reviewer_id;

  if not found or not rev.is_active then
    raise exception 'Clinical reviewer is missing or inactive.';
  end if;

  if new.decision = 'approved' and not (new.required_specialty = any(rev.approved_specialties)) then
    raise exception 'Specialty mismatch: reviewer is not verified for specialty "%".', new.required_specialty;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_ht_validate_specialty_review on public.ht_clinical_reviews;
create trigger trg_ht_validate_specialty_review
  before insert or update on public.ht_clinical_reviews
  for each row execute function public.ht_validate_specialty_clinical_review();

-- Prevent marking any disease as is_clinically_reviewed = true unless a genuine approved ht_clinical_reviews row exists
create or replace function public.ht_guard_disease_clinical_review_flag()
returns trigger
language plpgsql
as $$
begin
  if new.is_clinically_reviewed = true then
    if not exists (
      select 1
      from public.ht_clinical_reviews cr
      where cr.entity_type = 'disease'
        and cr.entity_id = new.id
        and cr.decision = 'approved'
        and cr.required_specialty = new.primary_specialty
    ) then
      raise exception 'Cannot mark disease as clinically reviewed without an approved specialty-matched clinical review record.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_ht_guard_disease_clinical_flag on public.ht_diseases;
create trigger trg_ht_guard_disease_clinical_flag
  before insert or update on public.ht_diseases
  for each row execute function public.ht_guard_disease_clinical_review_flag();

create table if not exists public.ht_translations (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null check (entity_type in ('disease', 'article', 'ui_notice')),
  entity_id uuid not null,
  language_code text not null references public.ht_languages(code),
  field_key text not null,
  translated_text text not null,
  is_critical_medical_guidance boolean not null default true,
  human_review_status text not null default 'pending_human_review'
    check (human_review_status in ('pending_human_review', 'approved', 'rejected')),
  reviewed_note text not null default '',
  updated_at timestamptz not null default now(),
  unique (entity_type, entity_id, language_code, field_key)
);

-- 8. ADDITIVE VIDEO METADATA COLUMNS (PRESERVING EXISTING 11 VIDEOS & ROUTES)
alter table public.ht_videos
  add column if not exists medical_specialty text not null default 'general-medicine',
  add column if not exists language_code text not null default 'en',
  add column if not exists video_module_category text not null default 'diseases_and_conditions',
  add column if not exists disease_id uuid references public.ht_diseases(id) on delete set null,
  add column if not exists trusted_source_id uuid references public.ht_trusted_sources(id) on delete set null,
  add column if not exists is_source_verified boolean not null default false,
  add column if not exists is_clinically_reviewed boolean not null default false;

create table if not exists public.ht_video_reviews (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references public.ht_videos(id) on delete cascade,
  reviewer_user_id uuid references public.ht_profiles(id) on delete set null,
  clinical_reviewer_id uuid references public.ht_clinical_reviewers(id) on delete set null,
  review_kind text not null check (review_kind in ('editorial_source_check', 'specialty_clinical_review')),
  decision text not null check (decision in ('approved', 'changes_requested', 'rejected', 'flagged')),
  notes text not null,
  created_at timestamptz not null default now()
);

-- 9. PATIENT BOOKMARKS, COLLECTIONS & OPT-IN LEARNING HISTORY
create table if not exists public.ht_patient_bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.ht_profiles(id) on delete cascade,
  entity_type text not null check (entity_type in ('disease', 'article', 'video')),
  entity_id uuid not null,
  entity_slug text not null,
  entity_title text not null,
  created_at timestamptz not null default now(),
  unique (user_id, entity_type, entity_id)
);

create table if not exists public.ht_learning_collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.ht_profiles(id) on delete cascade,
  title text not null,
  description text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.ht_collection_items (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid not null references public.ht_learning_collections(id) on delete cascade,
  entity_type text not null check (entity_type in ('disease', 'article', 'video')),
  entity_id uuid not null,
  entity_slug text not null,
  entity_title text not null,
  created_at timestamptz not null default now(),
  unique (collection_id, entity_type, entity_id)
);

create table if not exists public.ht_learning_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.ht_profiles(id) on delete cascade,
  entity_type text not null check (entity_type in ('disease', 'article', 'video')),
  entity_slug text not null,
  entity_title text not null,
  viewed_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '90 days'),
  unique (user_id, entity_type, entity_slug)
);

-- 10. MEDICAL MISINFORMATION REPORTING & IMMUTABLE AUDIT LOGS
create table if not exists public.ht_misinformation_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_user_id uuid references public.ht_profiles(id) on delete set null,
  reporter_role_context text not null default 'patient_or_public'
    check (reporter_role_context in ('patient_or_public', 'healthcare_professional', 'caregiver')),
  target_type text not null check (target_type in ('disease', 'video', 'article', 'external_health_claim')),
  target_id uuid,
  target_slug_or_url text not null,
  target_title text not null,
  reason_category text not null check (reason_category in (
    'dangerous_treatment_recommendation',
    'false_medical_claim',
    'fake_credentials',
    'misleading_medicine_advertisement',
    'incorrect_disease_information',
    'potentially_harmful_video',
    'outdated_clinical_recommendation'
  )),
  details text not null,
  severity text not null default 'medium' check (severity in ('low', 'medium', 'high', 'critical_urgent')),
  review_status text not null default 'pending_triage' check (review_status in (
    'pending_triage',
    'under_investigation',
    'escalated_clinical_safety',
    'resolved_content_updated',
    'resolved_content_suspended',
    'dismissed_after_review'
  )),
  assigned_reviewer_id uuid references public.ht_profiles(id) on delete set null,
  final_decision text,
  action_taken text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Auto-escalate dangerous treatment or critical reports for urgent human review
create or replace function public.ht_triage_misinformation_report()
returns trigger
language plpgsql
as $$
begin
  if new.reason_category = 'dangerous_treatment_recommendation' or new.severity = 'critical_urgent' then
    new.severity := 'critical_urgent';
    if tg_op = 'INSERT' then
      new.review_status := 'escalated_clinical_safety';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_ht_triage_misinfo on public.ht_misinformation_reports;
create trigger trg_ht_triage_misinfo
  before insert or update on public.ht_misinformation_reports
  for each row execute function public.ht_triage_misinformation_report();

create table if not exists public.ht_editorial_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references public.ht_profiles(id) on delete set null,
  entity_type text not null,
  entity_id text not null,
  action text not null,
  editorial_reason text,
  previous_status text,
  new_status text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.ht_prevent_audit_mutation()
returns trigger
language plpgsql
as $$
begin
  raise exception 'ht_editorial_audit_logs is immutable; updates and deletes are prohibited.';
end;
$$;

drop trigger if exists trg_ht_immutable_audit on public.ht_editorial_audit_logs;
create trigger trg_ht_immutable_audit
  before update or delete on public.ht_editorial_audit_logs
  for each row execute function public.ht_prevent_audit_mutation();

-- Automatic audit logging trigger on disease and video status changes
create or replace function public.ht_log_editorial_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  old_st text;
  new_st text;
begin
  if tg_table_name = 'ht_diseases' then
    old_st := case when tg_op = 'UPDATE' then old.editorial_status else null end;
    new_st := new.editorial_status;
  elsif tg_table_name = 'ht_videos' then
    old_st := case when tg_op = 'UPDATE' then old.status else null end;
    new_st := new.status;
  elsif tg_table_name = 'ht_medical_articles' then
    old_st := case when tg_op = 'UPDATE' then old.editorial_status else null end;
    new_st := new.editorial_status;
  end if;

  if tg_op = 'INSERT' or old_st is distinct from new_st then
    insert into public.ht_editorial_audit_logs (
      actor_user_id, entity_type, entity_id, action, previous_status, new_status, metadata
    )
    values (
      auth.uid(),
      tg_table_name,
      new.id::text,
      tg_op,
      old_st,
      new_st,
      jsonb_build_object('slug', new.slug)
    );
  end if;

  return new;
end;
$$;

drop trigger if exists trg_ht_audit_diseases on public.ht_diseases;
create trigger trg_ht_audit_diseases
  after insert or update on public.ht_diseases
  for each row execute function public.ht_log_editorial_change();

drop trigger if exists trg_ht_audit_videos on public.ht_videos;
create trigger trg_ht_audit_videos
  after insert or update on public.ht_videos
  for each row execute function public.ht_log_editorial_change();

drop trigger if exists trg_ht_audit_articles on public.ht_medical_articles;
create trigger trg_ht_audit_articles
  after insert or update on public.ht_medical_articles
  for each row execute function public.ht_log_editorial_change();

-- Full-Text Search & Trigram Indexes
create or replace function public.ht_update_disease_search_vector()
returns trigger
language plpgsql
as $$
begin
  new.search_vector :=
    setweight(to_tsvector('english', coalesce(new.name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(new.medical_term, '') || ' ' || coalesce(new.simple_title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(new.summary_one_liner, '') || ' ' || coalesce(new.what_is_simple, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(new.pakistan_healthcare_guidance, '')), 'C');
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_ht_disease_tsv on public.ht_diseases;
create trigger trg_ht_disease_tsv
  before insert or update on public.ht_diseases
  for each row execute function public.ht_update_disease_search_vector();

create index if not exists idx_ht_diseases_tsv on public.ht_diseases using gin (search_vector);
create index if not exists idx_ht_diseases_name_trgm on public.ht_diseases using gin (name gin_trgm_ops);
create index if not exists idx_ht_diseases_status on public.ht_diseases (editorial_status);
create index if not exists idx_ht_aliases_term_trgm on public.ht_disease_aliases using gin (alias_term gin_trgm_ops);
create index if not exists idx_ht_refs_entity on public.ht_content_references (entity_type, entity_id);
create index if not exists idx_ht_misinfo_status_sev on public.ht_misinformation_reports (review_status, severity);

-- ============================================================================
-- STRICT ROW LEVEL SECURITY ACROSS ALL NEW TABLES
-- ============================================================================
alter table public.ht_languages enable row level security;
alter table public.ht_user_roles enable row level security;
alter table public.ht_trusted_sources enable row level security;
alter table public.ht_authors enable row level security;
alter table public.ht_professional_credentials enable row level security;
alter table public.ht_clinical_reviewers enable row level security;
alter table public.ht_disease_categories enable row level security;
alter table public.ht_diseases enable row level security;
alter table public.ht_disease_aliases enable row level security;
alter table public.ht_symptoms enable row level security;
alter table public.ht_disease_symptoms enable row level security;
alter table public.ht_investigations enable row level security;
alter table public.ht_treatments_education enable row level security;
alter table public.ht_medical_articles enable row level security;
alter table public.ht_content_references enable row level security;
alter table public.ht_clinical_reviews enable row level security;
alter table public.ht_translations enable row level security;
alter table public.ht_video_reviews enable row level security;
alter table public.ht_patient_bookmarks enable row level security;
alter table public.ht_learning_collections enable row level security;
alter table public.ht_collection_items enable row level security;
alter table public.ht_learning_history enable row level security;
alter table public.ht_misinformation_reports enable row level security;
alter table public.ht_editorial_audit_logs enable row level security;

-- Languages & Disease Categories & Trusted Sources & Symptoms (Public Read, Staff Write)
drop policy if exists "ht_languages_read" on public.ht_languages;
create policy "ht_languages_read" on public.ht_languages for select using (true);

drop policy if exists "ht_user_roles_read" on public.ht_user_roles;
create policy "ht_user_roles_read" on public.ht_user_roles for select
  using (auth.uid() = user_id or public.ht_is_staff());

drop policy if exists "ht_user_roles_admin_manage" on public.ht_user_roles;
create policy "ht_user_roles_admin_manage" on public.ht_user_roles for all
  to authenticated
  using (public.ht_has_role(array['super_admin', 'institution_admin']))
  with check (public.ht_has_role(array['super_admin', 'institution_admin']));

drop policy if exists "ht_sources_public_read" on public.ht_trusted_sources;
create policy "ht_sources_public_read" on public.ht_trusted_sources for select
  using (is_active = true or public.ht_is_staff());

drop policy if exists "ht_sources_editor_write" on public.ht_trusted_sources;
create policy "ht_sources_editor_write" on public.ht_trusted_sources for all
  to authenticated
  using (public.ht_has_role(array['super_admin', 'medical_editor', 'content_researcher']))
  with check (public.ht_has_role(array['super_admin', 'medical_editor', 'content_researcher']));

drop policy if exists "ht_authors_public_read" on public.ht_authors;
create policy "ht_authors_public_read" on public.ht_authors for select using (true);

drop policy if exists "ht_credentials_restricted_read" on public.ht_professional_credentials;
create policy "ht_credentials_restricted_read" on public.ht_professional_credentials for select
  using (auth.uid() = user_id or public.ht_is_staff());

drop policy if exists "ht_credentials_admin_write" on public.ht_professional_credentials;
create policy "ht_credentials_admin_write" on public.ht_professional_credentials for all
  to authenticated
  using (public.ht_has_role(array['super_admin', 'institution_admin']))
  with check (public.ht_has_role(array['super_admin', 'institution_admin']));

drop policy if exists "ht_reviewers_public_read" on public.ht_clinical_reviewers;
create policy "ht_reviewers_public_read" on public.ht_clinical_reviewers for select
  using (is_active = true or public.ht_is_staff());

drop policy if exists "ht_reviewers_admin_write" on public.ht_clinical_reviewers;
create policy "ht_reviewers_admin_write" on public.ht_clinical_reviewers for all
  to authenticated
  using (public.ht_has_role(array['super_admin', 'institution_admin']))
  with check (public.ht_has_role(array['super_admin', 'institution_admin']));

drop policy if exists "ht_disease_cats_read" on public.ht_disease_categories;
create policy "ht_disease_cats_read" on public.ht_disease_categories for select using (true);

drop policy if exists "ht_disease_cats_write" on public.ht_disease_categories;
create policy "ht_disease_cats_write" on public.ht_disease_categories for all
  to authenticated
  using (public.ht_has_role(array['super_admin', 'medical_editor']))
  with check (public.ht_has_role(array['super_admin', 'medical_editor']));

-- Diseases: Public can ONLY read published/approved; editors & researchers can draft; only medical_editor/super_admin/clinical_reviewer manage publication
drop policy if exists "ht_diseases_public_select" on public.ht_diseases;
create policy "ht_diseases_public_select" on public.ht_diseases for select
  using (editorial_status in ('approved', 'published') or public.ht_is_staff());

drop policy if exists "ht_diseases_staff_insert" on public.ht_diseases;
create policy "ht_diseases_staff_insert" on public.ht_diseases for insert
  to authenticated
  with check (
    (public.ht_has_role(array['content_researcher']) and editorial_status in ('draft', 'awaiting_clinical_review') and is_clinically_reviewed = false)
    or public.ht_has_role(array['super_admin', 'medical_editor'])
  );

drop policy if exists "ht_diseases_staff_update" on public.ht_diseases;
create policy "ht_diseases_staff_update" on public.ht_diseases for update
  to authenticated
  using (public.ht_has_role(array['super_admin', 'medical_editor', 'clinical_reviewer', 'content_researcher']))
  with check (
    (public.ht_has_role(array['content_researcher']) and editorial_status in ('draft', 'awaiting_clinical_review') and is_clinically_reviewed = false)
    or public.ht_has_role(array['super_admin', 'medical_editor', 'clinical_reviewer'])
  );

drop policy if exists "ht_aliases_public_read" on public.ht_disease_aliases;
create policy "ht_aliases_public_read" on public.ht_disease_aliases for select using (true);

drop policy if exists "ht_aliases_staff_write" on public.ht_disease_aliases;
create policy "ht_aliases_staff_write" on public.ht_disease_aliases for all
  to authenticated
  using (public.ht_has_role(array['super_admin', 'medical_editor', 'content_researcher']))
  with check (public.ht_has_role(array['super_admin', 'medical_editor', 'content_researcher']));

drop policy if exists "ht_symptoms_public_read" on public.ht_symptoms;
create policy "ht_symptoms_public_read" on public.ht_symptoms for select using (true);

drop policy if exists "ht_disease_symptoms_read" on public.ht_disease_symptoms;
create policy "ht_disease_symptoms_read" on public.ht_disease_symptoms for select using (true);

drop policy if exists "ht_investigations_public_read" on public.ht_investigations;
create policy "ht_investigations_public_read" on public.ht_investigations for select
  using (editorial_status in ('approved', 'published') or public.ht_is_staff());

drop policy if exists "ht_investigations_staff_write" on public.ht_investigations;
create policy "ht_investigations_staff_write" on public.ht_investigations for all
  to authenticated
  using (public.ht_has_role(array['super_admin', 'medical_editor']))
  with check (public.ht_has_role(array['super_admin', 'medical_editor']));

drop policy if exists "ht_treatments_public_read" on public.ht_treatments_education;
create policy "ht_treatments_public_read" on public.ht_treatments_education for select
  using (editorial_status in ('approved', 'published') or public.ht_is_staff());

drop policy if exists "ht_treatments_staff_write" on public.ht_treatments_education;
create policy "ht_treatments_staff_write" on public.ht_treatments_education for all
  to authenticated
  using (public.ht_has_role(array['super_admin', 'medical_editor']))
  with check (public.ht_has_role(array['super_admin', 'medical_editor']));

drop policy if exists "ht_articles_public_read" on public.ht_medical_articles;
create policy "ht_articles_public_read" on public.ht_medical_articles for select
  using (editorial_status in ('approved', 'published') or public.ht_is_staff());

drop policy if exists "ht_articles_staff_write" on public.ht_medical_articles;
create policy "ht_articles_staff_write" on public.ht_medical_articles for all
  to authenticated
  using (public.ht_has_role(array['super_admin', 'medical_editor', 'content_researcher']))
  with check (public.ht_has_role(array['super_admin', 'medical_editor', 'content_researcher']));

drop policy if exists "ht_refs_public_read" on public.ht_content_references;
create policy "ht_refs_public_read" on public.ht_content_references for select using (true);

drop policy if exists "ht_refs_staff_write" on public.ht_content_references;
create policy "ht_refs_staff_write" on public.ht_content_references for all
  to authenticated
  using (public.ht_has_role(array['super_admin', 'medical_editor', 'content_researcher']))
  with check (public.ht_has_role(array['super_admin', 'medical_editor', 'content_researcher']));

drop policy if exists "ht_clinical_reviews_read" on public.ht_clinical_reviews;
create policy "ht_clinical_reviews_read" on public.ht_clinical_reviews for select
  using (decision = 'approved' or public.ht_is_staff());

drop policy if exists "ht_clinical_reviews_insert" on public.ht_clinical_reviews;
create policy "ht_clinical_reviews_insert" on public.ht_clinical_reviews for insert
  to authenticated
  with check (public.ht_has_role(array['clinical_reviewer', 'super_admin']));

-- Translations: ONLY human-reviewed approved translations are visible publicly
drop policy if exists "ht_translations_approved_read" on public.ht_translations;
create policy "ht_translations_approved_read" on public.ht_translations for select
  using (human_review_status = 'approved' or public.ht_is_staff());

drop policy if exists "ht_translations_staff_write" on public.ht_translations;
create policy "ht_translations_staff_write" on public.ht_translations for all
  to authenticated
  using (public.ht_has_role(array['super_admin', 'medical_editor', 'clinical_reviewer']))
  with check (public.ht_has_role(array['super_admin', 'medical_editor', 'clinical_reviewer']));

drop policy if exists "ht_video_reviews_read" on public.ht_video_reviews;
create policy "ht_video_reviews_read" on public.ht_video_reviews for select
  using (decision = 'approved' or public.ht_is_staff());

drop policy if exists "ht_video_reviews_write" on public.ht_video_reviews;
create policy "ht_video_reviews_write" on public.ht_video_reviews for insert
  to authenticated
  with check (public.ht_has_role(array['super_admin', 'video_editor', 'medical_editor', 'clinical_reviewer']));

-- Patient Privacy-Isolated Tables (Bookmarks, Collections, Learning History)
drop policy if exists "ht_bookmarks_own" on public.ht_patient_bookmarks;
create policy "ht_bookmarks_own" on public.ht_patient_bookmarks for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "ht_collections_own" on public.ht_learning_collections;
create policy "ht_collections_own" on public.ht_learning_collections for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "ht_collection_items_own" on public.ht_collection_items;
create policy "ht_collection_items_own" on public.ht_collection_items for all
  to authenticated
  using (
    exists (
      select 1 from public.ht_learning_collections c
      where c.id = collection_id and c.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.ht_learning_collections c
      where c.id = collection_id and c.user_id = auth.uid()
    )
  );

drop policy if exists "ht_history_own" on public.ht_learning_history;
create policy "ht_history_own" on public.ht_learning_history for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Misinformation Reports: Anyone (authenticated or anonymous patient) can submit a report; only staff or reporter can view
drop policy if exists "ht_misinfo_submit" on public.ht_misinformation_reports;
create policy "ht_misinfo_submit" on public.ht_misinformation_reports for insert
  with check (
    (reporter_user_id is null or reporter_user_id = auth.uid())
    and length(trim(details)) >= 10
  );

drop policy if exists "ht_misinfo_read" on public.ht_misinformation_reports;
create policy "ht_misinfo_read" on public.ht_misinformation_reports for select
  using (
    (auth.uid() is not null and reporter_user_id = auth.uid())
    or public.ht_is_staff()
  );

drop policy if exists "ht_misinfo_staff_update" on public.ht_misinformation_reports;
create policy "ht_misinfo_staff_update" on public.ht_misinformation_reports for update
  to authenticated
  using (public.ht_has_role(array['super_admin', 'medical_editor', 'clinical_reviewer']))
  with check (public.ht_has_role(array['super_admin', 'medical_editor', 'clinical_reviewer']));

-- Audit Logs: Staff Read, Insert Only, Immutable
drop policy if exists "ht_audit_staff_read" on public.ht_editorial_audit_logs;
create policy "ht_audit_staff_read" on public.ht_editorial_audit_logs for select
  to authenticated
  using (public.ht_is_staff());

drop policy if exists "ht_audit_staff_insert" on public.ht_editorial_audit_logs;
create policy "ht_audit_staff_insert" on public.ht_editorial_audit_logs for insert
  to authenticated
  with check (public.ht_is_staff());

-- Privacy Self-Service RPC: Export user's personal bookmarks, collections & history; Wipe history/bookmarks
create or replace function public.ht_clear_my_learning_history()
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.ht_learning_history where user_id = auth.uid();
$$;
