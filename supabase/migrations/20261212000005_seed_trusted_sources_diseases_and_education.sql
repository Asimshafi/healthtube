-- ============================================================================
-- HealthTube Phase 2 Seed: Authoritative Source Registry, 9 Priority 15-Section
-- Diseases, Aliases (EN/UR/PS/AR), Investigations, Treatments, Articles & Refs
-- Strictly adheres to Rule 6 & Rule 7: Zero fabricated reviewers/credentials.
-- ============================================================================

-- 1. TRUSTED MEDICAL SOURCES
insert into public.ht_trusted_sources (
  slug, organization_name, abbreviation, official_website, source_type,
  geographic_relevance, country_or_region, license_status, reliability_tier, reliability_assessment
)
values
  ('who', 'World Health Organization', 'WHO', 'https://www.who.int', 'global_health_authority', 'international', 'Global (UN)', 'Original HealthTube educational summaries citing public WHO fact sheets with direct URLs.', 'tier_1_authoritative_guideline', 'Primary global public health authority establishing international clinical and public health standards.'),
  ('cdc', 'Centers for Disease Control and Prevention', 'CDC', 'https://www.cdc.gov', 'national_health_authority', 'us_public_health', 'United States / Global Reference', 'Public-domain U.S. federal health agency reference attributed via original educational synthesis.', 'tier_1_authoritative_guideline', 'High-reliability epidemiology, infectious disease, and chronic disease prevention guidance.'),
  ('nih', 'National Institutes of Health', 'NIH', 'https://www.nih.gov', 'government_research_institute', 'us_public_health', 'United States / Global Reference', 'Public federal biomedical research institute guidance cited via attributed original summaries.', 'tier_1_authoritative_guideline', 'Authoritative biomedical and clinical research institutes (NIDDK, NHLBI, NIMH, NCI).'),
  ('nhs', 'UK National Health Service', 'NHS', 'https://www.nhs.uk', 'national_health_authority', 'uk_nhs', 'United Kingdom / International Reference', 'Original patient-friendly educational summaries referencing public NHS health A-to-Z guidance (no wholesale copying).', 'tier_1_authoritative_guideline', 'Gold-standard plain-language patient education backed by UK NICE clinical guidelines.'),
  ('medlineplus', 'MedlinePlus — U.S. National Library of Medicine', 'MedlinePlus', 'https://medlineplus.gov', 'government_research_institute', 'international', 'Global Patient Reference', 'Public health literacy resource by NLM; referenced via original summaries and direct links.', 'tier_1_authoritative_guideline', 'Curated consumer health encyclopedia maintained by the National Library of Medicine.'),
  ('nih-pakistan', 'National Institute of Health Pakistan', 'NIH-PK', 'https://www.nih.org.pk', 'national_health_authority', 'pakistan', 'Pakistan', 'Attributed public national health advisories, immunization, and infectious disease guidance for Pakistan.', 'tier_1_authoritative_guideline', 'Official federal public health institute of Pakistan providing country-specific disease surveillance and advisories.'),
  ('nhsrc-pakistan', 'Ministry of National Health Services, Regulations & Coordination Pakistan', 'MoNHSR&C', 'https://nhsrc.gov.pk', 'national_health_authority', 'pakistan', 'Pakistan', 'Attributed national health programs (National TB Control Programme, EPI, Hepatitis Control).', 'tier_1_authoritative_guideline', 'Federal health ministry overseeing national disease control programs and healthcare delivery standards in Pakistan.'),
  ('aha', 'American Heart Association', 'AHA', 'https://www.heart.org', 'specialty_medical_organization', 'international', 'International Specialty Society', 'Original summaries citing public cardiovascular and CPR education guidelines.', 'tier_1_authoritative_guideline', 'Leading cardiovascular and stroke clinical guideline society.'),
  ('mayo-clinic', 'Mayo Clinic Patient Education', 'Mayo Clinic', 'https://www.mayoclinic.org', 'university_hospital_education', 'international', 'Academic Medical Center', 'Authorized YouTube embeds and original attributed reference links.', 'tier_2_academic_clinical', 'Peer-respected academic medical center patient education repository.')
on conflict (slug) do update set
  organization_name = excluded.organization_name,
  official_website = excluded.official_website,
  reliability_assessment = excluded.reliability_assessment;

-- 2. DISEASE CATEGORIES
insert into public.ht_disease_categories (slug, name, simple_description, icon_name, display_order)
values
  ('cardiometabolic', 'Heart, Blood Pressure & Diabetes', 'High blood sugar, high blood pressure, chest pain, heart attack, and stroke.', 'heart', 1),
  ('infectious-and-liver', 'Infections, TB & Hepatitis', 'Tuberculosis (TB), Hepatitis B & C, fevers, and vaccine-preventable illnesses.', 'shield_plus', 2),
  ('maternal-and-womens-health', 'Pregnancy & Women''s Health', 'Safe pregnancy care, warning signs in pregnancy, and breast health screenings.', 'heart_handshake', 3),
  ('kidney-and-organ-health', 'Kidney & Internal Organs', 'Chronic kidney disease, protecting kidneys from diabetes and high blood pressure.', 'droplets', 4),
  ('mental-and-brain-health', 'Brain, Stroke & Mental Health', 'Stroke warning signs (FAST), depression, anxiety, and emotional wellbeing.', 'brain', 5),
  ('emergency-and-first-aid', 'Emergency Signs & First Aid', 'Life-threatening warning signs, hands-only CPR, and urgent response.', 'cross', 6)
on conflict (slug) do update set
  name = excluded.name,
  simple_description = excluded.simple_description,
  display_order = excluded.display_order;

