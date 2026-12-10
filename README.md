# HealthTube — Healthcare Video Discovery Platform

Built by **Mate Technologies** for **Supabase Builder Day Peshawar**.

HealthTube is an editorially curated healthcare education video discovery platform helping patients, medical students, and the general public discover trustworthy educational videos about diseases, prevention, symptoms, treatments, and healthy living.

## Tech Stack

- **Framework:** Next.js 15 (App Router) + TypeScript
- **Styling:** Tailwind CSS v4 (Medical Green, Dark Navy, Crisp White editorial palette)
- **Backend & Database:** Supabase PostgreSQL with Row Level Security (RLS)
- **Authentication:** Supabase Auth (Email/Password + saved videos & protected admin curation workflow)
- **Video Playback:** Privacy-enhanced YouTube Embedded Player (`youtube-nocookie.com`)

## Medical & Educational Disclaimer

HealthTube provides curated educational health content for informational purposes only. It does **not** provide medical advice, clinical diagnosis, or treatment prescriptions. Always consult a qualified healthcare professional regarding medical conditions.

## Getting Started

1. Copy `.env.example` to `.env.local` and add your Supabase project URL and anon key.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Apply SQL migrations in `supabase/migrations/` to your Supabase project.
4. Start the development server:
   ```bash
   npm run dev
   ```
