-- ============================================================================
-- HealthTube — Curated Demonstration Seed Data (Explicitly Labeled Demo Data)
-- Note: Never invents physician credentials or claims clinical endorsement.
-- ============================================================================

insert into public.categories (slug, name, description, icon_name, display_order)
values
  ('diabetes', 'Diabetes', 'Blood glucose regulation, insulin resistance, Type 1 & Type 2 education, and lifestyle management.', 'droplets', 1),
  ('hypertension', 'Hypertension', 'Understanding blood pressure readings, vascular risk factors, sodium intake, and monitoring.', 'activity', 2),
  ('heart-disease', 'Heart Disease', 'Coronary artery health, warning signs, cholesterol education, and cardiovascular recovery.', 'heart', 3),
  ('mental-health', 'Mental Health', 'Evidence-informed education on mood disorders, anxiety, stress resilience, and seeking support.', 'brain', 4),
  ('nutrition', 'Nutrition', 'Balanced dietary patterns, micronutrients, metabolic health, and brain-body nutrition science.', 'apple', 5),
  ('infectious-diseases', 'Infectious Diseases', 'Immune defense mechanisms, viral and bacterial transmission prevention, and hygiene literacy.', 'shield_plus', 6),
  ('womens-health', 'Women''s Health', 'Maternal care, prenatal milestones, reproductive health literacy, and preventive screenings.', 'heart_handshake', 7),
  ('child-health', 'Child Health', 'Pediatric immunization schedules, early development milestones, and family health guidance.', 'baby', 8),
  ('first-aid', 'First Aid', 'Hands-only CPR fundamentals, emergency response preparedness, and bystander safety basics.', 'cross', 9),
  ('preventive-medicine', 'Preventive Medicine', 'Sleep physiology, physical activity, routine screening awareness, and long-term risk reduction.', 'stethoscope', 10)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  icon_name = excluded.icon_name,
  display_order = excluded.display_order;