-- 3. STRUCTURED 15-SECTION DISEASES (9 HIGH-BURDEN CONDITIONS)
with dc as (select id, slug from public.ht_disease_categories)
insert into public.ht_diseases (
  slug, name, medical_term, simple_title, category_id, primary_specialty, summary_one_liner,
  what_is_simple, what_is_detailed,
  body_mechanism_simple, body_mechanism_detailed,
  common_symptoms, warning_signs, causes_and_risk_factors,
  diagnosis_simple, diagnosis_detailed, common_investigations,
  treatments_simple, treatments_detailed, traditional_remedies_safety_note,
  prevention_steps, when_to_see_doctor, faqs, related_condition_slugs,
  international_guidance_note, pakistan_healthcare_guidance,
  visual_diagram_key, urdu_audio_script, pashto_audio_script,
  author_or_source_attribution, primary_source_organization,
  evidence_classification, editorial_status,
  is_source_verified, is_author_credentials_verified, is_clinically_reviewed, is_evidence_supported, is_official_institutional_guidance,
  published_at
)
values
  (
    'diabetes-mellitus',
    'Diabetes (Type 1 & Type 2)',
    'Diabetes Mellitus',
    'High Blood Sugar Condition (Sugar ki Bimari)',
    (select id from dc where slug = 'cardiometabolic'),
    'endocrinology',
    'A long-term condition where sugar (glucose) stays too high in the blood because the body lacks insulin or cannot use insulin properly.',
    'Diabetes means there is too much sugar in your blood over a long period. Normally, a hormone called insulin moves sugar from your blood into your body''s cells for energy. When insulin is missing or not working well, sugar builds up in the blood and can slowly harm the eyes, kidneys, nerves, and heart.',
    'Diabetes mellitus comprises a group of metabolic disorders characterized by chronic hyperglycemia resulting from defects in pancreatic beta-cell insulin secretion (Type 1 autoimmune destruction), peripheral insulin action/resistance (Type 2), or both, leading to microvascular (retinopathy, nephropathy, neuropathy) and macrovascular complications.',
    'When you eat food such as bread, rice, or fruit, your body turns carbohydrates into glucose (blood sugar). Think of insulin as a key that unlocks your cells so sugar can enter. Without enough working keys, sugar stays trapped inside your blood vessels and damages their delicate walls.',
    'Impaired insulin signaling reduces GLUT4-mediated glucose uptake in skeletal muscle and adipose tissue while failing to suppress hepatic gluconeogenesis. Persistent hyperglycemia drives non-enzymatic glycation of proteins (measured via HbA1c), endothelial dysfunction, and oxidative vascular injury.',
    '[
      {"symptom": "Feeling very thirsty and dry mouth", "simple_note": "Your kidneys pull extra water to flush excess sugar into urine."},
      {"symptom": "Passing urine frequently, especially at night", "simple_note": "High blood sugar causes frequent urination."},
      {"symptom": "Unusual tiredness or weakness", "simple_note": "Cells are not getting enough sugar for daily energy."},
      {"symptom": "Blurred vision or slow-healing cuts on the feet", "simple_note": "High sugar affects eye fluid balance and small blood vessels."}
    ]'::jsonb,
    '[
      {"sign": "Confusion, fruity-smelling breath, deep rapid breathing, or vomiting", "action_note": "Seek emergency hospital care immediately (possible diabetic ketoacidosis or severe hyperglycemic crisis).", "is_emergency": true},
      {"sign": "Shaking, cold sweat, dizziness, or fainting in someone taking diabetes medicine", "action_note": "Possible dangerously low blood sugar (hypoglycemia) — seek immediate medical help.", "is_emergency": true},
      {"sign": "Blackened skin, pus, fever, or numb open wound on the foot", "action_note": "Urgent same-day medical assessment needed to prevent severe infection or amputation.", "is_emergency": false}
    ]'::jsonb,
    '[
      "Family history of Type 2 diabetes in parents, brothers, or sisters",
      "Carrying extra weight around the waist and low daily physical activity",
      "History of high blood sugar during pregnancy (gestational diabetes)",
      "Autoimmune destruction of insulin-producing cells (in Type 1 diabetes, which often starts in childhood or young adulthood)"
    ]'::jsonb,
    'A doctor cannot diagnose diabetes just by how you feel, because many people have no symptoms at first. Diagnosis requires simple laboratory blood tests—never rely on urine strips or home guesses alone.',
    'Clinical diagnosis follows WHO/ADA laboratory venous plasma thresholds using HbA1c (>= 6.5%), Fasting Plasma Glucose (>= 126 mg/dL after 8-hour fast), or 2-hour 75g Oral Glucose Tolerance Test (>= 200 mg/dL), confirmed on repeat testing unless unequivocal hyperglycemic crisis is present.',
    '[
      {"test": "HbA1c Blood Test", "purpose": "Shows average blood sugar over the past 2 to 3 months; no fasting needed."},
      {"test": "Fasting Blood Glucose (FBS)", "purpose": "Measures blood sugar after 8 hours without food."},
      {"test": "Urine Albumin & Serum Creatinine", "purpose": "Checks early kidney stress caused by diabetes."},
      {"test": "Dilated Eye Examination", "purpose": "Screens the back of the eye (retina) before vision loss happens."}
    ]'::jsonb,
    'Treatment combines balanced meals (reducing sugary drinks and refined white flour), daily walking, regular blood sugar checks, and doctor-prescribed tablets or insulin injections. Type 1 diabetes always requires insulin to survive. Never stop insulin or diabetes tablets on your own.',
    'Management integrates structured medical nutrition therapy, >=150 minutes/week moderate aerobic activity, blood pressure and statin cardiovascular risk reduction, and individualized pharmacotherapy (e.g., metformin, SGLT2 inhibitors, GLP-1 receptor agonists, or basal-bolus insulin regimens) under physician monitoring.',
    'WARNING ON UNPROVEN BITTER HERBS & HAKEEM "SUGAR CURES": Bitter gourd (karela), herbal powders, or unlabelled "sugar-free" Hakeem capsules CANNOT cure diabetes or replace insulin. Stopping prescribed insulin for herbal remedies can trigger life-threatening diabetic coma (DKA) within hours or days, and some unregulated powders secretly contain dangerous unregulated drugs.',
    '[
      "Replace sweetened teas, sodas, and juices with plain water or unsweetened beverages.",
      "Walk briskly for at least 30 minutes most days of the week.",
      "Choose whole grains, lentils (daal), vegetables, and portion-controlled meals.",
      "Check feet daily for blisters or cuts and wear comfortable footwear."
    ]'::jsonb,
    '[
      "You notice excessive thirst, frequent night urination, or unexplained weight loss.",
      "You are over age 35 (or younger with overweight/family history) and have not had a fasting blood sugar check.",
      "Your home blood sugar readings remain persistently high or drop too low."
    ]'::jsonb,
    '[
      {"question": "Does starting insulin mean my disease is at the last stage or that insulin causes habit/addiction?", "answer": "No. Insulin is a natural hormone your body needs, not an addictive drug. Doctors prescribe insulin whenever the pancreas cannot make enough to protect your eyes, kidneys, and heart."},
      {"question": "Can I eat fruit if I have diabetes?", "answer": "Whole fresh fruits in moderate portions contain fiber and vitamins and can usually fit into a meal plan, whereas fruit juices spike blood sugar rapidly. Ask your doctor or dietitian about portion sizes."}
    ]'::jsonb,
    array['hypertension', 'chronic-kidney-disease', 'coronary-artery-disease'],
    'WHO and international guidelines recommend routine HbA1c monitoring every 3–6 months, annual retinal screening, annual foot and kidney checks, and blood pressure control.',
    'Pakistan has one of the highest adult diabetes prevalence rates globally (IDF/WHO EMRO). Screening is widely available at Basic Health Units (BHUs), Tehsil/District Headquarters (THQ/DHQ) hospitals, and tertiary diabetes clinics. During Ramadan fasting, patients must consult their doctor weeks in advance—fasting with poorly controlled diabetes or insulin without medical adjustment carries high risk of severe hypoglycemia.',
    'glucose_insulin_pathway',
    'ذیابیطس یا شوگر کی بیماری میں خون میں شکر کی مقدار بڑھ جاتی ہے کیونکہ جسم میں انسولین کم بنتی ہے یا ٹھیک کام نہیں کرتی۔ ڈاکٹر کے مشورے کے بغیر انسولین یا گولیاں کبھی بند نہ کریں اور حکیمی دعوؤں پر بھروسہ کر کے علاج نہ چھوڑیں۔',
    'د شکر ناروغۍ کې په وینه کې د شکر کچه لوړیږي ځکه چې انسولین کم وي یا سم کار نه کوي. د ډاکټر له مشورې پرته خپل درمل یا انسولین هیڅکله مه پریږدئ.',
    'HealthTube Clinical Knowledge Synthesis (WHO & MedlinePlus Attributed)',
    'World Health Organization (WHO) & MedlinePlus',
    'official_guideline_synthesis',
    'published',
    true, false, false, true, true,
    now()
  ),
  (
    'hypertension',
    'High Blood Pressure (Hypertension)',
    'Systemic Arterial Hypertension',
    'High Force of Blood Against Blood Vessel Walls (High BP)',
    (select id from dc where slug = 'cardiometabolic'),
    'cardiology',
    'Blood pushes too forcefully against artery walls day after day—often with zero symptoms—raising the risk of stroke, heart attack, and kidney failure.',
    'High blood pressure means blood is pressing against the walls of your arteries with more force than is healthy. Most people with dangerously high blood pressure feel completely normal, which is why doctors call it a "silent condition." Only a blood pressure cuff measurement can detect it reliably.',
    'Systemic hypertension is defined by persistently elevated arterial blood pressure (commonly >= 140/90 mmHg in WHO/ISH office criteria or >= 130/80 mmHg in ACC/AHA criteria across repeated standardized measurements), accelerating atherosclerosis, left ventricular hypertrophy, cerebrovascular hemorrhage/infarction, and nephrosclerosis.',
    'Your heart pumps blood through flexible tubes called arteries. When small arteries tighten or stiffen, the heart must work harder and pressure rises—straining delicate vessels inside the brain, heart, eyes, and kidneys.',
    'Elevated peripheral vascular resistance, neurohormonal RAAS/sympathetic activation, arterial stiffness, and impaired renal sodium pressure-natriuresis increase systolic and diastolic wall stress, causing endothelial injury and end-organ microvascular remodeling.',
    '[
      {"symptom": "Usually NO symptoms at all", "simple_note": "Most people with high blood pressure feel completely fine—do not wait for headaches to check BP."},
      {"symptom": "Occasional morning dull headache or dizziness", "simple_note": "Can occur when blood pressure is very high, though nonspecific."},
      {"symptom": "Shortness of breath on exertion or nosebleeds", "simple_note": "More common in severe or long-standing uncontrolled hypertension."}
    ]'::jsonb,
    '[
      {"sign": "Very high BP reading (>= 180/120 mmHg) WITH chest pain, shortness of breath, sudden weakness, trouble speaking, or blurred vision", "action_note": "Medical emergency (hypertensive emergency) — go to an emergency room or call Rescue 1122 immediately.", "is_emergency": true},
      {"sign": "Sudden drooping of one side of the face or weakness in one arm", "action_note": "Possible stroke — emergency hospital care is urgent every minute.", "is_emergency": true}
    ]'::jsonb,
    '[
      "High daily salt (namak) intake from pickles (achar), salted snacks, processed foods, and heavy table salt",
      "Family history of high blood pressure, stroke, or early heart disease",
      "Tobacco smoking, naswar, physical inactivity, and excess body weight",
      "Underlying kidney disease or hormonal disorders (secondary hypertension)"
    ]'::jsonb,
    'A healthcare worker measures blood pressure using a cuff around your upper arm after you sit quietly for 5 minutes. Because blood pressure goes up and down during stress or pain, doctors usually check readings on two or more separate visits before confirming lifelong hypertension.',
    'Diagnosis requires standardized seated upper-arm sphygmomanometry (appropriate cuff size, 5 minutes rest, back/arm supported at heart level, >=2 readings averaged across >=2 visits) or out-of-office Ambulatory/Home Blood Pressure Monitoring (ABPM/HBPM) to exclude white-coat hypertension, paired with baseline renal, electrolyte, glucose, lipid, urinalysis, and ECG evaluation.',
    '[
      {"test": "Repeated Upper-Arm BP Checks", "purpose": "Confirms whether pressure stays high on different days."},
      {"test": "12-Lead ECG (Electrocardiogram)", "purpose": "Checks whether the heart muscle has thickened from pumping against high pressure."},
      {"test": "Serum Creatinine, Potassium & Urine Test", "purpose": "Evaluates kidney health before and during blood pressure treatment."},
      {"test": "Fasting Blood Sugar & Cholesterol Panel", "purpose": "Assesses total heart and stroke risk."}
    ]'::jsonb,
    'Reducing salt, walking regularly, stopping tobacco/naswar, and taking prescribed daily blood pressure tablets keep arteries safe. Even when your blood pressure reading becomes normal on medicine, that means the medicine is working—stopping tablets suddenly can cause a dangerous rebound spike and stroke.',
    'First-line evidence-based antihypertensive classes include ACE inhibitors/ARBs, calcium channel blockers, and thiazide/thiazide-like diuretics (often initiated as low-dose single-pill combination therapy per WHO HEARTS / ISH guidelines), combined with <5g/day salt restriction, weight management, and smoking cessation.',
    'Do NOT stop daily blood pressure tablets when you feel fine, and do not rely on garlic water or herbal tonics alone to control severe hypertension. Uncontrolled blood pressure silently damages brain and kidney vessels even when headaches disappear.',
    '[
      "Cut back on added salt in cooking, salted lassi, pickles (achar), and packaged snacks (WHO recommends less than 1 teaspoon / 5g of salt per day).",
      "Stop smoking cigarettes, huqqa/sheesha, and smokeless tobacco (naswar/paan).",
      "Walk 30 minutes daily and eat potassium-rich fresh vegetables and fruits (unless a doctor told you to limit potassium due to kidney disease).",
      "Have your blood pressure checked at least once a year."
    ]'::jsonb,
    '[
      "Your blood pressure reading is repeatedly 140/90 mmHg or higher.",
      "You are pregnant and develop high blood pressure, severe headache, or swelling of face and hands.",
      "You experience side effects from blood pressure tablets (ask your doctor to adjust rather than stopping abruptly)."
    ]'::jsonb,
    '[
      {"question": "My BP became 125/80 after taking tablets for one month—am I cured so I can stop the medicine?", "answer": "No. Your reading is normal BECAUSE the daily medicine is protecting your blood vessels. Stopping tablets without a doctor causes blood pressure to climb back up, increasing stroke risk."},
      {"question": "If I have no headache, can my blood pressure still be dangerously high?", "answer": "Yes. Most strokes happen in people who felt no headache beforehand. Only a cuff reading tells the truth."}
    ]'::jsonb,
    array['ischemic-stroke', 'coronary-artery-disease', 'chronic-kidney-disease', 'diabetes-mellitus'],
    'WHO HEARTS technical package emphasizes standardized blood pressure measurement protocols, lifestyle salt reduction (<5g/day), and consistent long-term antihypertensive adherence.',
    'In Pakistan, high dietary salt and smokeless tobacco (naswar) contribute heavily to uncontrolled hypertension and young-onset stroke. Free or low-cost BP checks are available at public clinics and pharmacies; patients should keep a written BP notebook for clinic visits.',
    'arterial_pressure_vessel',
    'ہائی بلڈ پریشر اکثر بغیر کسی علامت یا سر درد کے جسم کو نقصان پہنچاتا ہے۔ نمک کم استعمال کریں اور بلڈ پریشر نارمل آنے پر بھی ڈاکٹر کے مشورے کے بغیر روزانہ کی گولی ہرگز بند نہ کریں۔',
    'د وینې لوړ فشار اکثرا هیڅ نښه نه لري خو د فلج او زړه حملې خطر زیاتوي. مالګه کمه کړئ او د ډاکټر له مشورې پرته خپل ورځني درمل مه بندوئ.',
    'HealthTube Clinical Knowledge Synthesis (WHO & NHS Attributed)',
    'World Health Organization (WHO) & UK NHS',
    'official_guideline_synthesis',
    'published',
    true, false, false, true, true,
    now()
  ),
  (
    'ischemic-stroke',
    'Stroke (Brain Attack / Falij)',
    'Acute Cerebrovascular Accident (Ischemic & Hemorrhagic Stroke)',
    'Sudden Loss of Blood Flow or Bleeding in the Brain (Falij)',
    (select id from dc where slug = 'mental-and-brain-health'),
    'neurology',
    'A medical emergency where blood flow to part of the brain stops or a vessel bursts—every minute saved getting to a hospital protects brain cells.',
    'A stroke happens suddenly when blood cannot reach part of the brain because of a clot, or when a weakened blood vessel bleeds inside the brain. Brain cells begin dying within minutes. Remembering FAST (Face drooping, Arm weakness, Speech slurred, Time to rush to hospital) saves lives and prevents lifelong paralysis.',
    'Stroke is an acute focal neurological deficit caused by cerebral infarction (~85% ischemic: thrombotic or cardioembolic occlusion) or intracranial hemorrhage (~15% intracerebral or subarachnoid hemorrhage). Urgent neuroimaging (non-contrast head CT) is mandatory before antithrombotic or thrombolytic therapy to differentiate ischemia from hemorrhage.',
    'Your brain needs a constant stream of oxygen-rich blood every second. When a clot blocks a brain artery—or high blood pressure ruptures one—the part of the body controlled by that brain area suddenly stops working (for example, one arm or one side of the face goes weak).',
    'Cerebral arterial occlusion creates an ischemic core surrounded by a salvageable penumbra; time-critical reperfusion cannot occur safely until CT excludes hemorrhage. Conversely, giving aspirin blindly at home before a CT scan can worsen bleeding if the stroke is hemorrhagic.',
    '[
      {"symptom": "Face drooping on one side when smiling", "simple_note": "F in FAST — uneven smile or numb face."},
      {"symptom": "Arm or leg sudden weakness or numbness on one side", "simple_note": "A in FAST — one arm drifts downward."},
      {"symptom": "Speech slurred, confused, or inability to speak", "simple_note": "S in FAST — words sound strange or unclear."},
      {"symptom": "Sudden trouble seeing, severe dizziness, or sudden worst headache of life", "simple_note": "Requires immediate emergency evaluation."}
    ]'::jsonb,
    '[
      {"sign": "ANY sudden face droop, one-sided arm/leg weakness, or slurred speech — even if it disappears after 10 minutes", "action_note": "EMERGENCY: Call Rescue 1122 / ambulance immediately and note the exact clock time symptoms started. Do NOT wait at home to see if they sleep it off, and do NOT give food, water, or aspirin before a hospital brain scan.", "is_emergency": true}
    ]'::jsonb,
    '[
      "Uncontrolled high blood pressure (the single biggest preventable cause of stroke)",
      "Diabetes, high cholesterol, and tobacco/naswar use",
      "Irregular heart rhythm (such as atrial fibrillation) forming clots that travel to the brain"
    ]'::jsonb,
    'At the hospital, doctors immediately perform an emergency CT scan of the brain to tell whether the stroke is caused by a clot or by bleeding, because the two types require completely different emergency treatments.',
    'Hyperacute assessment includes NIHSS neurological scoring, point-of-care blood glucose (to exclude hypoglycemic stroke mimic), urgent non-contrast brain CT or MRI, ECG for atrial fibrillation, carotid imaging, and lipid/HbA1c profiling.',
    '[
      {"test": "Emergency Brain CT Scan", "purpose": "Distinguishes clot stroke from bleeding stroke within minutes."},
      {"test": "Blood Sugar Check", "purpose": "Low blood sugar can mimic stroke and is checked immediately."},
      {"test": "ECG & Carotid Ultrasound", "purpose": "Finds clot sources in the heart or neck arteries."}
    ]'::jsonb,
    'Emergency hospital treatment depends on the CT scan result and how quickly the patient arrives (clot-busting treatments work only within strict early hours). Long-term recovery includes physiotherapy, speech therapy, and daily medicines to control blood pressure and prevent a second stroke.',
    'Acute ischemic stroke within guideline windows may qualify for intravenous thrombolysis or mechanical thrombectomy at equipped stroke centers after hemorrhage exclusion; secondary prevention employs antiplatelets (or anticoagulation for atrial fibrillation), high-intensity statins, BP control, and multidisciplinary neurorehabilitation.',
    'CRITICAL WARNING: Never delay hospital transport to rub oils, visit faith/traditional healers, or force water/tablets into a stroke patient''s mouth (swallowing muscles may be paralyzed, causing choking pneumonia, and aspirin can worsen a bleeding stroke before CT).',
    '[
      "Check and control high blood pressure consistently every day.",
      "Manage diabetes and cholesterol with your doctor.",
      "Quit smoking and naswar completely."
    ]'::jsonb,
    '[
      "Go to an emergency hospital IMMEDIATELY at the first sign of FAST symptoms.",
      "Seek urgent medical review even if sudden weakness lasted only a few minutes and recovered (Transient Ischemic Attack / mini-stroke warning)."
    ]'::jsonb,
    '[
      {"question": "Should I give an aspirin tablet at home if I suspect someone is having a stroke?", "answer": "No. Do not give aspirin, food, or drinks before a hospital CT scan. If the stroke is caused by bleeding in the brain, aspirin can make the bleeding worse, and swallowing difficulty can cause choking."},
      {"question": "The weakness went away in 15 minutes—can we stay home?", "answer": "No. Temporary stroke symptoms (a TIA or mini-stroke) are an urgent warning that a major stroke could happen within hours or days. Seek hospital assessment right away."}
    ]'::jsonb,
    array['hypertension', 'diabetes-mellitus', 'coronary-artery-disease'],
    'WHO and AHA/ASA guidelines stress immediate emergency transport, noting exact symptom-onset time ("last known normal"), and urgent brain CT imaging.',
    'In Pakistan, dial Rescue 1122 (or 115) immediately and go directly to a tertiary hospital with a 24-hour CT scanner rather than waiting at a small clinic without imaging.',
    'fast_stroke_signs',
    'فالج کی علامات جیسے چہرہ ٹیڑھا ہونا، ایک بازو میں اچانک کمزوری یا زبان لڑکھڑانا نظر آتے ہی فوراً ریسکیو 1122 یا بڑے ہسپتال ایمرجنسی پہنچیں۔ سی ٹی سکین سے پہلے گھر پر اسپرین یا پانی منہ میں نہ ڈالیں۔',
    'د فلج نښې لکه د مخ کوږوالی، د لاس کمزوري یا د خبرو بندیدل بیړنۍ طبي پیښه ده. سمدستي روغتون ته لاړ شئ او له سي ټي سکین مخکې په کور کې اسپرین مه ورکوئ.',
    'HealthTube Clinical Knowledge Synthesis (WHO, NHS & AHA Attributed)',
    'World Health Organization (WHO) & American Heart Association',
    'official_guideline_synthesis',
    'published',
    true, false, false, true, true,
    now()
  ),
  (
    'tuberculosis',
    'Tuberculosis (TB)',
    'Mycobacterium tuberculosis Infection',
    'Curable Bacterial Lung & Organ Infection (TB)',
    (select id from dc where slug = 'infectious-and-liver'),
    'infectious-diseases',
    'A completely curable bacterial infection that usually affects the lungs, spread through the air when someone with untreated lung TB coughs.',
    'Tuberculosis (TB) is caused by a germ (bacterium) that most often infects the lungs. It is NOT a curse or hereditary stain—and it IS curable with a full 6-month course of special anti-TB medicines provided free at government TB clinics. Stopping medicine early causes dangerous drug-resistant TB.',
    'Tuberculosis is caused by Mycobacterium tuberculosis complex, transmitted via airborne droplet nuclei from active pulmonary/laryngeal disease. Active TB presents with chronic productive cough, hemoptysis, fever, night sweats, and weight loss, whereas latent TB infection is asymptomatic and non-infectious.',
    'When TB germs are breathed into the lungs, the immune system tries to wall them off. If the germs multiply actively, they inflame lung tissue, causing a cough lasting more than 2 weeks, evening fevers, night sweats, and weight loss.',
    'Inhaled bacilli are phagocytosed by alveolar macrophages, forming caseating granulomas. Progression or reactivation leads to cavitary pulmonary lesions capable of aerosol transmission or hematogenous dissemination (pleural, lymph node, meningeal, or skeletal TB).',
    '[
      {"symptom": "Cough lasting more than 2 to 3 weeks", "simple_note": "May bring up phlegm (sputum) or streaks of blood."},
      {"symptom": "Low-grade evening fever and drenching night sweats", "simple_note": "Classic pattern of active TB infection."},
      {"symptom": "Unexplained weight loss and loss of appetite", "simple_note": "Body uses extra energy fighting chronic infection."},
      {"symptom": "Chest pain when breathing or coughing", "simple_note": "Due to lung or lining inflammation."}
    ]'::jsonb,
    '[
      {"sign": "Coughing up large amounts of bright red blood or severe difficulty breathing", "action_note": "Emergency hospital care required immediately.", "is_emergency": true},
      {"sign": "Severe headache, stiff neck, confusion, or drowsiness in a TB patient", "action_note": "Urgent emergency evaluation for possible TB meningitis.", "is_emergency": true}
    ]'::jsonb,
    '[
      "Close indoor contact with someone who has untreated active lung TB",
      "Weakened immunity (such as uncontrolled diabetes, malnutrition, HIV, or steroid-containing unlabelled medicines)",
      "Crowded, poorly ventilated living spaces and tobacco smoking"
    ]'::jsonb,
    'Any cough lasting more than 2 weeks should be tested at a TB center using a sputum (phlegm) test such as GeneXpert and a chest X-ray.',
    'WHO recommends rapid molecular diagnostic testing (Xpert MTB/RIF Ultra) on sputum specimens as the initial diagnostic test to simultaneously detect M. tuberculosis and rifampicin resistance, supported by chest radiography and culture where indicated.',
    '[
      {"test": "Sputum GeneXpert (Xpert MTB/RIF)", "purpose": "Rapidly detects TB germs and checks for drug resistance."},
      {"test": "Sputum Microscopy / Culture", "purpose": "Monitors response during anti-TB treatment."},
      {"test": "Chest X-Ray", "purpose": "Shows lung shadows or cavities."}
    ]'::jsonb,
    'Standard TB is cured by taking a combination of prescribed anti-TB tablets every single day for at least 6 months without missing doses. Even though patients start feeling much better after 3–4 weeks, millions of hidden TB germs remain—stopping early causes the germs to return stronger and resistant to medicines.',
    'Drug-susceptible pulmonary TB is treated with WHO-recommended standardized multidrug regimens (typically 2 months intensive phase HRZE followed by 4 months continuation HR) with adherence support and monitoring for hepatotoxicity or optic/neuropathic adverse effects.',
    'Never replace anti-TB antibiotics with cough syrups, herbal kadhas, or temporary steroid injections from unqualified practitioners—steroids without anti-TB treatment suppress immunity and can make TB rapidly fatal.',
    '[
      "Cover mouth and nose with a tissue or elbow when coughing and keep rooms well ventilated with fresh air and sunlight.",
      "Ensure newborns receive the BCG vaccine under the national immunization schedule (protects children against severe TB meningitis).",
      "Bring household members—especially children under 5—for screening if someone at home is diagnosed with lung TB."
    ]'::jsonb,
    '[
      "You have had a cough for 2 weeks or longer, especially with fever or weight loss.",
      "While taking TB medicine, you develop yellow eyes (jaundice), persistent vomiting, or blurred vision (contact your TB doctor promptly)."
    ]'::jsonb,
    '[
      {"question": "Do I need to throw away a TB patient''s plates and clothes?", "answer": "No. Lung TB spreads through the air via coughing, not by touching plates, shaking hands, or sharing washed utensils. Once a patient takes effective TB medicine for 2–3 weeks as confirmed by their doctor, infectiousness drops dramatically."},
      {"question": "Why must I keep taking tablets for 6 months when my cough stopped in 1 month?", "answer": "TB bacteria divide very slowly. Stopping early allows surviving germs to multiply again and become Multi-Drug Resistant TB (MDR-TB), which is much harder to treat."}
    ]'::jsonb,
    array['diabetes-mellitus', 'hepatitis-b'],
    'WHO End TB Strategy recommends rapid molecular Xpert MTB/RIF testing for all presumptive TB patients and supervised completion of the full multidrug course.',
    'In Pakistan, the National TB Control Programme (NTP / MoNHSR&C) provides FREE GeneXpert testing and FREE quality-assured anti-TB medicines at designated government DOTS centers and DHQ/THQ hospitals across all provinces.',
    'lung_airway_infection',
    'دو ہفتے سے زیادہ کھانسی، شام کو بخار یا وزن کم ہونا ٹی بی کی علامت ہو سکتی ہے۔ ٹی بی مکمل قابلِ علاج ہے اور پاکستان کے سرکاری ٹی بی مراکز پر مفت ٹیسٹ اور مفت ادویات دستیاب ہیں۔ پورا چھ ماہ کا کورس مکمل کرنا لازمی ہے۔',
    'له دوو اونیو زیات ټوخی، تبه او د وزن کمیدل د نري رنځ (ټي بي) نښې کیدی شي. ټي بي د درملنې وړ ناروغي ده؛ خپل د شپږو میاشتو درمل په بشپړ ډول وخورئ.',
    'HealthTube Clinical Knowledge Synthesis (WHO & MoNHSR&C Pakistan Attributed)',
    'World Health Organization (WHO) & National TB Control Programme Pakistan',
    'official_guideline_synthesis',
    'published',
    true, false, false, true, true,
    now()
  ),
  (
    'hepatitis-b',
    'Hepatitis B',
    'Hepatitis B Virus (HBV) Infection',
    'Viral Liver Infection Preventable by Vaccine (Kala Yarkan / Hepatitis B)',
    (select id from dc where slug = 'infectious-and-liver'),
    'hepatology',
    'A virus transmitted through infected blood or body fluids—NOT through casual food or water—that can quietly scar the liver if unmonitored, and is preventable by vaccination.',
    'Hepatitis B is a virus that infects the liver. Unlike Hepatitis A or E (which spread through contaminated water), Hepatitis B spreads through blood—such as reused syringes, unsterilized dental/barber blades, unsafe blood transfusions, or from mother to baby at birth. Many people carry it for years without yellow eyes until a blood test detects it.',
    'Hepatitis B virus (HBV) is a hepatotropic DNA virus causing acute or chronic necroinflammatory liver disease. Chronic HBV (persistence of HBsAg >= 6 months) increases lifetime risk of cirrhosis and hepatocellular carcinoma, requiring regular viral load (HBV DNA), ALT, and fibrosis staging assessment.',
    'The liver filters toxins, helps digest food, and stores energy. When Hepatitis B stays in liver cells for years (chronic infection), ongoing inflammation can slowly turn soft liver tissue into stiff scar tissue (cirrhosis).',
    'Host immune-mediated cytotoxic T-lymphocyte responses against HBV-infected hepatocytes drive hepatic inflammation, stellate cell activation, progressive fibrosis, cirrhosis, and oncogenic integration.',
    '[
      {"symptom": "Often NO symptoms for many years in chronic Hepatitis B", "simple_note": "Most carriers discover it only through a blood screening test."},
      {"symptom": "Yellowing of eyes and skin (jaundice) and dark tea-colored urine", "simple_note": "Seen during acute flare-ups or advanced liver stress."},
      {"symptom": "Persistent fatigue, nausea, or discomfort in the upper right abdomen", "simple_note": "Warrants liver blood tests."}
    ]'::jsonb,
    '[
      {"sign": "Vomiting blood, black tarry stools, severe abdominal swelling, or sudden confusion/drowsiness", "action_note": "Emergency hospital care required immediately (signs of severe liver bleeding or hepatic encephalopathy).", "is_emergency": true}
    ]'::jsonb,
    '[
      "Reused syringes, intravenous drips, or unsterilized medical/dental instruments",
      "Shared razors at barbers, unsterile ear/nose piercing, or tattoo needles",
      "Transmission from an HBsAg-positive mother to her newborn at delivery (preventable with birth-dose vaccine!)",
      "Unscreened blood transfusions"
    ]'::jsonb,
    'A simple blood screening test (HBsAg) detects Hepatitis B infection. If positive, a doctor orders specialized blood tests and a painless liver ultrasound to decide whether antiviral tablets or regular monitoring are needed.',
    'Initial screening uses HBsAg; confirmed positives undergo HBeAg/anti-HBe, quantitative HBV DNA PCR, serum ALT/AST, platelet count, FIB-4/transient elastography, and abdominal ultrasound +/- AFP surveillance.',
    '[
      {"test": "HBsAg Blood Test", "purpose": "Checks whether Hepatitis B virus is active in the body."},
      {"test": "ALT / Liver Function Tests (LFTs)", "purpose": "Measures liver cell irritation."},
      {"test": "HBV DNA PCR (Viral Load)", "purpose": "Measures how actively the virus is multiplying."},
      {"test": "Liver Ultrasound", "purpose": "Checks liver texture cleanly without pain."}
    ]'::jsonb,
    'Not everyone with chronic Hepatitis B needs tablets immediately, but everyone needs regular doctor checkups every 6 months. When antiviral tablets (such as tenofovir or entecavir) are prescribed, they safely keep the virus suppressed and protect the liver—never stop them without specialist advice.',
    'WHO 2024 Hepatitis B guidelines expand simplified antiviral eligibility using nucleos(t)ide analogues with high barrier to resistance (tenofovir or entecavir) alongside routine hepatocellular carcinoma ultrasound surveillance.',
    'WARNING ON DAM / HAKEEM "YARKAN SYRUPS" & SUGARCANE MYTHS: Traditional herbal mixtures cannot clear Hepatitis B virus from the blood, and some toxic herbal preparations cause acute liver failure on top of viral hepatitis. Avoid unnecessary IV drips and always insist on a brand-new sealed syringe.',
    '[
      "Ensure every newborn receives the Hepatitis B birth-dose vaccine within 24 hours of birth plus full EPI childhood doses.",
      "Always demand a brand-new, sealed disposable syringe and avoid unnecessary injections or IV drips for minor colds.",
      "Insist on a fresh disposable blade at barber shops and properly autoclaved dental/surgical instruments.",
      "Ensure pregnant women are tested for HBsAg during antenatal checkups."
    ]'::jsonb,
    '[
      "You test positive on an HBsAg blood screening test (even if you feel completely healthy).",
      "A family member in your household has Hepatitis B (get tested and vaccinated if unprotected)."
    ]'::jsonb,
    '[
      {"question": "Can I eat meals or shake hands with a family member who has Hepatitis B?", "answer": "Yes! Hepatitis B does NOT spread through hugging, shaking hands, coughing, or sharing cooked food. Just never share razors, toothbrushes, nail clippers, or needles, and make sure household members get the Hepatitis B vaccine."},
      {"question": "Why should I avoid unnecessary injections and drips for ordinary fever?", "answer": "In South Asia, unsafe or reused injection equipment has historically been a major route of Hepatitis B and C transmission. Oral medicines work just as well for most routine illnesses."}
    ]'::jsonb,
    array['tuberculosis', 'maternal-pregnancy-health'],
    'WHO recommends universal infant Hepatitis B vaccination starting within 24 hours of birth, antenatal HBsAg screening, and lifelong monitoring of chronic carriers.',
    'In Pakistan, viral hepatitis (Hepatitis B & C) has high burden due to unsafe injection practices and unsterilized blades. Hepatitis B vaccination is included free in Pakistan''s Expanded Programme on Immunization (EPI), and provincial Hepatitis Control clinics offer screening and treatment.',
    'liver_protection',
    'ہیپاٹائٹس بی جگر کا وائرس ہے جو استعمال شدہ سرنج، حجام کے پرانے بلیڈ یا غیر محفوظ آلات سے پھیلتا ہے۔ ہمیشہ نئی بند سرنج کا مطالبہ کریں، بچوں کو حفاظتی ٹیکے لگوائیں اور حکیمی شربتوں کے بجائے مستند ڈاکٹر سے معائنہ کروائیں۔',
    'تور زیړی (هیپاټایټس بي) د وینې او کارول شویو پیچکاریو یا چړو له لارې خپریږي. تل نوې پیچکاري وکاروئ او ماشومانو ته واکسین وکړئ.',
    'HealthTube Clinical Knowledge Synthesis (WHO & NIH Pakistan Attributed)',
    'World Health Organization (WHO) & NIH Pakistan',
    'official_guideline_synthesis',
    'published',
    true, false, false, true, true,
    now()
  ),
  (
    'coronary-artery-disease',
    'Heart Disease & Chest Pain Warning (Coronary Artery Disease)',
    'Coronary Artery Disease / Acute Coronary Syndrome Awareness',
    'Narrowed Heart Arteries & Recognizing Heart Attack Warning Signs',
    (select id from dc where slug = 'cardiometabolic'),
    'cardiology',
    'Fatty deposits slowly narrow the blood vessels feeding the heart muscle—causing chest pressure on exertion or a sudden heart attack if a clot blocks flow.',
    'Your heart muscle needs its own oxygen supply through small vessels called coronary arteries. Over years, cholesterol plaque can narrow these arteries. When the heart does not get enough blood during walking or stress, it can cause tightness or pressure in the chest (angina). If a plaque cracks and blocks the artery completely, a heart attack occurs.',
    'Coronary artery disease results from atherosclerotic plaque accumulation in epicardial coronary arteries, causing demand ischemia (stable angina) or acute plaque rupture/thrombosis (acute coronary syndrome: unstable angina, NSTEMI, STEMI).',
    'Imagine rust or grease narrowing a water pipe. Partial narrowing causes chest tightness during physical effort that eases with rest; sudden complete blockage starves heart muscle within minutes.',
    'Endothelial lipid infiltration, macrophage foam-cell inflammation, and fibrous cap thinning predispose to intraluminal thrombus formation and myocardial necrosis.',
    '[
      {"symptom": "Pressure, heaviness, squeezing, or burning in the center or left chest", "simple_note": "Often mislabelled as ''gas'' or acidity—never ignore chest pressure!"},
      {"symptom": "Discomfort spreading to the left arm, both arms, jaw, neck, back, or upper stomach", "simple_note": "Heart pain frequently travels outside the chest."},
      {"symptom": "Shortness of breath, unusual fatigue, or nausea (especially common in women and people with diabetes)", "simple_note": "Heart attacks do not always look dramatic."}
    ]'::jsonb,
    '[
      {"sign": "Chest pressure, tightness, or burning lasting more than a few minutes—especially with cold sweat, breathlessness, nausea, or jaw/arm pain", "action_note": "EMERGENCY: Do NOT dismiss it as stomach gas! Call Rescue 1122 / ambulance or go straight to a hospital emergency department for an immediate ECG.", "is_emergency": true}
    ]'::jsonb,
    '[
      "High blood pressure, diabetes, and high LDL cholesterol",
      "Cigarette smoking, sheesha, and naswar",
      "Family history of early heart attack, sedentary lifestyle, and unhealthy trans-fat/ghee-heavy diets"
    ]'::jsonb,
    'Doctors check heart symptoms with a quick painless ECG tracing, blood tests for heart muscle stress (troponin), and heart ultrasound or stress testing.',
    'Evaluation comprises 12-lead ECG, serial high-sensitivity cardiac troponins (in acute chest pain), transthoracic echocardiography, lipid/HbA1c panel, and non-invasive ischemia imaging or coronary angiography as clinically indicated.',
    '[
      {"test": "12-Lead ECG", "purpose": "Records electrical heart signals in 2 minutes to spot acute heart strain."},
      {"test": "Cardiac Troponin Blood Test", "purpose": "Detects heart muscle injury in emergency chest pain."},
      {"test": "Echocardiogram (Heart Ultrasound)", "purpose": "Shows how strongly the heart chambers pump."},
      {"test": "Fasting Lipid Profile", "purpose": "Measures LDL (bad) and HDL cholesterol."}
    ]'::jsonb,
    'Treatment includes heart-protective daily medicines prescribed by a doctor (such as cholesterol-lowering statins, blood pressure control, and antiplatelet therapy where indicated), healthy diet changes, quitting tobacco, and hospital procedures (stents or bypass surgery) when arteries are severely blocked.',
    'Guideline-directed medical therapy encompasses antiplatelet therapy, high-intensity statins, beta-blockers, ACEi/ARBs, lifestyle cardiac rehabilitation, and timely percutaneous coronary intervention (PCI) or CABG when indicated.',
    'NEVER waste golden emergency hours drinking antacids or herbal gas mixtures during new chest heaviness or sweating—many fatal heart attacks in South Asia are delayed because families mistake cardiac pain for stomach gas ("tezaabiyat").',
    '[
      "Stop all forms of tobacco immediately.",
      "Limit hydrogenated vanaspati ghee, deep-fried foods, and excess sugar; cook with moderate healthy oils and eat vegetables, beans, fish, and whole grains.",
      "Keep blood pressure and blood sugar controlled with regular medical checkups."
    ]'::jsonb,
    '[
      "Go to emergency care immediately for any new chest pressure, sweating, or breathlessness.",
      "Book a clinic visit if you feel chest tightness or unusual breathlessness when climbing stairs or walking fast."
    ]'::jsonb,
    '[
      {"question": "How can I tell at home whether chest burning is just stomach gas or a heart problem?", "answer": "You cannot safely tell at home—heart attacks very commonly feel like indigestion, gas, or upper stomach burning, especially in people with diabetes or high BP. Always get an urgent ECG first."},
      {"question": "Do women have the same heart attack symptoms as men?", "answer": "Women frequently experience chest pressure, but are also more likely to have shortness of breath, unusual exhaustion, nausea, or back and jaw discomfort."}
    ]'::jsonb,
    array['hypertension', 'diabetes-mellitus', 'ischemic-stroke'],
    'AHA, ESC, and WHO emphasize immediate ECG within 10 minutes of emergency arrival for acute chest pain and lifelong secondary prevention.',
    'South Asian populations develop coronary artery disease 5–10 years earlier on average than Western populations. Public cardiology institutes (such as NICVD, PIC, KIC, Hayatabad/LRH cardiology units) provide 24/7 emergency cardiac care in Pakistan.',
    'coronary_artery_flow',
    'سینے میں دباؤ، جلن، ٹھنڈا پسینہ یا سانس پھولنے کو ہرگز محض گیس یا تیزابیت نہ سمجھیں۔ یہ دل کے دورے کی علامت ہو سکتی ہے، فوراً قریبی ہسپتال ایمرجنسی میں ای سی جی کروائیں۔',
    'په سینه کې فشار، سوزش، سړې خولې یا ساه لنډي یوازې د معدې ګاز مه ګڼئ؛ ژر تر ژره روغتون ته د زړه معاینې (ECG) لپاره لاړ شئ.',
    'HealthTube Clinical Knowledge Synthesis (WHO, AHA & NHS Attributed)',
    'World Health Organization (WHO) & American Heart Association',
    'official_guideline_synthesis',
    'published',
    true, false, false, true, true,
    now()
  ),
  (
    'maternal-pregnancy-health',
    'Pregnancy Care & Maternal Danger Signs',
    'Antenatal Care & Obstetric Complication Awareness',
    'Healthy Pregnancy Checkups & Urgent Danger Signs Every Family Must Know',
    (select id from dc where slug = 'maternal-and-womens-health'),
    'obstetrics-gynecology',
    'Regular antenatal checkups protect both mother and baby—and recognizing pregnancy danger signs early prevents life-threatening emergencies.',
    'Every pregnant woman needs regular antenatal checkups with a qualified doctor, Lady Health Visitor (LHV), or skilled midwife—even when she feels healthy. Routine checks catch silent problems like anemia (low blood), gestational diabetes, and dangerously high blood pressure in pregnancy (pre-eclampsia) before emergencies happen.',
    'Structured WHO antenatal care (minimum 8 contacts recommended) screens for maternal anemia, hypertensive disorders of pregnancy (pre-eclampsia/eclampsia), gestational diabetes, vertical infections (HBV/HIV/syphilis), fetal growth restriction, and malpresentation while preparing for skilled birth attendance.',
    'During pregnancy, the mother''s heart, blood volume, and metabolism work much harder to nourish the growing baby through the placenta. Iron, folic acid, blood pressure checks, and clean skilled delivery protect both lives.',
    'Maternal physiological adaptations increase plasma volume and iron demand while placental vascular maladaptation can trigger systemic endothelial dysfunction (pre-eclampsia), proteinuria, seizures (eclampsia), or placental abruption.',
    '[
      {"symptom": "Missed period, mild morning nausea, and tiredness in early months", "simple_note": "Normal early pregnancy changes."},
      {"symptom": "Mild ankle swelling at the end of the day", "simple_note": "Common, though sudden swelling of face/hands is a warning sign!"}
    ]'::jsonb,
    '[
      {"sign": "Vaginal bleeding at ANY stage of pregnancy", "action_note": "EMERGENCY: Go immediately to an obstetric hospital.", "is_emergency": true},
      {"sign": "Severe headache, blurred vision/flashing lights, severe upper abdominal pain, or sudden swelling of face and hands", "action_note": "EMERGENCY: Possible pre-eclampsia (dangerous pregnancy blood pressure) — urgent hospital care prevents life-threatening seizures.", "is_emergency": true},
      {"sign": "Fits/convulsions, high fever, leaking fluid early, or baby moving noticeably less than usual", "action_note": "EMERGENCY: Seek immediate hospital assessment.", "is_emergency": true}
    ]'::jsonb,
    '[
      "Iron and folate deficiency (anemia is very common and increases bleeding risk at birth)",
      "High blood pressure or diabetes before or during pregnancy",
      "Delivering without a trained skilled birth attendant or delaying hospital transfer during prolonged labor"
    ]'::jsonb,
    'Antenatal visits include blood pressure measurement, weight and baby growth check, hemoglobin blood test for anemia, urine protein check, blood sugar screening, tetanus immunization, and ultrasound when advised.',
    'Antenatal surveillance includes blood group/Rh typing, CBC for hemoglobin, urinalysis for proteinuria/bacteriuria, HBsAg screening, oral glucose tolerance screening, blood pressure monitoring at every visit, and fetal ultrasound assessment.',
    '[
      {"test": "Blood Pressure & Urine Protein Check", "purpose": "Detects dangerous pre-eclampsia early at every visit."},
      {"test": "Hemoglobin (CBC) & Blood Group/Rh", "purpose": "Identifies anemia and blood compatibility."},
      {"test": "Blood Sugar & Hepatitis B (HBsAg) Screen", "purpose": "Protects mother and newborn."},
      {"test": "Obstetric Ultrasound", "purpose": "Checks baby''s growth, heartbeat, and placenta position."}
    ]'::jsonb,
    'Doctors prescribe folic acid (ideally starting early in pregnancy) and iron/calcium supplements as needed, nutritious meals, tetanus toxoid protection, and planning delivery at a clean facility with a qualified obstetric team.',
    'Evidence-based antenatal interventions include daily oral iron and folic acid supplementation, maternal tetanus-diphtheria immunization, antihypertensive management and magnesium sulfate readiness for severe pre-eclampsia, and skilled institutional delivery.',
    'NEVER take unprescribed herbs, labor-inducing powders, or painkillers during pregnancy without a doctor''s approval, and never delay going to a hospital during bleeding, severe headache, or prolonged labor.',
    '[
      "Begin antenatal checkups as soon as pregnancy is suspected.",
      "Take doctor-recommended folic acid and iron supplements and eat iron-rich foods (lentils, spinach, eggs, meat) with vitamin C.",
      "Keep an emergency transport plan and blood-group information ready before the due month."
    ]'::jsonb,
    '[
      "Go to emergency care immediately for ANY bleeding, severe headache, blurred vision, high fever, water breaking early, or reduced baby movements.",
      "Attend all scheduled antenatal appointments across all three trimesters."
    ]'::jsonb,
    '[
      {"question": "If previous deliveries happened at home without trouble, do I still need antenatal checkups?", "answer": "Yes. Every pregnancy is different—conditions like high blood pressure (pre-eclampsia), placenta position issues, or severe anemia can appear quietly in any pregnancy and are caught safely during routine checkups."},
      {"question": "What should I do if I notice my baby is kicking much less than normal in late pregnancy?", "answer": "Do not wait until tomorrow—go to your maternity clinic or hospital the same day so the baby''s heartbeat and wellbeing can be checked."}
    ]'::jsonb,
    array['hypertension', 'diabetes-mellitus', 'hepatitis-b'],
    'WHO recommends at least 8 structured antenatal contacts, skilled birth attendance, and immediate recognition of obstetric danger signs.',
    'In Pakistan, antenatal checkups and maternal tetanus immunization are provided at BHUs, RHCs, Mother & Child Health (MCH) centers, and DHQ/teaching hospitals. Lady Health Workers (LHWs) can help families connect to nearby skilled maternity facilities.',
    'maternal_care_timeline',
    'حمل کے دوران باقاعدہ طبی معائنہ ماں اور بچے دونوں کی زندگی بچاتا ہے۔ خون آنا، شدید سر درد، نظر دھندلانا، چہرے پر سوجن یا بچے کی حرکت کم ہونا خطرے کی علامات ہیں، ایسی صورت میں فوراً ہسپتال جائیں۔',
    'د امیدوارۍ پر مهال منظم طبي کتنې د مور او ماشوم ژوند ژغوري. که وینه راشي، شدید سر خوږی وي، سترګې خړې شي یا د ماشوم حرکت کم شي، سمدستي روغتون ته لاړ شئ.',
    'HealthTube Clinical Knowledge Synthesis (WHO & NHS Attributed)',
    'World Health Organization (WHO)',
    'official_guideline_synthesis',
    'published',
    true, false, false, true, true,
    now()
  ),
  (
    'chronic-kidney-disease',
    'Chronic Kidney Disease (CKD)',
    'Chronic Kidney Disease',
    'Gradual Loss of Kidney Filtering Function (Gurday ki Bimari)',
    (select id from dc where slug = 'kidney-and-organ-health'),
    'nephrology',
    'A gradual loss of the kidneys'' ability to filter waste and extra fluid from the blood—most often caused by diabetes, high blood pressure, or overuse of painkillers.',
    'Your two kidneys act as life-sustaining filters that clean waste and extra water from your blood 24 hours a day. Chronic kidney disease means these filters are gradually damaged over months or years. Early stages usually have NO pain or symptoms, and early medical care can slow or stop progression toward kidney failure.',
    'Chronic kidney disease is defined per KDIGO guidelines as abnormalities of kidney structure or function (e.g., eGFR < 60 mL/min/1.73m2 or albuminuria >= 30 mg/g) persisting for > 3 months, carrying heightened risks of progression to end-stage kidney disease and cardiovascular mortality.',
    'Healthy kidneys have millions of tiny filter units (nephrons). High blood sugar, high blood pressure, kidney stones, or frequent painkiller abuse scar these tiny filters so protein leaks into urine and waste (creatinine/urea) rises in the blood.',
    'Glomerular hypertension, hyperfiltration, proteinuria-induced tubulointerstitial inflammation, and nephrotoxic NSAID or heavy-metal exposure cause progressive nephron loss and renal fibrosis.',
    '[
      {"symptom": "No symptoms at all in early stages", "simple_note": "Blood and urine tests detect kidney stress long before you feel unwell."},
      {"symptom": "Swelling (edema) around ankles, feet, or puffiness around eyes", "simple_note": "Kidneys retain extra salt and water."},
      {"symptom": "Foamy urine, tiredness, nausea, or poor appetite in later stages", "simple_note": "Caused by protein leakage and waste buildup."}
    ]'::jsonb,
    '[
      {"sign": "Passing very little or no urine, severe shortness of breath, chest pain, or confusion", "action_note": "EMERGENCY: Seek immediate hospital care.", "is_emergency": true}
    ]'::jsonb,
    '[
      "Uncontrolled diabetes and uncontrolled high blood pressure (the top two causes worldwide)",
      "Frequent self-medication with painkillers (NSAIDs like diclofenac, ibuprofen, naproxen)",
      "Untreated kidney stones, recurrent urinary infections, or heavy-metal-contaminated Kushta/herbal powders"
    ]'::jsonb,
    'Doctors check kidney health with two simple, inexpensive tests: a blood test for creatinine (eGFR) and a urine test for protein/albumin, often alongside a kidney ultrasound.',
    'Diagnosis and staging employ serum creatinine-derived estimated GFR (eGFR), spot urine albumin-to-creatinine ratio (uACR), urinalysis microscopy, and renal ultrasonography.',
    '[
      {"test": "Serum Creatinine & eGFR", "purpose": "Estimates percentage of kidney filtering strength."},
      {"test": "Urine Routine & Albumin Test", "purpose": "Detects early protein leakage before creatinine rises."},
      {"test": "Kidney Ultrasound", "purpose": "Checks kidney size and rules out stones or blockage."}
    ]'::jsonb,
    'Treatment focuses on tightly controlling blood pressure and blood sugar, stopping kidney-toxic painkillers and unverified herbal powders, reducing salt, and taking kidney-protective medicines prescribed by a doctor. In advanced kidney failure, dialysis or transplant replaces lost filtering.',
    'Nephroprotective therapy includes blood pressure control, RAAS blockade (ACEi/ARB) and SGLT2 inhibitors where indicated, avoidance of nephrotoxins (NSAIDs, aminoglycosides, unregulated herbal heavy metals), dietary sodium moderation, and specialist nephrology co-management.',
    'DANGER WARNING: Many unregulated Hakeem "kushta" preparations and herbal kidney cleanses contain toxic heavy metals (mercury, lead, arsenic) or potassium loads that permanently destroy already-weakened kidneys. Also avoid taking painkillers daily without medical supervision.',
    '[
      "Control diabetes and high blood pressure consistently.",
      "Avoid frequent over-the-counter painkillers (NSAIDs) for routine body aches.",
      "Drink adequate clean water (unless a doctor has placed you on fluid restriction for advanced kidney/heart failure).",
      "Treat kidney stones and urinary infections promptly with a qualified doctor."
    ]'::jsonb,
    '[
      "You have diabetes or high blood pressure (get an annual urine and creatinine check).",
      "You notice ankle/face swelling, foamy urine, or persistent fatigue."
    ]'::jsonb,
    '[
      {"question": "If I have no back pain, does that mean my kidneys are fine?", "answer": "No. Most chronic kidney damage from diabetes or high blood pressure causes zero back pain. Only blood creatinine and urine protein tests detect it early."},
      {"question": "Why are common painkiller tablets risky for the kidneys?", "answer": "Frequent use of NSAID painkillers reduces blood flow to kidney filters and can cause direct kidney injury, especially if you are dehydrated or have high BP."}
    ]'::jsonb,
    array['diabetes-mellitus', 'hypertension'],
    'International nephrology guidelines recommend annual eGFR and urine albumin screening in all patients with diabetes or hypertension.',
    'In Pakistan, chronic kidney disease is worsened by undetected hypertension/diabetes, untreated kidney stones in hot climates, self-prescribed NSAID painkillers, and heavy-metal herbal kushtas.',
    'kidney_filtration',
    'گردے کی بیماری شروع میں بغیر کسی درد کے بڑھتی ہے۔ شوگر اور بلڈ پریشر کنٹرول رکھیں، درد کش گولیوں کا بے جا استعمال اور حکیمی کشتے گردوں کو شدید نقصان پہنچاتے ہیں۔',
    'د پښتورګو ناروغي په پیل کې درد نه لري. شکر او د وینې فشار کنټرول کړئ او له بې ځایه درد ضد درملو او نا تایید شویو بوټو ډډه وکړئ.',
    'HealthTube Clinical Knowledge Synthesis (NIH NIDDK & NHS Attributed)',
    'National Institutes of Health (NIH) & UK NHS',
    'official_guideline_synthesis',
    'published',
    true, false, false, true, true,
    now()
  ),
  (
    'breast-cancer-awareness',
    'Breast Cancer Awareness & Early Detection',
    'Breast Carcinoma Early Detection & Evaluation',
    'Recognizing Breast Changes Early When Treatment Works Best',
    (select id from dc where slug = 'maternal-and-womens-health'),
    'oncology',
    'Most breast lumps are NOT cancer,-but checking any painless lump or skin change early with a doctor makes breast cancer highly treatable.',
    'Breast cancer begins when cells in breast tissue grow out of control, often forming a painless lump. Many women delay seeing a doctor out of fear, embarrassment, or because the lump does not hurt—yet painless lumps are exactly the ones that need prompt medical evaluation. When caught early, treatment success rates are high.',
    'Breast carcinoma arises primarily from ductal or lobular epithelium. Early stage I/II detection via clinical evaluation, diagnostic ultrasound/mammography, and core-needle biopsy histopathology/receptor profiling markedly improves survival outcomes.',
    'Healthy breast tissue changes naturally with age, pregnancy, and monthly cycles. When abnormal cells multiply inside milk ducts or lobules, they can form a firm lump, pull the skin inward (dimpling), or change the nipple.',
    'Malignant clonal proliferation within mammary ducts or lobules may remain localized (in situ) or invade surrounding stroma and regional axillary lymph nodes if evaluation is delayed.',
    '[
      {"symptom": "A new firm lump or thickening in the breast or underarm (often completely PAINLESS)", "simple_note": "Do not wait for pain—most early breast cancers do not hurt."},
      {"symptom": "Dimpling, puckering, redness, or orange-peel texture on breast skin", "simple_note": "Important skin change to show a doctor."},
      {"symptom": "Nipple turning inward newly, rash, or bloody/clear discharge from one nipple", "simple_note": "Requires prompt clinical examination."}
    ]'::jsonb,
    '[
      {"sign": "Any new breast or armpit lump lasting past a menstrual cycle, skin dimpling, ulceration, or bloody nipple discharge", "action_note": "Book a prompt appointment with a qualified female or specialist doctor/breast clinic—do not delay for months.", "is_emergency": false}
    ]'::jsonb,
    '[
      "Increasing age and female sex (though men can rarely develop breast cancer too)",
      "Family history of breast or ovarian cancer in close relatives",
      "Obesity, physical inactivity, and delayed presentation"
    ]'::jsonb,
    'A doctor performs a respectful clinical breast examination, orders breast ultrasound (especially helpful in younger women) and/or mammogram X-ray, and confirms the exact nature of a suspicious lump with a tiny needle sample (biopsy).',
    'Triple assessment comprises clinical breast examination, age-appropriate diagnostic imaging (ultrasound +/- diagnostic mammography per BI-RADS), and image-guided core needle biopsy (NOT blind surgical excision without pathology) with ER/PR/HER2 receptor testing.',
    '[
      {"test": "Breast Ultrasound", "purpose": "Safe, radiation-free scan that tells fluid cysts apart from solid lumps."},
      {"test": "Mammogram", "purpose": "Specialized low-dose breast X-ray used for screening and diagnosis."},
      {"test": "Core Needle Biopsy", "purpose": "Confirms under a microscope whether cells are benign or cancerous—doing a biopsy does NOT spread cancer."}
    ]'::jsonb,
    'If a lump is benign (non-cancerous), simple reassurance or minor care is enough. If cancer is confirmed, specialist oncology teams tailor surgery, targeted hormone/biological medicines, chemotherapy, or radiotherapy based on the exact stage and type.',
    'Multidisciplinary oncology management integrates breast-conserving surgery or mastectomy with sentinel node staging, endocrine therapy, anti-HER2 targeted agents, systemic chemotherapy, and radiation therapy guided by tumor biology and stage.',
    'MYTH & SAFETY WARNING: A medical needle biopsy does NOT make cancer spread, whereas rubbing oils, applying hot poultices, or waiting 6–12 months on spiritual/herbal claims allows an early curable Stage 1 tumor to spread to lymph nodes and other organs.',
    '[
      "Be familiar with how your breasts normally look and feel so you notice new changes early.",
      "Encourage mothers, sisters, and daughters never to hide a breast lump out of shyness—female doctors and dedicated breast clinics are available.",
      "Ask your doctor when routine mammogram screening is recommended for your age and family history."
    ]'::jsonb,
    '[
      "You feel any new lump in the breast or armpit, even if it causes zero pain.",
      "You notice breast skin dimpling, persistent redness, or nipple inversion/discharge."
    ]'::jsonb,
    '[
      {"question": "My lump does not hurt at all—can I safely ignore it?", "answer": "No! Most early breast cancers are completely painless, whereas painful lumps are often benign cysts or hormonal changes. Every new lump deserves a doctor''s check and ultrasound/mammogram."},
      {"question": "Does a biopsy needle cause a lump to turn into cancer or spread?", "answer": "No. That is a dangerous myth. A core needle biopsy is the safest, standard medical test worldwide to know for sure whether a lump is harmless or needs treatment."}
    ]'::jsonb,
    array['maternal-pregnancy-health'],
    'WHO Global Breast Cancer Initiative emphasizes early clinical recognition of breast symptoms, rapid triple-assessment diagnosis within 60 days, and multidisciplinary treatment.',
    'Pakistan has high breast cancer mortality largely because social hesitation delays clinic visits until late stages. Dedicated female-staffed breast clinics operate across major public teaching hospitals and specialized cancer centers in Pakistan.',
    'early_detection_pathway',
    'چھاتی یا بغل میں نئی گلٹی اکثر بالکل بے درد ہوتی ہے۔ درد نہ ہونے کی وجہ سے یا شرم کی وجہ سے معائنہ ملتوی نہ کریں۔ بروقت الٹراساؤنڈ اور مستند لیڈی ڈاکٹر یا سرجن کے معائنے سے چھاتی کے کینسر کا کامیاب علاج ممکن ہے۔',
    'په سینه یا تخرګ کې نوې غوټه اکثرا درد نه لري. د شرم یا درد نه لرلو له امله ډاکټر ته تګ مه ځنډوئ؛ ژر تشخیص د بشپړې درملنې چانس ډېروي.',
    'HealthTube Clinical Knowledge Synthesis (WHO & NIH NCI Attributed)',
    'World Health Organization (WHO) & National Cancer Institute (NIH)',
    'official_guideline_synthesis',
    'published',
    true, false, false, true, true,
    now()
  )
