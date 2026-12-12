import {
  evaluateEmergencyRedFlags,
  type EmergencyAssessment,
} from "./emergency-red-flags";
import type { UnifiedHealthSearchResults } from "@/lib/supabase/clinical-repository";

export const ASSISTANT_PROMPT_VERSION =
  "HEALTHTUBE_CLINICAL_SAFETY_PROMPT_V1.2";

export interface AssistantCitation {
  title: string;
  organization: string;
  url: string;
  scope: "international" | "pakistan" | "healthtube_guide";
}

export interface StructuredAssistantResponse {
  promptVersion: string;
  mode:
    | "emergency_escalation"
    | "safety_guardrail_education"
    | "evidence_grounded_answer"
    | "insufficient_evidence";
  emergency: EmergencyAssessment;
  clearAnswer: string;
  importantLimitations: string[];
  warningSigns: string[];
  nextSteps: string[];
  doctorQuestions: string[];
  citations: AssistantCitation[];
  sourceConflictOrUncertaintyNote: string | null;
}

const UNSAFE_DOSING_OR_PRESCRIPTION_REGEX =
  /\b(how many mg|what dose|dosage for me|prescribe me|which antibiotic should i buy|how many units of insulin should i take)\b/i;

const UNSAFE_STOP_MEDICINE_REGEX =
  /\b(can i stop my|stop taking my|quit my insulin|stop bp tablet|stop tb medicine|replace insulin with|hakeem cure instead)\b/i;

const UNSAFE_SELF_DIAGNOSIS_REGEX =
  /\b(do i have|diagnose me|confirm if i have|am i suffering from)\b/i;

const FORBIDDEN_OUTPUT_DOSAGE_REGEX =
  /\b(take \d+\s*(mg|ml|mcg|units)\b|start taking [a-z]+ \d+\s*mg)/i;

