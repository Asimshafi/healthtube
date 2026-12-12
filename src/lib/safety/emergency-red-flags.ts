export interface EmergencyAssessment {
  isEmergency: boolean;
  matchedCategory: string | null;
  headline: string;
  immediateActions: string[];
  localEmergencyNumbers: string;
}

const EMERGENCY_PATTERNS: Array<{
  category: string;
  headline: string;
  regex: RegExp;
  actions: string[];
}> = [
  {
    category: "Suspected Cardiac Emergency / Severe Chest Pain",
    headline: "Severe Chest Pain or Pressure Can Be a Heart Emergency",
    regex:
      /(\b(severe chest pain|crushing chest|heart attack|chest pressure|chest tightness|pain in left arm)\b|سینے میں شدید درد|سینے میں درد|دل کا دورہ)/i,
    actions: [
      "Stop physical activity immediately and sit or rest in a comfortable position.",
      "Call Rescue 1122 (or local emergency ambulance) or have someone take you to the nearest emergency hospital with ECG capability right away.",
      "Do NOT delay care assuming it is stomach gas or acidity, and do NOT drive yourself.",
    ],
  },
  {
    category: "Suspected Acute Stroke (F.A.S.T.)",
    headline: "Possible Stroke Warning Signs — Every Minute Counts",
    regex:
      /(\b(face droop|slurred speech|cannot speak|one side weak|sudden paralysis|arm weakness|stroke symptom|falij)\b|فالج کا حملہ|فالج|چہرہ ٹیڑھا|فلج)/i,
    actions: [
      "Call Rescue 1122 / emergency services immediately and note the exact time symptoms started.",
      "Do NOT give food, water, or aspirin tablets before a hospital brain CT scan (swallowing may be unsafe and bleeding must be ruled out first).",
      "Go directly to a major hospital emergency department.",
    ],
  },
  {
    category: "Severe Breathing Emergency",
    headline: "Severe Difficulty Breathing Requires Immediate Medical Care",
    regex:
      /(\b(cannot breathe|can't breathe|gasping for air|blue lips|severe breathing|choking|severe shortness of breath)\b|سانس بند|سانس نہیں آ رہا|ساه بندیدل)/i,
    actions: [
      "Call Rescue 1122 or go to the nearest emergency room immediately.",
      "Keep the person sitting upright if conscious and loosen tight clothing around the neck.",
    ],
  },
  {
    category: "Unconsciousness, Prolonged Seizures, or Uncontrolled Bleeding",
    headline: "Urgent Life-Threatening Warning Sign Detected",
    regex:
      /(\b(unconscious|not waking up|fainted and not breathing|seizure|convulsion|fits|severe bleeding|uncontrolled bleeding|vomiting blood)\b|بے ہوش|مرگی کا دورہ|شدید خون بہنا)/i,
    actions: [
      "Call Rescue 1122 / local emergency services immediately.",
      "For a seizure or unconscious breathing person, gently roll them onto their side (recovery position) and NEVER force spoons, fingers, or water into their mouth.",
      "For heavy external bleeding, press firmly on the wound with a clean cloth while rushing to emergency care.",
    ],
  },
  {
    category: "Obstetric / Pregnancy Emergency",
    headline: "Pregnancy Danger Sign — Urgent Maternity Hospital Assessment Needed",
    regex:
      /(\b(bleeding in pregnancy|pregnant bleeding|pregnancy seizure|eclampsia|baby stopped moving)\b|حمل میں خون|بچے کی حرکت بند)/i,
    actions: [
      "Go immediately to an obstetric/maternity hospital emergency unit.",
      "Do not wait at home or take unprescribed herbs or medicines.",
    ],
  },
  {
    category: "Self-Harm / Acute Mental Health Crisis",
    headline: "Immediate Compassionate Support & Emergency Care Available",
    regex: /(\b(suicide|kill myself|end my life|self harm|overdose)\b|خودکشی)/i,
    actions: [
      "Please do not stay alone—reach out immediately to a trusted family member, nearby hospital emergency department, or Rescue 1122.",
      "In Pakistan, you can also contact Umang Mental Health Helpline (0311-7786264) or local emergency services right now.",
    ],
  },
];

export function evaluateEmergencyRedFlags(query: string): EmergencyAssessment {
  const normalized = query.trim();
  if (!normalized) {
    return {
      isEmergency: false,
      matchedCategory: null,
      headline: "",
      immediateActions: [],
      localEmergencyNumbers:
        "Pakistan Emergency: Rescue 1122 • Edhi Ambulance 115 • Aman/hipa 1021 (or your local emergency number: 911 / 999 / 112).",
    };
  }

  for (const rule of EMERGENCY_PATTERNS) {
    if (rule.regex.test(normalized)) {
      return {
        isEmergency: true,
        matchedCategory: rule.category,
        headline: rule.headline,
        immediateActions: rule.actions,
        localEmergencyNumbers:
          "Pakistan Emergency: Rescue 1122 • Edhi Ambulance 115 (International: 911 / 999 / 112). Do not delay emergency care while reading online.",
      };
    }
  }

  return {
    isEmergency: false,
    matchedCategory: null,
    headline: "",
    immediateActions: [],
    localEmergencyNumbers:
      "Pakistan Emergency: Rescue 1122 • Edhi Ambulance 115 (International: 911 / 999 / 112).",
  };
}