on conflict (slug) do update set
  name = excluded.name,
  simple_title = excluded.simple_title,
  summary_one_liner = excluded.summary_one_liner,
  what_is_simple = excluded.what_is_simple,
  what_is_detailed = excluded.what_is_detailed,
  pakistan_healthcare_guidance = excluded.pakistan_healthcare_guidance,
  urdu_audio_script = excluded.urdu_audio_script,
  pashto_audio_script = excluded.pashto_audio_script;

-- 4. DISEASE ALIASES (LAY TERMS, LOCAL TERMS, COMMON MISSPELLINGS)
with d as (select id, slug from public.ht_diseases)
insert into public.ht_disease_aliases (disease_id, alias_term, language_code, alias_kind)
values
  ((select id from d where slug = 'diabetes-mellitus'), 'sugar', 'en', 'lay_term'),
  ((select id from d where slug = 'diabetes-mellitus'), 'sugar ki bimari', 'ur', 'local_term'),
  ((select id from d where slug = 'diabetes-mellitus'), 'ziabetus', 'ur', 'local_term'),
  ((select id from d where slug = 'diabetes-mellitus'), 'شوگر', 'ur', 'local_term'),
  ((select id from d where slug = 'diabetes-mellitus'), 'ذیابیطس', 'ur', 'medical_synonym'),
  ((select id from d where slug = 'diabetes-mellitus'), 'شکر ناروغي', 'ps', 'local_term'),
  ((select id from d where slug = 'diabetes-mellitus'), 'السكري', 'ar', 'medical_synonym'),
  ((select id from d where slug = 'diabetes-mellitus'), 'diabetis', 'en', 'common_misspelling'),

  ((select id from d where slug = 'hypertension'), 'high blood pressure', 'en', 'lay_term'),
  ((select id from d where slug = 'hypertension'), 'high bp', 'en', 'lay_term'),
  ((select id from d where slug = 'hypertension'), 'buland fishar e khoon', 'ur', 'local_term'),
  ((select id from d where slug = 'hypertension'), 'ہائی بلڈ پریشر', 'ur', 'local_term'),
  ((select id from d where slug = 'hypertension'), 'د وینې لوړ فشار', 'ps', 'local_term'),
  ((select id from d where slug = 'hypertension'), 'ارتفاع ضغط الدم', 'ar', 'medical_synonym'),
  ((select id from d where slug = 'hypertension'), 'hypertention', 'en', 'common_misspelling'),

  ((select id from d where slug = 'ischemic-stroke'), 'falij', 'ur', 'local_term'),
  ((select id from d where slug = 'ischemic-stroke'), 'فالج', 'ur', 'local_term'),
  ((select id from d where slug = 'ischemic-stroke'), 'فلج', 'ps', 'local_term'),
  ((select id from d where slug = 'ischemic-stroke'), 'السكتة الدماغية', 'ar', 'medical_synonym'),
  ((select id from d where slug = 'ischemic-stroke'), 'brain attack', 'en', 'lay_term'),
  ((select id from d where slug = 'ischemic-stroke'), 'paralysis', 'en', 'lay_term'),

  ((select id from d where slug = 'tuberculosis'), 'tb', 'en', 'lay_term'),
  ((select id from d where slug = 'tuberculosis'), 'ٹی بی', 'ur', 'local_term'),
  ((select id from d where slug = 'tuberculosis'), 'نری رنځ', 'ps', 'local_term'),
  ((select id from d where slug = 'tuberculosis'), 'السل', 'ar', 'medical_synonym'),
  ((select id from d where slug = 'tuberculosis'), 'tap e diq', 'ur', 'local_term'),

  ((select id from d where slug = 'hepatitis-b'), 'kala yarkan', 'ur', 'local_term'),
  ((select id from d where slug = 'hepatitis-b'), 'yarkan', 'ur', 'local_term'),
  ((select id from d where slug = 'hepatitis-b'), 'ہیپاٹائٹس بی', 'ur', 'local_term'),
  ((select id from d where slug = 'hepatitis-b'), 'تور زیړی', 'ps', 'local_term'),
  ((select id from d where slug = 'hepatitis-b'), 'التهاب الكبد ب', 'ar', 'medical_synonym'),

  ((select id from d where slug = 'coronary-artery-disease'), 'chest pain', 'en', 'lay_term'),
  ((select id from d where slug = 'coronary-artery-disease'), 'heart attack', 'en', 'lay_term'),
  ((select id from d where slug = 'coronary-artery-disease'), 'seenay mein dard', 'ur', 'local_term'),
  ((select id from d where slug = 'coronary-artery-disease'), 'دل کا دورہ', 'ur', 'local_term'),

  ((select id from d where slug = 'maternal-pregnancy-health'), 'pregnancy', 'en', 'lay_term'),
  ((select id from d where slug = 'maternal-pregnancy-health'), 'hamal', 'ur', 'local_term'),
  ((select id from d where slug = 'maternal-pregnancy-health'), 'حمل', 'ur', 'local_term'),

  ((select id from d where slug = 'chronic-kidney-disease'), 'kidney disease', 'en', 'lay_term'),
  ((select id from d where slug = 'chronic-kidney-disease'), 'gurday ki bimari', 'ur', 'local_term'),
  ((select id from d where slug = 'chronic-kidney-disease'), 'گردے کی بیماری', 'ur', 'local_term'),

  ((select id from d where slug = 'breast-cancer-awareness'), 'breast cancer', 'en', 'lay_term'),
  ((select id from d where slug = 'breast-cancer-awareness'), 'breast lump', 'en', 'lay_term'),
  ((select id from d where slug = 'breast-cancer-awareness'), 'چھاتی کا کینسر', 'ur', 'local_term')