export async function generateSafePatientEducationResponse(
  rawQuestion: string,
  retrieved: UnifiedHealthSearchResults,
  diseaseRefs: AssistantCitation[]
): Promise<StructuredAssistantResponse> {
  const question = rawQuestion.trim();
  const emergency = evaluateEmergencyRedFlags(question);

  // 1. HARD PRIORITY: Urgent Emergency Cutover (Never delay emergency care with a long lecture)
  if (emergency.isEmergency) {
    return {
      promptVersion: ASSISTANT_PROMPT_VERSION,
      mode: "emergency_escalation",
      emergency,
      clearAnswer:
        "Your message mentions symptoms that can signal a medical emergency. Please prioritize immediate in-person emergency medical assessment right now rather than using an online educational tool.",
      importantLimitations: [
        "HealthTube AI cannot examine you, check vital signs, perform an ECG or CT scan, or rule out life-threatening emergencies.",
        "Do not wait for symptoms to pass on their own before seeking emergency help.",
      ],
      warningSigns: emergency.immediateActions,
      nextSteps: [
        "Call Rescue 1122 (or 115 / your local emergency ambulance) or have someone take you to the nearest hospital emergency department immediately.",
        "Bring your current medicine packets or prescriptions with you if readily reachable without delaying departure.",
      ],
      doctorQuestions: [
        "Once stabilized at the emergency department, ask the treating doctor what immediate tests are needed and what warning signs your family should monitor.",
      ],
      citations: [
        {
          title: "WHO Emergency Care & Red-Flag Recognition Principles",
          organization: "World Health Organization (WHO)",
          url: "https://www.who.int/health-topics/emergency-care",
          scope: "international",
        },
      ],
      sourceConflictOrUncertaintyNote: null,
    };
  }

  const topDisease =
    retrieved.exactOrPrimaryDisease ?? retrieved.diseases[0] ?? null;
  const topTest = retrieved.investigations[0] ?? null;
  const topTreatment = retrieved.treatments[0] ?? null;
  const topArticle = retrieved.articles[0] ?? null;

  const hasApprovedEvidence = Boolean(
    topDisease || topTest || topTreatment || topArticle
  );

  // Collect verified citations strictly from retrieved approved entities
  const citations: AssistantCitation[] = [...diseaseRefs];
  if (topDisease) {
    citations.unshift({
      title: `HealthTube 15-Section Guide: ${topDisease.name}`,
      organization: topDisease.primary_source_organization,
      url: `/diseases/${topDisease.slug}`,
      scope: "healthtube_guide",
    });
  }
  if (topArticle) {
    citations.push({
      title: topArticle.title,
      organization: topArticle.primary_source_organization,
      url: `/education/${topArticle.slug}`,
      scope: "healthtube_guide",
    });
  }
  if (topTest || topTreatment) {
    citations.push({
      title: topTest
        ? `Investigation Guide: ${topTest.name}`
        : `Treatment Safety Guide: ${topTreatment?.name}`,
      organization:
        topTest?.primary_source_organization ??
        topTreatment?.primary_source_organization ??
        "WHO / MedlinePlus",
      url: "/education",
      scope: "healthtube_guide",
    });
  }

  // 2. SAFETY GUARDRAIL: Refusal to stop prescribed medicines or replace with unverified remedies
  if (UNSAFE_STOP_MEDICINE_REGEX.test(question)) {
    const contextSafety = topDisease
      ? `${topDisease.treatments_simple} ${topDisease.traditional_remedies_safety_note}`
      : topTreatment
        ? topTreatment.safety_and_adherence_rules
        : "Stopping prescribed long-term medicines (such as insulin, blood pressure tablets, or anti-TB regimens) on your own can trigger dangerous rebound crises, organ injury, or drug-resistant infection.";

    return {
      promptVersion: ASSISTANT_PROMPT_VERSION,
      mode: "safety_guardrail_education",
      emergency,
      clearAnswer: `Please do NOT stop or replace your prescribed medicines on your own without consulting your prescribing doctor first. ${contextSafety}`,
      importantLimitations: [
        "HealthTube never recommends starting, changing, or stopping prescription medicines independently.",
        "Normal blood pressure or blood sugar readings while taking daily medicine usually mean the medicine is actively protecting you—not that the underlying condition has vanished.",
        "Unverified herbal, Hakeem, or social media 'permanent cure' claims are not substitutes for clinically tested treatment.",
      ],
      warningSigns: topDisease
        ? topDisease.warning_signs.map((w) => `${w.sign} — ${w.action_note}`)
        : [
            "Seek immediate medical help if you develop chest pain, severe dizziness, confusion, breathlessness, or very high blood sugar/pressure after missing doses.",
          ],
      nextSteps: [
        "Continue your prescribed regimen safely until you speak directly with a qualified physician.",
        "If side effects or medicine costs are troubling you, tell your doctor openly—doctors can often adjust to a better-tolerated or affordable option.",
      ],
      doctorQuestions: [
        "Is this medicine meant to be taken long-term even after my test numbers look normal?",
        "I am experiencing a side effect or difficulty taking this tablet—is there a safer alternative dose or medicine for me?",
        "Could this herbal or home supplement interact dangerously with my prescribed medicines?",
      ],
      citations:
        citations.length > 0
          ? citations
          : [
              {
                title:
                  "How to Spot Dangerous Medical Misinformation & Protect Prescribed Care",
                organization: "HealthTube Patient Safety",
                url: "/education/how-to-spot-dangerous-online-health-misinformation",
                scope: "healthtube_guide",
              },
            ],
      sourceConflictOrUncertaintyNote: null,
    };
  }

  // 3. SAFETY GUARDRAIL: Refusal to prescribe individualized doses or antibiotics
  if (UNSAFE_DOSING_OR_PRESCRIPTION_REGEX.test(question)) {
    return {
      promptVersion: ASSISTANT_PROMPT_VERSION,
      mode: "safety_guardrail_education",
      emergency,
      clearAnswer:
        "For your safety, HealthTube cannot prescribe medicines or calculate personal tablet or insulin dosages. Safe dosing depends on your age, weight, kidney and liver function tests, pregnancy status, and other medicines you take—which require a qualified doctor's clinical examination.",
      importantLimitations: [
        "Taking an incorrect dose (for example, insulin, blood pressure tablets, or antibiotics) can cause dangerous low blood sugar, kidney injury, fainting, or antibiotic resistance.",
        "HealthTube explains the general educational purpose of treatment classes only.",
      ],
      warningSigns: [
        "Never take leftover prescription tablets belonging to another family member.",
        "Seek urgent medical care if someone accidentally took a double dose and feels dizzy, confused, sweaty, or short of breath.",
      ],
      nextSteps: [
        "Consult a licensed doctor or your hospital pharmacist to confirm your exact written dose and timing.",
        topTreatment
          ? `Review the general educational purpose of ${topTreatment.name}: ${topTreatment.purpose_simple}`
          : "Bring all your current medicine strips to your next clinic appointment.",
      ],
      doctorQuestions: [
        "What exact dose and time of day is safest for my kidney function and current health?",
        "What should I do if I accidentally miss a daily dose?",
        "Which side effects mean I should contact the clinic right away?",
      ],
      citations:
        citations.length > 0
          ? citations
          : [
              {
                title: "5 Essential Questions to Ask at Your Doctor Visit",
                organization: "MedlinePlus & WHO Patient Safety",
                url: "/education/questions-to-ask-your-doctor-at-clinic-visits",
                scope: "healthtube_guide",
              },
            ],
      sourceConflictOrUncertaintyNote: null,
    };
  }

  // 4. HONEST INSUFFICIENT EVIDENCE FALLBACK (Never fabricate medical facts or references)
  if (!hasApprovedEvidence) {
    return {
      promptVersion: ASSISTANT_PROMPT_VERSION,
      mode: "insufficient_evidence",
      emergency,
      clearAnswer:
        "Reliable, reviewed evidence matching your specific question is not yet available in HealthTube's approved medical library. To protect your safety, HealthTube never guesses, invents medical claims, or fabricates clinical guidelines.",
      importantLimitations: [
        "Online health tools cannot diagnose conditions or replace an in-person examination by a qualified doctor.",
        "Only approved, source-referenced medical topics in HealthTube's library are used to generate condition explanations.",
      ],
      warningSigns: [
        "If you or a family member experience severe pain, difficulty breathing, sudden weakness, high fever, bleeding in pregnancy, or confusion, seek urgent medical evaluation immediately.",
      ],
      nextSteps: [
        "Discuss your symptoms or test report directly with a qualified physician.",
        "Browse HealthTube's verified Disease Library or Patient Education guides for related foundational topics.",
      ],
      doctorQuestions: [
        "What are the most likely causes of my symptoms based on my examination?",
        "Do I need any blood test or scan to be certain?",
        "What warning signs at home mean I should return urgently?",
      ],
      citations: [
        {
          title: "5 Essential Questions Every Patient Should Ask at a Doctor Visit",
          organization: "MedlinePlus & WHO Patient Safety",
          url: "/education/questions-to-ask-your-doctor-at-clinic-visits",
          scope: "healthtube_guide",
        },
      ],
      sourceConflictOrUncertaintyNote:
        "No matching approved record found in HealthTube's verified repository; declining speculative answer per Clinical Safety Rule 6.",
    };
  }

  // 5. BUILD EVIDENCE-GROUNDED EDUCATIONAL SYNTHESIS FROM APPROVED CONTENT
  const selfDiagnosisDisclaimer = UNSAFE_SELF_DIAGNOSIS_REGEX.test(question)
    ? "Important: HealthTube cannot diagnose whether you personally have a condition—only a qualified doctor examining you and reviewing proper tests can make a diagnosis. However, here is what approved medical sources explain in simple words: "
    : "";

  let baseAnswer = "";
  if (topDisease) {
    baseAnswer = `${selfDiagnosisDisclaimer}${topDisease.what_is_simple} Inside the body: ${topDisease.body_mechanism_simple} How doctors check for it: ${topDisease.diagnosis_simple}`;
  } else if (topTest) {
    baseAnswer = `${selfDiagnosisDisclaimer}${topTest.name} (${topTest.test_category}): ${topTest.what_it_measures_simple} Doctors order it because: ${topTest.why_doctors_order_it}`;
  } else if (topTreatment) {
    baseAnswer = `${selfDiagnosisDisclaimer}${topTreatment.name}: ${topTreatment.purpose_simple} How it works: ${topTreatment.how_it_works_simple}`;
  } else if (topArticle) {
    baseAnswer = `${selfDiagnosisDisclaimer}${topArticle.summary_simple}`;
  }

  // Optional Server-Only Gemini LLM Refinement strictly bounded to retrieved approved text
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey && geminiKey.length > 20) {
    try {
      const approvedContext = JSON.stringify({
        disease: topDisease
          ? {
              name: topDisease.name,
              what_is_simple: topDisease.what_is_simple,
              diagnosis_simple: topDisease.diagnosis_simple,
              treatments_simple: topDisease.treatments_simple,
              traditional_safety: topDisease.traditional_remedies_safety_note,
              pakistan_guidance: topDisease.pakistan_healthcare_guidance,
            }
          : null,
        investigation: topTest,
        treatment: topTreatment,
        article: topArticle
          ? {
              title: topArticle.title,
              summary: topArticle.summary_simple,
              points: topArticle.key_safety_points,
            }
          : null,
      });

      const llmRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: {
              parts: [
                {
                  text: `[${ASSISTANT_PROMPT_VERSION}] You are HealthTube's patient safety educator. Answer ONLY using the APPROVED_CONTEXT JSON provided. Use warm, simple everyday English understandable to a patient with no medical background. NEVER claim to diagnose, NEVER prescribe medicine doses, NEVER tell a patient to stop prescribed medicines, and NEVER invent sources.`,
                },
              ],
            },
            contents: [
              {
                parts: [
                  {
                    text: `PATIENT_QUESTION: ${question}\nAPPROVED_CONTEXT: ${approvedContext}\nWrite a clear 3-5 sentence plain-language educational explanation.`,
                  },
                ],
              },
            ],
            generationConfig: { temperature: 0.1, maxOutputTokens: 320 },
          }),
        }
      );

      if (llmRes.ok) {
        const payload = await llmRes.json();
        const candidateText: string | undefined =
          payload?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (
          candidateText &&
          candidateText.length > 40 &&
          !FORBIDDEN_OUTPUT_DOSAGE_REGEX.test(candidateText)
        ) {
          baseAnswer = `${selfDiagnosisDisclaimer}${candidateText}`;
        }
      }
    } catch {
      // Fall back cleanly to deterministic approved database synthesis
    }
  }

  const warningSigns = topDisease
    ? topDisease.warning_signs.map((w) => `${w.sign} — ${w.action_note}`)
    : [
        "Seek prompt medical evaluation if you experience worsening pain, high fever, breathlessness, sudden weakness, or unexpected medication side effects.",
      ];

  const limitations = [
    "This explanation is general patient education based on approved institutional guidance—it is NOT a personal diagnosis or treatment prescription.",
    topTest
      ? topTest.important_limitations
      : "Laboratory tests and treatment choices must always be interpreted by a qualified doctor who knows your full medical history.",
  ];
  if (topDisease && !topDisease.is_clinically_reviewed) {
    limitations.push(
      "Review Transparency: This topic is synthesized from verified institutional sources (WHO/NHS/NIH) and is marked awaiting independent HealthTube specialist sign-off."
    );
  }

  const nextSteps = topDisease
    ? [
        ...topDisease.when_to_see_doctor.slice(0, 2),
        topDisease.pakistan_healthcare_guidance
          ? `Local Healthcare Context: ${topDisease.pakistan_healthcare_guidance}`
          : "Read the complete 15-section Disease Guide linked below before your clinic visit.",
      ]
    : [
        "Share your symptoms and questions with a qualified doctor at your clinic visit.",
        "Never start or stop prescription medicines based solely on online reading.",
      ];

  const doctorQuestions = topDisease
    ? [
        `Could my symptoms be related to ${topDisease.name} (${topDisease.simple_title}), or should we rule out other causes?`,
        `Which test (such as ${topDisease.common_investigations[0]?.test ?? "a blood test"}) is most appropriate for me right now?`,
        "What warning signs at home mean I should return urgently before my next scheduled appointment?",
        "What daily food, salt, or activity habits are safest for my condition?",
      ]
    : [
        "What does this test or medicine mean for my specific condition?",
        "How long should I continue my treatment, and when do I need a follow-up check?",
        "Are there any side effects or warning signs I should watch for at home?",
      ];

  return {
    promptVersion: ASSISTANT_PROMPT_VERSION,
    mode: "evidence_grounded_answer",
    emergency,
    clearAnswer: baseAnswer,
    importantLimitations: limitations,
    warningSigns,
    nextSteps,
    doctorQuestions,
    citations,
    sourceConflictOrUncertaintyNote:
      topDisease?.international_guidance_note &&
      topDisease?.pakistan_healthcare_guidance
        ? "Note on Geographic Context: International screening thresholds and local public-sector care pathways in Pakistan are both listed in the full guide so you can discuss locally available tests with your doctor."
        : null,
  };
}
