import { Check } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { GrowthRecommendation } from "@/types/database";

export function RoadmapCard({ rec, index }: { rec: GrowthRecommendation; index: number }) {
  return (
    <Card>
      <div className="mb-2 flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-blue text-xs font-bold text-white">
          {index + 1}
        </span>
        <h3 className="font-semibold">{rec.title}</h3>
      </div>
      <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">{rec.reason}</p>
      <div className="mb-3 flex flex-wrap gap-2">
        <Badge>Impact: {rec.estimated_impact}</Badge>
        <Badge>Difficulty: {rec.difficulty}</Badge>
        <Badge>{rec.estimated_time}</Badge>
      </div>
      <ul className="space-y-1.5">
        {rec.checklist.map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-sm">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-green" />
            {item}
          </li>
        ))}
      </ul>
    </Card>
  );
}
