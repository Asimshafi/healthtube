interface VisualMedicalDiagramProps {
  diagramKey: string;
  diseaseName: string;
}

const DIAGRAM_CONFIGS: Record<
  string,
  {
    title: string;
    steps: Array<{ step: string; label: string; detail: string }>;
  }
> = {
  glucose_insulin_pathway: {
    title: "Visual Pathway: How Insulin Unlocks Cells for Blood Sugar",
    steps: [
      {
        step: "1. Food -> Glucose",
        label: "Stomach & Bloodstream",
        detail: "Carbohydrates break down into glucose (sugar) entering the blood.",
      },
      {
        step: "2. Insulin Key",
        label: "Pancreas Signal",
        detail: "Healthy pancreas releases insulin hormone like a key for cells.",
      },
      {
        step: "3. In Diabetes",
        label: "Blocked Entry",
        detail:
          "Missing or resisted insulin traps excess sugar in blood vessels.",
      },
    ],
  },
  arterial_pressure_vessel: {
    title: "Visual Diagram: Healthy Artery Flow vs. High Blood Pressure",
    steps: [
      {
        step: "1. Normal Artery",
        label: "Flexible Vessel Wall",
        detail: "Blood flows smoothly at healthy pressure (< 120/80 mmHg).",
      },
      {
        step: "2. Narrowed / Stiff",
        label: "High Wall Force",
        detail:
          "Tightened vessels force the heart to pump harder (>= 140/90 mmHg).",
      },
      {
        step: "3. Organ Protection",
        label: "Salt Cut + Daily Tablet",
        detail: "Consistent daily control protects brain, heart, and kidneys.",
      },
    ],
  },
  fast_stroke_signs: {
    title: "Visual F.A.S.T. Stroke Emergency Check",
    steps: [
      {
        step: "F — Face",
        label: "Ask to Smile",
        detail: "Does one side of the face droop or feel numb?",
      },
      {
        step: "A — Arm & S — Speech",
        label: "Raise Arms & Speak",
        detail: "Does one arm drift down or does speech sound slurred?",
      },
      {
        step: "T — Time",
        label: "Call Rescue 1122",
        detail: "Rush to a CT-equipped hospital immediately. No food/aspirin yet.",
      },
    ],
  },
  lung_airway_infection: {
    title: "Visual Guide: How 6-Month Anti-TB Treatment Cures Lung TB",
    steps: [
      {
        step: "1. Airborne Germ",
        label: "Lung Inflammation",
        detail: "TB bacteria cause >2-week cough, evening fever, weight loss.",
      },
      {
        step: "2. Weeks 1–4",
        label: "Symptoms Improve",
        detail: "Medicines reduce active germs, though hidden bacteria remain.",
      },
      {
        step: "3. Month 6 Complete",
        label: "Full Cure",
        detail: "Finishing every daily tablet eliminates hidden germs and prevents resistance.",
      },
    ],
  },
  liver_protection: {
    title: "Visual Guide: Hepatitis B Transmission Prevention & Liver Care",
    steps: [
      {
        step: "1. Blood Route Only",
        label: "Syringes & Blades",
        detail: "Spreads via blood/needles or birth—NOT shared meals or hugs.",
      },
      {
        step: "2. Silent Carrier",
        label: "HBsAg Blood Test",
        detail: "Detects virus early before liver scarring (cirrhosis) develops.",
      },
      {
        step: "3. Shield Family",
        label: "Vaccine + New Syringe",
        detail: "Birth-dose & EPI vaccines plus 6-month doctor monitoring protect liver.",
      },
    ],
  },
};

export function VisualMedicalDiagram({
  diagramKey,
  diseaseName,
}: VisualMedicalDiagramProps) {
  const cfg = DIAGRAM_CONFIGS[diagramKey] ?? {
    title: `Visual Body Pathway: Understanding ${diseaseName}`,
    steps: [
      {
        step: "1. Early Changes",
        label: "Inside the Body",
        detail: "Condition begins quietly at the tissue or vessel level.",
      },
      {
        step: "2. Medical Check",
        label: "Accurate Testing",
        detail: "Clinical exam and targeted lab/imaging tests confirm the cause.",
      },
      {
        step: "3. Safe Management",
        label: "Evidence-Based Care",
        detail: "Timely medical care prevents long-term organ complications.",
      },
    ],
  };

  return (
    <figure
      aria-label={cfg.title}
      className="mt-4 rounded-2xl border border-clinical-100 bg-clinical-50/50 p-4 sm:p-5"
    >
      <figcaption className="text-xs font-extrabold uppercase tracking-wider text-clinical-700 mb-3">
        {cfg.title}
      </figcaption>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {cfg.steps.map((item, idx) => (
          <div
            key={idx}
            className="relative rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs"
          >
            <div className="flex items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-clinical-700 text-xs font-extrabold text-white">
                {idx + 1}
              </span>
              <span className="text-xs font-extrabold text-clinical-700">
                {item.step}
              </span>
            </div>
            <p className="mt-2 text-sm font-bold text-navy-950">{item.label}</p>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              {item.detail}
            </p>
          </div>
        ))}
      </div>
    </figure>
  );
}