-- Seed Published Demonstration Educational Videos + 1 Under-Review Draft for RLS Verification
with cat as (select id, slug from public.categories)
insert into public.videos (
  slug, title, youtube_video_id, youtube_url,
  short_description, detailed_summary, key_takeaways,
  creator_name, creator_role_label, source_organization, source_url,
  category_id, duration_label,
  credential_status, credential_notes,
  editorial_review_status, editorial_review_notes,
  status, is_featured, is_trending, is_demo_data, published_at
)
values
  (
    'mayo-clinic-explains-diabetes',
    'Mayo Clinic Explains Diabetes',
    'Txqe_CAD43c',
    'https://www.youtube.com/watch?v=Txqe_CAD43c',
    'Clear patient-friendly overview of how insulin regulates blood glucose, differences between Type 1 and Type 2 diabetes, and long-term complication prevention.',
    'This educational overview explains how the body converts food into glucose, the role of pancreatic insulin in cellular energy uptake, and why chronic hyperglycemia affects blood vessels, nerves, eyes, and kidneys.',
    array[
      'Understand how insulin enables cells to absorb circulating blood glucose.',
      'Recognize key distinctions between Type 1 autoimmune insulin deficiency and Type 2 insulin resistance.',
      'Learn why regular blood sugar monitoring and clinician-guided care protect organs over time.'
    ],
    'Mayo Clinic Health Education Channel',
    'Academic Medical Center Public Channel',
    'Mayo Clinic (Public YouTube Channel)',
    'https://www.youtube.com/watch?v=Txqe_CAD43c',
    (select id from cat where slug = 'diabetes'),
    '5:42',
    'unverified',
    'Demonstration sample linked from Mayo Clinic''s public YouTube channel. HealthTube has not independently authenticated account ownership in this hackathon demo.',
    'not_reviewed',
    'Demonstration catalog sample — included for educational UI showcase without claiming formal clinical review or medical endorsement.',
    'published', true, true, true, '2026-12-09T09:00:00Z'
  ),
  (
    'mayo-clinic-explains-hypertension',
    'Mayo Clinic Explains Hypertension',
    'r5XTTeP039Q',
    'https://www.youtube.com/watch?v=r5XTTeP039Q',
    'Structured breakdown of high blood pressure mechanics, silent progression risk factors, accurate measurement habits, and evidence-based management.',
    'High blood pressure often develops without noticeable symptoms while placing sustained mechanical stress on arterial walls. This video explains systolic versus diastolic readings and modifiable lifestyle factors.',
    array[
      'Distinguish systolic pressure (heart contraction) from diastolic pressure (resting arterial tone).',
      'Understand why hypertension is frequently asymptomatic and requires routine blood pressure checks.',
      'Explore how sodium moderation, physical activity, and clinician-supervised plans support vascular health.'
    ],
    'Mayo Clinic Health Education Channel',
    'Academic Medical Center Public Channel',
    'Mayo Clinic (Public YouTube Channel)',
    'https://www.youtube.com/watch?v=r5XTTeP039Q',
    (select id from cat where slug = 'hypertension'),
    '6:15',
    'unverified',
    'Demonstration sample linked from public YouTube channel; creator credentials are not independently verified in demo mode.',
    'not_reviewed',
    'Demonstration catalog sample — no formal clinical review claimed.',
    'published', true, true, true, '2026-12-09T10:00:00Z'
  ),
  (
    'mayo-clinic-explains-coronary-artery-disease',
    'Mayo Clinic Explains Coronary Artery Disease',
    'ycX1BPOwGwM',
    'https://www.youtube.com/watch?v=ycX1BPOwGwM',
    'Visual guide to atherosclerotic plaque buildup in coronary arteries, warning symptoms such as angina, and preventive cardiovascular habits.',
    'Coronary artery disease occurs when cholesterol-containing deposits narrow the vessels supplying oxygen-rich blood to heart muscle.',
    array[
      'Visualize how arterial plaque narrows blood flow to the myocardium.',
      'Recognize common warning signs including chest pressure, shortness of breath, and radiating discomfort.',
      'Identify modifiable risk factors including smoking cessation, lipid control, and blood pressure management.'
    ],
    'Mayo Clinic Health Education Channel',
    'Academic Medical Center Public Channel',
    'Mayo Clinic (Public YouTube Channel)',
    'https://www.youtube.com/watch?v=ycX1BPOwGwM',
    (select id from cat where slug = 'heart-disease'),
    '5:58',
    'unverified',
    'Demonstration sample linked from public YouTube channel; credentials not verified by HealthTube demo.',
    'not_reviewed',
    'Demonstration catalog sample — not clinically reviewed.',
    'published', true, false, true, '2026-12-09T11:00:00Z'
  ),
  (
    'how-to-give-hands-only-cpr',
    'How to Give Hands-Only CPR — Emergency Bystander Steps',
    'IQAnNRQ8W_g',
    'https://www.youtube.com/watch?v=IQAnNRQ8W_g',
    'Step-by-step demonstration of calling emergency services and performing chest compressions during sudden cardiac arrest.',
    'Immediate bystander action during sudden collapse can double or triple survival odds while emergency responders are en route.',
    array[
      'Always check scene safety, tap for responsiveness, and call emergency services first.',
      'Position hands at the center of the chest and push hard and fast at roughly 100–120 compressions per minute.',
      'Seek certified hands-on first aid and CPR training for practical emergency readiness.'
    ],
    'American Red Cross Official Channel',
    'Humanitarian First Aid Training Organization',
    'American Red Cross (Public YouTube)',
    'https://www.youtube.com/watch?v=IQAnNRQ8W_g',
    (select id from cat where slug = 'first-aid'),
    '1:45',
    'unverified',
    'Demonstration sample linked from American Red Cross public YouTube video; not independently verified by HealthTube.',
    'pending_review',
    'Demonstration catalog sample queued in pending editorial review state to illustrate workflow.',
    'published', false, true, true, '2026-12-09T12:00:00Z'
  ),
  (
    'what-is-depression-educational-overview',
    'What Is Clinical Depression? Neurobiology & Symptoms Explained',
    'z-IR48Mb3W0',
    'https://www.youtube.com/watch?v=z-IR48Mb3W0',
    'Distinguishes clinical depression from temporary sadness, exploring neurobiology, persistent symptoms, and how professional support helps.',
    'Clinical depression is a medical condition involving biological, psychological, and social dimensions rather than a passing mood.',
    array[
      'Understand how clinical depression differs in duration and functional impact from everyday sadness.',
      'Explore biological, genetic, and environmental contributors to depressive disorders.',
      'Learn constructive ways to reduce stigma and encourage professional mental health evaluation.'
    ],
    'TED-Ed Health & Psychology Lesson',
    'Educational Animation Publisher',
    'TED-Ed (Public YouTube)',
    'https://www.youtube.com/watch?v=z-IR48Mb3W0',
    (select id from cat where slug = 'mental-health'),
    '4:29',
    'unverified',
    'Demonstration sample sourced from TED-Ed public YouTube library; individual educator credentials unverified on HealthTube.',
    'not_reviewed',
    'Demonstration catalog sample — no clinical endorsement claimed.',
    'published', false, true, true, '2026-12-09T13:00:00Z'
  ),
  (
    'how-the-food-you-eat-affects-your-brain',
    'How the Food You Eat Affects Your Brain & Metabolic Focus',
    'xyQY8a-ng6g',
    'https://www.youtube.com/watch?v=xyQY8a-ng6g',
    'Animated science lesson examining essential fatty acids, amino acids, micronutrients, and glycemic stability in cognitive health.',
    'Dietary composition directly shapes neurotransmitter synthesis, cellular membrane integrity, and sustained glucose delivery to the brain.',
    array[
      'See how omega-3 and omega-6 fatty acids contribute to neuronal cell membrane structure.',
      'Understand how amino acids serve as precursors to neurotransmitters affecting alertness and mood.',
      'Compare steady complex carbohydrate digestion against rapid blood glucose spikes.'
    ],
    'TED-Ed Nutrition Science Series',
    'Educational Animation Publisher',
    'TED-Ed (Public YouTube)',
    'https://www.youtube.com/watch?v=xyQY8a-ng6g',
    (select id from cat where slug = 'nutrition'),
    '4:53',
    'unverified',
    'Demonstration sample sourced from public TED-Ed YouTube channel; credentials not independently verified.',
    'not_reviewed',
    'Demonstration catalog sample — informational nutrition overview.',
    'published', false, true, true, '2026-12-09T14:00:00Z'
  ),
  (
    'how-does-your-immune-system-work',
    'How Does Your Immune System Defend Against Infection?',
    'PSRJfaAYkW4',
    'https://www.youtube.com/watch?v=PSRJfaAYkW4',
    'Foundational immunology walkthrough covering innate physical barriers, white blood cell response, antibodies, and immunological memory.',
    'When bacteria or viruses breach physical barriers, the immune system coordinates innate responders and adaptive lymphocytes to neutralize pathogens.',
    array[
      'Follow innate immune leukocytes as they detect and engulf unfamiliar pathogens.',
      'Understand how B cells and T cells mount targeted adaptive responses.',
      'Learn how immunological memory prepares faster protection against future exposures.'
    ],
    'TED-Ed Immunology Series',
    'Educational Animation Publisher',
    'TED-Ed (Public YouTube)',
    'https://www.youtube.com/watch?v=PSRJfaAYkW4',
    (select id from cat where slug = 'infectious-diseases'),
    '5:23',
    'unverified',
    'Demonstration sample linked from public TED-Ed channel; credentials unverified.',
    'not_reviewed',
    'Demonstration catalog sample — foundational science explainer.',
    'published', false, false, true, '2026-12-09T15:00:00Z'
  ),
  (
    'prenatal-health-and-pregnancy-education-overview',
    'Prenatal Education & Maternal Health Guidance Overview',
    'Hgv8jQJHKv8',
    'https://www.youtube.com/watch?v=Hgv8jQJHKv8',
    'Introduction to trimester milestones, prenatal symptom tracking, and preparing informed questions for obstetric care visits.',
    'Expectant mothers benefit from structured, trimester-by-trimester health literacy covering maternal nutrition, fetal development stages, and routine checkups.',
    array[
      'Track key maternal and fetal milestones across trimesters.',
      'Prepare structured questions ahead of scheduled prenatal appointments.',
      'Know when to contact a healthcare professional regarding unexpected symptoms.'
    ],
    'Mayo Clinic Public Channel',
    'Academic Medical Center Public Channel',
    'Mayo Clinic (Public YouTube)',
    'https://www.youtube.com/watch?v=Hgv8jQJHKv8',
    (select id from cat where slug = 'womens-health'),
    '2:12',
    'unverified',
    'Demonstration sample linked from public YouTube channel; credentials unverified in demo mode.',
    'not_reviewed',
    'Demonstration catalog sample — general maternal health literacy.',
    'published', false, false, true, '2026-12-09T16:00:00Z'
  ),
  (
    'pediatric-immunization-schedule-study-guide',
    'Pediatric Immunization Schedule Study Guide (Ages 0–6 Years)',
    'piO71GcUa1s',
    'https://www.youtube.com/watch?v=piO71GcUa1s',
    'Nursing study walkthrough helping medical and nursing students learn early childhood immunization timing from birth to age six.',
    'Designed primarily as an educational study aid for nursing and medical students reviewing pediatric immunization intervals.',
    array[
      'Review age-grouped childhood vaccination intervals studied in nursing curricula.',
      'Understand why multi-dose series are spaced across early developmental windows.',
      'Verify local national immunization schedules directly with a licensed pediatrician.'
    ],
    'RegisteredNurseRN Educational Channel',
    'Nursing Education Content Creator',
    'RegisteredNurseRN (Public YouTube)',
    'https://www.youtube.com/watch?v=piO71GcUa1s',
    (select id from cat where slug = 'child-health'),
    '11:08',
    'unverified',
    'Demonstration sample linked from public nursing education channel; creator licensure has not been independently verified by HealthTube.',
    'pending_review',
    'Demonstration catalog sample marked pending review; users should consult official national immunization schedules.',
    'published', false, false, true, '2026-12-09T17:00:00Z'
  ),
  (
    'the-benefits-of-a-good-nights-sleep',
    'The Benefits of Restorative Sleep in Preventive Health',
    'gedoSfZvBgE',
    'https://www.youtube.com/watch?v=gedoSfZvBgE',
    'Explores how sleep consolidates memory, supports metabolic and immune balance, and lowers chronic disease risk over time.',
    'Restorative sleep is a cornerstone of preventive medicine alongside nutrition and physical activity.',
    array[
      'Learn how sleep stages support neural restoration and memory consolidation.',
      'Understand links between chronic sleep debt, hormonal stress markers, and immune resilience.',
      'Adopt practical sleep hygiene habits such as consistent wake times and reduced late screen exposure.'
    ],
    'TED-Ed Preventive Health Series',
    'Educational Animation Publisher',
    'TED-Ed (Public YouTube)',
    'https://www.youtube.com/watch?v=gedoSfZvBgE',
    (select id from cat where slug = 'preventive-medicine'),
    '5:45',
    'unverified',
    'Demonstration sample linked from TED-Ed public YouTube library; credentials unverified.',
    'not_reviewed',
    'Demonstration catalog sample — general preventive health education.',
    'published', false, false, true, '2026-12-10T05:30:00Z'
  ),
  (
    'sleep-longevity-preventive-draft',
    'Sleep & Chronic Disease Prevention (Editorial Queue Sample)',
    '7NfTsbcdVao',
    'https://www.youtube.com/watch?v=7NfTsbcdVao',
    'Queued educational talk awaiting editorial verification before public listing — hidden from anonymous visitors by Supabase RLS.',
    'Demonstrates Row Level Security: only authenticated administrators can view, review, and publish under_review or draft items.',
    array[
      'Demonstrates non-public under_review queue protected by PostgreSQL Row Level Security.'
    ],
    'Public Sleep Medicine Talk',
    'Public YouTube Speaker',
    'YouTube Health Talk',
    'https://www.youtube.com/watch?v=7NfTsbcdVao',
    (select id from cat where slug = 'preventive-medicine'),
    '8:10',
    'unverified',
    'Awaiting credential verification in Admin Curation Studio.',
    'pending_review',
    'Queued in under_review status to verify RLS blocks public read of unpublished content.',
    'under_review', false, false, true, '2026-12-10T06:00:00Z'
  )
on conflict (slug) do update set
  title = excluded.title,
  youtube_video_id = excluded.youtube_video_id,
  short_description = excluded.short_description,
  detailed_summary = excluded.detailed_summary,
  status = excluded.status,
  is_featured = excluded.is_featured,
  is_trending = excluded.is_trending;
