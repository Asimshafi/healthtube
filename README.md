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

1. Copy `.env.example` to `.env.local` and add your Supabase project URL and anon key:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Apply SQL migrations in `supabase/migrations/` (`20261210000001_healthtube_schema_and_rls.sql` and `20261210000002_seed_healthcare_content.sql`) via Supabase CLI (`supabase db push`) or the Supabase SQL Editor.
4. Promote your administrator account in Supabase SQL Editor:
   ```sql
   update public.profiles set role = 'admin' where email = 'your-email@example.com';
   ```
5. Start the development server or build for production:
   ```bash
   npm run dev
   npm run build
   ```

## Architecture & Supabase Features

1. **Supabase PostgreSQL + Row Level Security (RLS):**
   - `public.categories`, `public.videos`, `public.profiles`, and `public.saved_videos`
   - Public read access restricted strictly to `status = 'published'` videos
   - User-isolated `saved_videos` (`auth.uid() = user_id`)
   - Administrator mutations protected by `public.is_admin()` (`SECURITY DEFINER`)
2. **Supabase Auth (`@supabase/ssr`):**
   - Cookie-backed SSR & browser authentication with automatic `on_auth_user_created` profile provisioning trigger
3. **Supabase Storage (`video-thumbnails`):**
   - Public-read, admin-write Storage bucket for optional custom editorial video thumbnails