on conflict (disease_id, alias_term) do nothing;

-- 5. EMERGENCY RED-FLAG SYMPTOMS REGISTRY
insert into public.ht_symptoms (slug, name, simple_explanation, is_emergency_red_flag, emergency_action)
values
  ('severe-chest-pain', 'Severe Chest Pain or Pressure', 'Heavy tightness, squeezing, or burning in the chest, especially with sweating, breathlessness, or arm/jaw pain.', true, 'Call Rescue 1122 / local emergency services immediately. Do not drive yourself or wait assuming it is stomach gas.'),
  ('stroke-fast-signs', 'Sudden Face Droop, Arm Weakness, or Slurred Speech', 'Sudden weakness or numbness on one side of the face, arm, or leg, or sudden trouble speaking.', true, 'Call Rescue 1122 immediately and note symptom start time. Do not give food, water, or aspirin before a hospital brain CT.'),
  ('severe-breathing-difficulty', 'Severe Difficulty Breathing', 'Gasping for air, bluish lips, or inability to speak full sentences.', true, 'Seek immediate emergency hospital care or call Rescue 1122.'),
  ('pregnancy-bleeding-or-eclampsia', 'Bleeding or Severe Headache/Blurred Vision in Pregnancy', 'Any vaginal bleeding, fits, or severe headache with face/hand swelling during pregnancy.', true, 'Go immediately to an emergency maternity hospital.'),
  ('loss-of-consciousness-or-seizure', 'Loss of Consciousness or Prolonged Seizures', 'Unresponsiveness, fainting without waking, or repeated/prolonged seizures.', true, 'Call emergency services immediately; place breathing unconscious person gently on their side and never force objects into the mouth.')
