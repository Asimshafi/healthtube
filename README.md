# HealthTube — Trusted Digital Health Education & Information Platform

Built by **Mate Technologies** • Live at **https://healthtube.vercel.app**

HealthTube is a patient-first, evidence-based digital health library designed to help patients, caregivers, and underserved communities understand diseases, warning signs, investigations, treatments, and preventive care in simple language—without being misled by unverified online claims, fake credentials, or unproven remedies.

---

## Core Principle: Patient Safety First

HealthTube is an educational information platform, **not** a replacement for a qualified physician, clinical examination, or emergency medical services.

1. **Five Integrated Modules:**
   - **Health Search (`/search`):** Typo-tolerant and multilingual alias search (*Sugar*, *High BP*, *Falij*, *TB*, *Kala Yarkan*, Urdu, Pashto, Arabic) + Web Speech Voice Search + deterministic Red-Flag Emergency Interceptor.
   - **Disease Library (`/diseases` & `/diseases/[slug]`):** 15-section structured medical guides with one-click **Explain Simply** vs. **Detailed Medical** modes, visual body diagrams, audio/TTS read-aloud, printable clinic summaries, and International vs. Pakistan healthcare guidance.
   - **HealthTube Videos (`/videos`, `/explore`, `/watch/[id]`):** Authorized `youtube-nocookie.com` embeds categorized across 11 medical education domains with low-bandwidth text mode and bidirectional links to structured disease pages—never ranked by view counts.
   - **Patient Education (`/education` & `/education/[slug]`):** Plain-language guides to diagnostic tests (*HbA1c*, *GeneXpert*, *Creatinine/eGFR*, *HBsAg*), medicine adherence rules, and separate safety evaluation of unproven traditional/herbal claims.
   - **Trusted Sources & Clinical Review (`/sources` & `/admin`):** Authoritative source registry (*WHO*, *CDC*, *NIH*, *NHS*, *MedlinePlus*, *NIH Pakistan*, *MoNHSR&C Pakistan*, *AHA*) + 6-role RBAC Governance Console + 8-state editorial lifecycle + immutable audit trail.
2. **Citation-Grounded AI Health Assistant (`/assistant`):**
   - Retrieves **only** from approved/published HealthTube medical records, enforces urgent emergency escalation (Rescue 1122 / 115), blocks personal diagnosis and medication dosing/cessation advice, and generates doctor-visit questions with source citations.
3. **Medical Misinformation Reporting (`/report-misinformation`):**
   - Public and clinician reporting workflow with automatic `critical_urgent` escalation for dangerous treatment claims and human review triage in `/admin`.

---

## Clinical Governance & Honest Status Disclosure

- **Zero Fabricated Credentials:** Seeded institutional syntheses are honestly marked `is_source_verified = true` and `is_clinically_reviewed = false` (*Specialist Sign-Off Pending*) until a verified independent specialist approves them via `ht_clinical_reviews`.
- **Database Safety Triggers:** PostgreSQL triggers block MBBS/medical students or unverified accounts from registering as independent clinical reviewers (`trg_ht_enforce_qualified_reviewer`), enforce specialty matching (`trg_ht_validate_specialty_review`), prevent forging `is_clinically_reviewed = true` (`trg_ht_guard_disease_clinical_flag`), and enforce append-only immutability on `ht_editorial_audit_logs` (`trg_ht_immutable_audit`).
- **Multilingual Safety:** Critical medical translations (`ht_translations`) require `human_review_status = 'approved'` under RLS before public display (`en`, `ur`, `ps`, `ar`). Semantic vector embeddings (`pgvector`) are available on the database instance for future large-corpus expansion beyond structured FTS + `pg_trgm`.

---

## Development & Verification Commands

```bash
npm install
npm run typecheck      # Strict TypeScript verification
npm run test:safety    # 6-scenario AI medical safety & emergency evaluation suite
npm run build          # Production Next.js build
```
