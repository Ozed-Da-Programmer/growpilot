import type { ScoreBreakdown as ScoreBreakdownType } from "@/types/database";

const labels: Record<keyof ScoreBreakdownType, string> = {
  sales: "Sales",
  marketing: "Marketing",
  customers: "Customers",
  growth: "Growth",
  operations: "Operations",
};

export function ScoreBreakdown({ breakdown }: { breakdown: ScoreBreakdownType }) {
  return (
    <div className="space-y-3">
      {(Object.keys(labels) as Array<keyof ScoreBreakdownType>).map((key) => (
        <div key={key}>
          <div className="mb-1 flex justify-between text-sm">
            <span>{labels[key]}</span>
            <span className="font-medium">{breakdown[key]}/100</span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-2 rounded-full bg-gradient-to-r from-brand-blue to-brand-green"
              style={{ width: `${breakdown[key]}%` }}
            />
          </div>
        </div>
      ))}
      <p className="pt-2 text-xs text-slate-400">
        This score is AI-generated guidance based on the data you provided — not financial advice.
      </p>
    </div>
  );
}