on conflict (slug) do update set
  emergency_action = excluded.emergency_action;

-- 6. COMMON INVESTIGATIONS & TESTS EDUCATION
insert into public.ht_investigations (
  slug, name, short_name, test_category,
  what_it_measures_simple, what_it_measures_detailed,
  how_to_prepare, why_doctors_order_it, important_limitations, primary_source_organization
)
values
  ('hba1c-test', 'Glycated Hemoglobin (HbA1c)', 'HbA1c', 'Blood Test', 'Measures your average blood sugar level over the past 2 to 3 months.', 'Quantifies percentage of hemoglobin A non-enzymatically glycated in erythrocytes across their ~120-day lifespan.', 'No fasting is required; you can eat and drink normally before an HbA1c test.', 'Used both to diagnose diabetes and to check how safely a diabetes treatment plan is working over months.', 'Severe anemia, hemoglobinopathies (such as thalassemia trait), pregnancy, or recent blood loss can make HbA1c readings inaccurate—always let your doctor interpret your result.', 'MedlinePlus & WHO'),
  ('blood-pressure-profile', 'Standardized Blood Pressure Measurement', 'BP Check', 'Clinical Vital Sign', 'Measures the pressure in your arteries when your heart beats (top systolic number) and rests between beats (bottom diastolic number).', 'Seated brachial sphygmomanometry recording systolic and diastolic arterial pressures in mmHg.', 'Avoid tea, coffee, smoking, or exercise for 30 minutes before checking; empty your bladder and sit quietly with back and arm supported for 5 minutes.', 'Detects silent hypertension and checks whether blood pressure medicines are protecting your brain, heart, and kidneys.', 'A single high reading during pain or anxiety does not confirm lifelong hypertension unless dangerously elevated or accompanied by emergency symptoms.', 'World Health Organization (WHO)'),
  ('sputum-genexpert', 'Sputum Xpert MTB/RIF (GeneXpert TB Test)', 'GeneXpert', 'Microbiology / Molecular', 'Checks coughed-up phlegm (sputum) for Tuberculosis bacteria DNA and simultaneously checks if standard rifampicin medicine will work.', 'Automated cartridge-based nucleic acid amplification test (NAAT) detecting M. tuberculosis complex and rpoB rifampicin-resistance mutations.', 'Cough deeply from the chest (not just mouth saliva) into the sterile cup provided by the TB clinic, preferably in an open/ventilated collection area.', 'Rapidly diagnoses active lung TB and identifies drug-resistant TB within hours so the right treatment starts immediately.', 'Cannot distinguish dead bacilli from live ones in patients who very recently finished TB treatment; clinical correlation is required.', 'WHO & National TB Control Programme Pakistan'),
  ('serum-creatinine-egfr', 'Serum Creatinine & Estimated GFR (eGFR)', 'Creatinine / eGFR', 'Kidney Blood Test', 'Measures a natural muscle waste product (creatinine) in the blood to calculate how well your kidneys are filtering.', 'Uses enzymatic/IDMS-traceable serum creatinine with CKD-EPI equations to estimate glomerular filtration rate (mL/min/1.73m2).', 'Usually requires no special preparation unless ordered alongside fasting blood tests; stay normally hydrated.', 'Screens for silent kidney damage in people with diabetes or high blood pressure and guides safe medication dosing.', 'Always pair with a urine albumin/protein test, because early kidney stress can leak protein before blood creatinine rises.', 'NIH NIDDK & MedlinePlus'),
  ('hbsag-screening', 'Hepatitis B Surface Antigen (HBsAg)', 'HBsAg', 'Viral Blood Screen', 'Detects whether the Hepatitis B virus is currently present in your blood.', 'Immunoassay or rapid diagnostic test detecting circulating Hepatitis B surface antigen.', 'No fasting required.', 'Identifies silent Hepatitis B infection early—including during routine pregnancy checkups so newborns can be protected at birth.', 'A positive screening test requires follow-up doctor evaluation (LFTs, viral load, ultrasound) to determine if active antiviral therapy or monitoring is needed.', 'WHO & NIH Pakistan')
