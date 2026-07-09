import "server-only";
import { geminiConfig } from "@/lib/config/env";
import { buildAnalysisPrompt } from "@/lib/ai/prompts";

export interface AnalysisResult {
  executive_summary: string;
  revenue_summary: Record<string, unknown>;
  customer_summary: Record<string, unknown>;
  trend_analysis: Record<string, unknown>;
  score_breakdown: {
    sales: number;
    marketing: number;
    customers: number;
    growth: number;
    operations: number;
  };
  business_score: number;
  recommendations: Array<{
    title: string;
    reason: string;
    estimated_impact: "Low" | "Medium" | "High";
    difficulty: "Easy" | "Medium" | "Hard";
    estimated_time: string;
    checklist: string[];
  }>;
  chart_data: Record<string, unknown>;
}

/**
 * Runs the CSV data through Gemini (free tier — see DEPLOYMENT.md for the
 * data-usage tradeoff that comes with $0 cost) and returns strictly-typed,
 * validated JSON. Truncates the sample sent to the model — we never need
 * every row to get a reliable analysis, and it keeps request size predictable.
 */
export async function analyzeCsvData(
  rows: Record<string, string>[],
  columns: string[]
): Promise<AnalysisResult> {
  const sampleRows = rows.slice(0, 200);
  const csvSample = [
    columns.join(","),
    ...sampleRows.map((row) => columns.map((c) => row[c] ?? "").join(",")),
  ].join("\n");

  const prompt = buildAnalysisPrompt(csvSample, rows.length, columns);

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${geminiConfig.model}:generateContent?key=${geminiConfig.apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 4096,
          responseMimeType: "application/json",
        },
      }),
    }
  );

  if (!res.ok) {
    if (res.status === 429) {
      throw new Error("AI analysis is rate-limited right now (free tier). Please try again shortly.");
    }
    throw new Error(`AI analysis request failed: ${res.status}`);
  }

  const data = await res.json();
  const text: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("AI analysis returned no content.");
  }

  const cleaned = text.replace(/```json|```/g, "").trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error("AI analysis returned malformed JSON.");
  }

  return validateAnalysisResult(parsed);
}

function validateAnalysisResult(data: unknown): AnalysisResult {
  const d = data as Partial<AnalysisResult>;
  if (
    !d ||
    typeof d.executive_summary !== "string" ||
    !Array.isArray(d.recommendations) ||
    d.recommendations.length !== 3 ||
    typeof d.business_score !== "number"
  ) {
    throw new Error("AI analysis result failed shape validation.");
  }
  return d as AnalysisResult;
}
