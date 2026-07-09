"use client";
import { RadialBarChart, RadialBar, ResponsiveContainer } from "recharts";

export function BusinessScoreGauge({ score }: { score: number }) {
  const data = [{ name: "score", value: score, fill: score >= 70 ? "#22B573" : score >= 40 ? "#F59E0B" : "#EF4444" }];
  return (
    <div className="relative h-48 w-48">
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart innerRadius="70%" outerRadius="100%" data={data} startAngle={90} endAngle={-270}>
          <RadialBar dataKey="value" background cornerRadius={12} max={100} />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-bold">{score}</span>
        <span className="text-xs text-slate-500">/ 100</span>
      </div>
    </div>
  );
}