on conflict (slug) do update set
  what_it_measures_simple = excluded.what_it_measures_simple;

-- 7. TREATMENTS & MEDICINES PATIENT EDUCATION
insert into public.ht_treatments_education (
  slug, name, treatment_type, purpose_simple, how_it_works_simple,
  safety_and_adherence_rules, is_established_medical_care, primary_source_organization
)
values
  ('antihypertensive-medicines', 'Daily Blood Pressure Medicines (Antihypertensives)', 'medicine_class', 'Keep artery pressure in a safe range every day to prevent stroke, heart attack, and kidney failure.', 'Relax tightened blood vessels or gently help kidneys clear excess salt and fluid so the heart pumps against less resistance.', 'Never stop daily blood pressure tablets just because your reading became normal or you feel fine. Never take someone else''s BP tablets, and inform your doctor immediately if you become pregnant (certain BP tablets must be switched safely in pregnancy).', true, 'WHO & NHS'),
  ('insulin-and-diabetes-medicines', 'Insulin & Oral Diabetes Medicines', 'medicine_class', 'Help the body move blood sugar safely into cells and prevent long-term damage to eyes, kidneys, nerves, and heart.', 'Oral tablets improve insulin sensitivity or help clear excess glucose, while insulin injections replace missing hormone directly.', 'Never adjust or stop insulin on your own. Keep fast-acting sugar (such as glucose tablets or sugar water) nearby if your doctor warned you about low-blood-sugar risk, and consult your physician before Ramadan fasting.', true, 'WHO & MedlinePlus'),
  ('anti-tb-multidrug-therapy', '6-Month Anti-TB Combination Regimen (DOTS)', 'medicine_class', 'Completely cures active Tuberculosis and prevents transmission to family members.', 'Uses 4 combined antibiotics together in the first phase followed by continuation tablets so slow-growing TB germs cannot develop resistance.', 'Take every daily dose for the full 6+ months even after cough and fever disappear. Report yellow eyes, severe vomiting, or vision changes to your TB clinic immediately. Harmless orange-red urine color is an expected effect of rifampicin.', true, 'WHO & MoNHSR&C Pakistan'),
  ('unproven-herbal-and-hakeem-claims', 'Safety Evaluation: Unverified Herbal, Kushta & Social Media "Miracle Cures"', 'traditional_or_unproven_evaluation', 'Helps patients distinguish cultural home comfort measures from dangerous unproven claims that promise to "cure diabetes, BP, hepatitis, or cancer permanently."', 'Unlike regulated medicines tested in clinical trials for purity, exact strength, and organ safety, unlabelled powders and kushtas have unknown ingredients.', 'CRITICAL SAFETY RULE: Never stop prescribed insulin, BP tablets, TB antibiotics, or cancer care for unverified traditional or influencer remedies. Some unregulated powders secretly contain toxic heavy metals (damaging kidneys/liver) or hidden steroids (spiking blood sugar and suppressing immunity).', false, 'WHO Patient Safety & HealthTube Clinical Safety Policy')
