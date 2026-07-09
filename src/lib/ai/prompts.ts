export function buildAnalysisPrompt(csvSample: string, rowCount: number, columns: string[]) {
  return `You are a senior business analyst. Analyze the following business CSV data and return ONLY valid JSON (no markdown fences, no preamble) matching exactly this shape:

{
  "executive_summary": string,
  "revenue_summary": { "headline": string, "details": string },
  "customer_summary": { "headline": string, "details": string },
  "trend_analysis": { "headline": string, "details": string },
  "score_breakdown": { "sales": number, "marketing": number, "customers": number, "growth": number, "operations": number },
  "business_score": number,
  "recommendations": [
    {
      "title": string,
      "reason": string,
      "estimated_impact": "Low" | "Medium" | "High",
      "difficulty": "Easy" | "Medium" | "Hard",
      "estimated_time": string,
      "checklist": string[]
    }
  ],
  "chart_data": {
    "revenue_trend": [{ "label": string, "value": number }],
    "customer_breakdown": [{ "label": string, "value": number }],
    "top_categories": [{ "label": string, "value": number }]
  }
}

Rules:
- "recommendations" must contain EXACTLY 3 items, each practical and concise, prioritized by impact.
- Each score in "score_breakdown" and "business_score" is an integer 0-100.
- Base every conclusion strictly on the data provided. If a metric can't be determined from the data, say so plainly rather than inventing numbers.
- Do not include any text outside the JSON object.

Dataset: ${rowCount} rows. Columns: ${columns.join(", ")}.

Sample data (first rows, may be truncated):
${csvSample}`;
}
