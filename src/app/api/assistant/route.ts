import { NextResponse, type NextRequest } from "next/server";
import {
  generateSafePatientEducationResponse,
  type AssistantCitation,
} from "@/lib/safety/medical-assistant-engine";
import { searchHealthKnowledge } from "@/lib/supabase/clinical-repository";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

// Simple sliding-window per-IP rate limiter (protects endpoint without storing query text!)
const RATE_WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 20;
const requestTimestampsByIp = new Map<string, number[]>();

function checkRateLimit(ipKey: string): boolean {
  const now = Date.now();
  const prev = (requestTimestampsByIp.get(ipKey) ?? []).filter(
    (ts) => now - ts < RATE_WINDOW_MS
  );
  if (prev.length >= MAX_REQUESTS_PER_WINDOW) {
    requestTimestampsByIp.set(ipKey, prev);
    return false;
  }
  prev.push(now);
  requestTimestampsByIp.set(ipKey, prev);
  return true;
}

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      {
        error:
          "Too many requests. Please wait one minute before asking another question.",
      },
      { status: 429 }
    );
  }

  let body: { question?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const question =
    typeof body.question === "string" ? body.question.trim().slice(0, 600) : "";

  if (!question) {
    return NextResponse.json(
      { error: "Please enter a health education question." },
      { status: 400 }
    );
  }

  // Retrieve ONLY from approved/published HealthTube knowledge records
  const retrieved = await searchHealthKnowledge(question);

  const primaryDisease =
    retrieved.exactOrPrimaryDisease ?? retrieved.diseases[0] ?? null;

  const diseaseRefs: AssistantCitation[] = [];
  if (primaryDisease && isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const { data: refs } = await supabase
          .from("ht_content_references")
          .select(
            "citation_title, source_organization, reference_url, geographic_scope"
          )
          .eq("entity_type", "disease")
          .eq("entity_id", primaryDisease.id)
          .limit(4);

        (refs ?? []).forEach(
          (r: {
            citation_title: string;
            source_organization: string;
            reference_url: string;
            geographic_scope: "international" | "pakistan";
          }) => {
            diseaseRefs.push({
              title: r.citation_title,
              organization: r.source_organization,
              url: r.reference_url,
              scope: r.geographic_scope,
            });
          }
        );
      }
    } catch {
      // ignore citation join error; primary guide citation still included
    }
  }

  const structuredAnswer = await generateSafePatientEducationResponse(
    question,
    retrieved,
    diseaseRefs
  );

  return NextResponse.json(structuredAnswer, {
    headers: {
      "Cache-Control": "no-store, private",
    },
  });
}