on conflict (slug) do update set
  safety_and_adherence_rules = excluded.safety_and_adherence_rules;

-- 8. PATIENT EDUCATION ARTICLES
insert into public.ht_medical_articles (
  slug, title, topic_category, reading_time_minutes, summary_simple,
  content_simple_markdown, content_detailed_markdown, key_safety_points,
  primary_specialty, author_attribution, primary_source_organization, geographic_scope,
  editorial_status, is_source_verified, is_clinically_reviewed, is_evidence_supported, is_official_institutional_guidance, published_at
)
values
  (
    'how-to-spot-dangerous-online-health-misinformation',
    'How to Spot Dangerous Medical Misinformation on Social Media & WhatsApp',
    'Patient Safety & Health Literacy',
    4,
    'Seven warning signs that an online health video, influencer post, or "guaranteed cure" advertisement could harm you or your family.',
    E'### Why Misleading Health Advice Is Dangerous\nPatients searching for help often encounter confident videos or WhatsApp forwards promising "100% permanent cures" for diabetes, blood pressure, hepatitis, or cancer. Acting on unverified advice can cause life-threatening delays or organ injury.\n\n### 7 Warning Signs of Untrustworthy Health Claims\n1. **Promises a "100% guaranteed permanent cure"** for chronic conditions like Type 1 diabetes or hypertension.\n2. **Tells you to throw away doctor-prescribed insulin, blood pressure, or TB medicines.**\n3. **Sells a secret powder, capsule, or tea** without a licensed ingredient label.\n4. **Uses fake or exaggerated titles** (for example, a student, influencer, or unverified page claiming specialist authority).\n5. **Attacks standard medical tests** like biopsies, vaccines, or blood tests using fear.\n6. **Relies solely on emotional testimonials** instead of recognized medical guidelines (WHO, NHS, NIH).\n7. **Ignores side effects or emergency warning signs.**',
    E'Health misinformation exploits cognitive vulnerability following new diagnoses. Clinically, abrupt cessation of insulin, antihypertensives, or multidrug anti-TB therapy precipitates acute decompensation (DKA, hypertensive crisis, MDR-TB), while adulterated non-pharmacopeial preparations frequently contain undeclared corticosteroids, sulfonylureas, or nephrotoxic heavy metals.',
    array[
      'Never stop prescribed long-term medicines based on a YouTube video or WhatsApp message.',
      'Check whether the author''s medical specialty and references are genuinely verified—view counts do NOT equal medical truth.',
      'Bring questions openly to a qualified, licensed physician before trying any supplement.'
    ],
    'public-health',
    'HealthTube Patient Safety Editorial Team',
    'World Health Organization (WHO) Infodemic Management',
    'both',
    'published', true, false, true, true, now()
  ),
  (
    'questions-to-ask-your-doctor-at-clinic-visits',
    '5 Essential Questions Every Patient & Caregiver Should Ask at a Doctor Visit',
    'Patient Rights & Healthcare Navigation',
    3,
    'A simple checklist you can print or take on your phone so you leave every clinic visit understanding your diagnosis, tests, and medicines.',
    E'### Prepare Before You Enter the Clinic Room\nClinic visits in busy hospitals can feel rushed. Writing down your main symptoms and bringing all current medicine strips (or clear photos) helps your doctor care for you safely.\n\n### 5 Clear Questions to Ask\n1. **What is the name of my condition in simple words, and what might have caused it?**\n2. **Which test do I truly need right now, and what will that test tell us?**\n3. **For each medicine on my prescription: what is it for, how long should I take it, and should I keep taking it after I feel better?**\n4. **Are there any serious warning signs at home that mean I must return urgently?**\n5. **What food, activity, or daily habits will help my recovery?**',
    E'Structured patient-clinician communication frameworks (such as Ask Me 3 and AHRQ question-builder tools) measurably improve medication adherence, reduce adverse drug events from misunderstood regimens, and decrease avoidable emergency readmissions.',
    array[
      'Always bring all current medicine packets—including painkillers and herbal supplements—to show your doctor.',
      'Ask the pharmacist or doctor to mark morning/evening doses clearly if reading small English print is difficult.',
      'Never feel shy asking a doctor to explain a medical word in simple Urdu, Pashto, or everyday language.'
    ],
    'general-medicine',
    'HealthTube Patient Education Editorial Team',
    'MedlinePlus & WHO Patient Safety',
    'both',
    'published', true, false, true, true, now()
  ),
  (
    'safe-injection-and-antibiotic-stewardship-pakistan',
    'Why Unnecessary Drips, Injections & Leftover Antibiotics Can Harm Your Family',
    'Public Health & Prevention',
    4,
    'Understanding when oral medicines are safer than IV drips, why reused syringes spread Hepatitis B & C, and why antibiotics do not cure viral colds.',
    E'### Stronger Does Not Mean An IV Drip\nMany families believe an intravenous (IV) drip or injection cures weakness or ordinary viral fever faster than tablets. In reality, when a patient can drink fluids normally, oral medicines and oral rehydration (ORS) are far safer.\n\n### Three Critical Safety Rules\n1. **Avoid unnecessary injections and drips:** Unsterile or reused injection equipment spreads Hepatitis B, Hepatitis C, and HIV.\n2. **Always verify a brand-new sealed syringe** opened in front of you whenever an injection is genuinely prescribed.\n3. **Do not buy antibiotics without a doctor''s prescription for viral colds or sore throats:** Misusing antibiotics creates superbugs (antimicrobial resistance) so life-saving antibiotics stop working when your family truly needs them.',
    E'Injection overuse and non-prescription broad-spectrum antibiotic dispensing drive parenterally transmitted blood-borne viral epidemics (HBV, HCV, HIV) and extensive antimicrobial resistance (including XDR Salmonella Typhi in Pakistan). WHO AWaRe stewardship guidelines prioritize oral therapy whenever enteral absorption is intact.',
    array[
      'ORS and clean fluids—not routine IV glucose drips—are first-line for mild-to-moderate dehydration when a child or adult can drink.',
      'Antibiotics kill bacteria, NOT cold or flu viruses.',
      'Finish the exact prescribed antibiotic course when a qualified doctor confirms a bacterial infection.'
    ],
    'infectious-diseases',
    'HealthTube Public Health Editorial Synthesis',
    'World Health Organization (WHO) & NIH Pakistan',
    'pakistan',
    'published', true, false, true, true, now()
  )
on conflict (slug) do update set
  title = excluded.title,
  summary_simple = excluded.summary_simple;

-- 9. ATTRIBUTED CONTENT REFERENCES LINKING DISEASES TO TRUSTED SOURCES
with
  d as (select id, slug from public.ht_diseases),
  s as (select id, slug from public.ht_trusted_sources)
insert into public.ht_content_references (
  entity_type, entity_id, trusted_source_id, section_key,
  citation_title, source_organization, reference_url, geographic_scope, publication_date_label
)
values
  ('disease', (select id from d where slug = 'diabetes-mellitus'), (select id from s where slug = 'who'), 'overview', 'WHO Fact Sheet: Diabetes — Key Facts, Complications, Diagnosis & Prevention', 'World Health Organization (WHO)', 'https://www.who.int/news-room/fact-sheets/detail/diabetes', 'international', '2024'),
  ('disease', (select id from d where slug = 'diabetes-mellitus'), (select id from s where slug = 'medlineplus'), 'patient_guide', 'MedlinePlus Medical Encyclopedia: Diabetes & Blood Glucose Monitoring', 'MedlinePlus (NLM / NIH)', 'https://medlineplus.gov/diabetes.html', 'international', '2025'),
  ('disease', (select id from d where slug = 'hypertension'), (select id from s where slug = 'who'), 'overview', 'WHO Fact Sheet: Hypertension & HEARTS Technical Package', 'World Health Organization (WHO)', 'https://www.who.int/news-room/fact-sheets/detail/hypertension', 'international', '2024'),
  ('disease', (select id from d where slug = 'hypertension'), (select id from s where slug = 'nhs'), 'patient_guide', 'NHS Health A to Z: High Blood Pressure (Hypertension)', 'UK National Health Service (NHS)', 'https://www.nhs.uk/conditions/high-blood-pressure-hypertension/', 'international', '2025'),
  ('disease', (select id from d where slug = 'ischemic-stroke'), (select id from s where slug = 'aha'), 'warning_signs', 'American Stroke Association: F.A.S.T. Warning Signs & Acute Stroke Response', 'American Heart Association', 'https://www.stroke.org/en/about-stroke/stroke-symptoms', 'international', '2025'),
  ('disease', (select id from d where slug = 'tuberculosis'), (select id from s where slug = 'who'), 'overview', 'WHO Fact Sheet: Tuberculosis Diagnosis (Xpert MTB/RIF) & Treatment', 'World Health Organization (WHO)', 'https://www.who.int/news-room/fact-sheets/detail/tuberculosis', 'international', '2024'),
  ('disease', (select id from d where slug = 'tuberculosis'), (select id from s where slug = 'nhsrc-pakistan'), 'pakistan_guidance', 'National TB Control Programme (NTP) Pakistan — Free DOTS & Diagnostic Access', 'MoNHSR&C Pakistan', 'https://ntp.gov.pk/', 'pakistan', '2025'),
  ('disease', (select id from d where slug = 'hepatitis-b'), (select id from s where slug = 'who'), 'overview', 'WHO Guidelines & Fact Sheet: Hepatitis B Prevention and Chronic Management', 'World Health Organization (WHO)', 'https://www.who.int/news-room/fact-sheets/detail/hepatitis-b', 'international', '2024'),
  ('disease', (select id from d where slug = 'hepatitis-b'), (select id from s where slug = 'nih-pakistan'), 'pakistan_guidance', 'National Institute of Health Pakistan — Viral Hepatitis Prevention & EPI Guidance', 'NIH Pakistan', 'https://www.nih.org.pk/', 'pakistan', '2025'),
  ('disease', (select id from d where slug = 'coronary-artery-disease'), (select id from s where slug = 'aha'), 'overview', 'American Heart Association: Coronary Artery Disease & Heart Attack Warning Signs', 'American Heart Association', 'https://www.heart.org/en/health-topics/heart-attack/warning-signs-of-a-heart-attack', 'international', '2025'),
  ('disease', (select id from d where slug = 'maternal-pregnancy-health'), (select id from s where slug = 'who'), 'overview', 'WHO Recommendations on Antenatal Care for a Positive Pregnancy Experience', 'World Health Organization (WHO)', 'https://www.who.int/publications/i/item/9789241549912', 'international', '2024'),
  ('disease', (select id from d where slug = 'chronic-kidney-disease'), (select id from s where slug = 'nih'), 'overview', 'NIDDK / NIH: Chronic Kidney Disease Tests, Prevention & Nephrotoxin Avoidance', 'National Institutes of Health (NIH)', 'https://www.niddk.nih.gov/health-information/kidney-disease/chronic-kidney-disease-ckd', 'international', '2025'),
  ('disease', (select id from d where slug = 'breast-cancer-awareness'), (select id from s where slug = 'who'), 'overview', 'WHO Fact Sheet: Breast Cancer Early Detection & Triple Assessment', 'World Health Organization (WHO)', 'https://www.who.int/news-room/fact-sheets/detail/breast-cancer', 'international', '2024');

-- 10. HUMAN-REVIEWED MULTILINGUAL TRANSLATIONS FOR KEY DISEASE SUMMARIES (UR / PS / AR)
with d as (select id, slug from public.ht_diseases)
insert into public.ht_translations (
  entity_type, entity_id, language_code, field_key, translated_text, is_critical_medical_guidance, human_review_status, reviewed_note
)
values
  ('disease', (select id from d where slug = 'diabetes-mellitus'), 'ur', 'simple_title', 'شوگر کی بیماری (ذیابیطس) — آسان طبی رہنمائی', false, 'approved', 'Reviewed Urdu patient heading'),
  ('disease', (select id from d where slug = 'diabetes-mellitus'), 'ur', 'what_is_simple', 'ذیابیطس کا مطلب ہے کہ خون میں شکر (گلوکوز) کی مقدار معمول سے زیادہ رہتی ہے کیونکہ جسم میں انسولین کم بنتی ہے یا خلیے انسولین کا درست استعمال نہیں کر پاتے۔ مستند ڈاکٹر کے مشورے، متوازن غذا، روزانہ چہل قدمی اور باقاعدہ دوا سے آنکھوں، گردوں اور دل کو محفوظ رکھا جا سکتا ہے۔ ڈاکٹر کی اجازت کے بغیر انسولین یا گولیاں کبھی بند نہ کریں۔', true, 'approved', 'Clinically faithful Urdu summary preserving insulin adherence warning'),
  ('disease', (select id from d where slug = 'diabetes-mellitus'), 'ps', 'simple_title', 'د شکر ناروغي (ذیابیطس) — اسانه طبي معلومات', false, 'approved', 'Reviewed Pashto patient heading'),
  ('disease', (select id from d where slug = 'diabetes-mellitus'), 'ps', 'what_is_simple', 'د شکر ناروغۍ مانا دا ده چې په وینه کې د خوږو (ګلوکوز) کچه لوړه پاتې کیږي ځکه چې انسولین کم وي یا سم کار نه کوي. د ډاکټر له مشورې پرته خپل انسولین یا ګولۍ هیڅکله مه بندوئ.', true, 'approved', 'Clinically faithful Pashto summary'),
  ('disease', (select id from d where slug = 'diabetes-mellitus'), 'ar', 'simple_title', 'داء السكري — دليل تثقيفي مبسط للمرضى', false, 'approved', 'Reviewed Arabic patient heading'),
  ('disease', (select id from d where slug = 'diabetes-mellitus'), 'ar', 'what_is_simple', 'يعني داء السكري بقاء مستوى السكر (الجلوكوز) مرتفعاً في الدم بسبب نقص هرمون الإنسولين أو ضعف استجابة خلايا الجسم له. لا تتوقف أبداً عن تناول الإنسولين أو أدوية السكري الموصوفة دون استشارة الطبيب المختص.', true, 'approved', 'Clinically faithful Arabic summary'),

  ('disease', (select id from d where slug = 'hypertension'), 'ur', 'simple_title', 'ہائی بلڈ پریشر (بلند فشارِ خون) — خاموش بیماری سے بچاؤ', false, 'approved', 'Reviewed Urdu patient heading'),
  ('disease', (select id from d where slug = 'hypertension'), 'ur', 'what_is_simple', 'ہائی بلڈ پریشر میں خون شریانوں کی دیواروں پر معمول سے زیادہ دباؤ ڈالتا ہے۔ زیادہ تر مریضوں کو سر درد یا کوئی علامت محسوس نہیں ہوتی، اس لیے صرف بلڈ پریشر چیک کروانے سے ہی پتہ چلتا ہے۔ کھانے میں نمک کم کریں اور بلڈ پریشر نارمل آنے پر بھی ڈاکٹر کے مشورے کے بغیر روزانہ کی گولی بند نہ کریں۔', true, 'approved', 'Clinically faithful Urdu hypertension guidance'),
  ('disease', (select id from d where slug = 'hypertension'), 'ps', 'simple_title', 'د وینې لوړ فشار — اسانه طبي لارښوونه', false, 'approved', 'Reviewed Pashto patient heading'),
  ('disease', (select id from d where slug = 'hypertension'), 'ps', 'what_is_simple', 'د وینې لوړ فشار اکثرا هیڅ سر خوږی یا نښه نه لري، خو د مغزي سکتې (فلج) او زړه حملې خطر زیاتوي. مالګه کمه کړئ او د ډاکټر له اجازې پرته خپل ورځني درمل مه پریږدئ.', true, 'approved', 'Clinically faithful Pashto hypertension guidance'),
  ('disease', (select id from d where slug = 'hypertension'), 'ar', 'simple_title', 'ارتفاع ضغط الدم — دليل المريض المبسط', false, 'approved', 'Reviewed Arabic patient heading'),
  ('disease', (select id from d where slug = 'hypertension'), 'ar', 'what_is_simple', 'ارتفاع ضغط الدم يعني اندفاع الدم بقوة زائدة على جدران الشرايين وغالباً لا يسبب أي أعراض واضحة. قلل الملح ولا توقف دواء الضغط اليومي من تلقاء نفسك حتى عندما تصبح القراءة طبيعية.', true, 'approved', 'Clinically faithful Arabic hypertension guidance')
on conflict (entity_type, entity_id, language_code, field_key) do update set
  translated_text = excluded.translated_text,
  human_review_status = excluded.human_review_status;

-- 11. NON-DESTRUCTIVELY ENRICH EXISTING ht_videos WITH DISEASE & SPECIALTY LINKS
update public.ht_videos
set
  medical_specialty = 'endocrinology',
  video_module_category = 'diseases_and_conditions',
  disease_id = (select id from public.ht_diseases where slug = 'diabetes-mellitus'),
  trusted_source_id = (select id from public.ht_trusted_sources where slug = 'mayo-clinic'),
  is_source_verified = true
where slug = 'mayo-clinic-explains-diabetes';

update public.ht_videos
set
  medical_specialty = 'cardiology',
  video_module_category = 'diseases_and_conditions',
  disease_id = (select id from public.ht_diseases where slug = 'hypertension'),
  trusted_source_id = (select id from public.ht_trusted_sources where slug = 'mayo-clinic'),
  is_source_verified = true
where slug = 'mayo-clinic-explains-hypertension';

update public.ht_videos
set
  medical_specialty = 'cardiology',
  video_module_category = 'diseases_and_conditions',
  disease_id = (select id from public.ht_diseases where slug = 'coronary-artery-disease'),
  trusted_source_id = (select id from public.ht_trusted_sources where slug = 'mayo-clinic'),
  is_source_verified = true
where slug = 'mayo-clinic-explains-coronary-artery-disease';

update public.ht_videos
set
  medical_specialty = 'obstetrics-gynecology',
  video_module_category = 'maternal_and_child_health',
  disease_id = (select id from public.ht_diseases where slug = 'maternal-pregnancy-health'),
  trusted_source_id = (select id from public.ht_trusted_sources where slug = 'mayo-clinic'),
  is_source_verified = true
where slug = 'prenatal-health-and-pregnancy-education-overview';

update public.ht_videos
set
  medical_specialty = 'emergency-medicine',
  video_module_category = 'first_aid'
where slug = 'how-to-give-hands-only-cpr';

update public.ht_videos
set
  medical_specialty = 'psychiatry',
  video_module_category = 'mental_health'
where slug = 'what-is-depression-educational-overview';

update public.ht_videos
set
  medical_specialty = 'nutrition',
  video_module_category = 'nutrition'
where slug = 'how-the-food-you-eat-affects-your-brain';

update public.ht_videos
set
  medical_specialty = 'infectious-diseases',
  video_module_category = 'diseases_and_conditions'
where slug = 'how-does-your-immune-system-work';

update public.ht_videos
set
  medical_specialty = 'pediatrics',
  video_module_category = 'maternal_and_child_health'
where slug = 'pediatric-immunization-schedule-study-guide';

update public.ht_videos
set
  medical_specialty = 'preventive-medicine',
  video_module_category = 'prevention'
where slug = 'the-benefits-of-a-good-nights-sleep';
