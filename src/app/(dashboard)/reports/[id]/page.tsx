import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BusinessScoreGauge } from "@/components/charts/business-score-gauge";
import { RevenueTrendChart } from "@/components/charts/revenue-trend-chart";
import { CustomerBreakdownChart } from "@/components/charts/customer-breakdown-chart";
import { TopCategoriesChart } from "@/components/charts/top-categories-chart";
import { ScoreBreakdown } from "@/components/reports/score-breakdown";
import { RoadmapCard } from "@/components/reports/roadmap-card";
import { LockedOverlay } from "@/components/reports/locked-overlay";
import type { ScoreBreakdown as ScoreBreakdownType, GrowthRecommendation } from "@/types/database";

export const metadata = { title: "Report" };

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: report } = await supabase.from("reports").select("*").eq("id", id).single();
  if (!report) notFound();

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("plan")
    .eq("user_id", user.id)
    .eq("status", "active")
    .maybeSingle();
  const isPro = subscription?.plan === "pro";

  if (report.status === "generating") {
    return <p className="text-sm text-slate-500">Your report is still generating — refresh in a moment.</p>;
  }
  if (report.status === "failed") {
    return <p className="text-sm text-red-600">This report failed to generate. Please try uploading again.</p>;
  }

  const chartData = (report.chart_data ?? {}) as {
    revenue_trend?: Array<{ label: string; value: number }>;
    customer_breakdown?: Array<{ label: string; value: number }>;
    top_categories?: Array<{ label: string; value: number }>;
  };
  const scoreBreakdown = report.score_breakdown as ScoreBreakdownType | null;
  const recommendations = report.recommendations as GrowthRecommendation[] | null;

  const roadmapContent = (
    <div className="grid gap-6 lg:grid-cols-3">
      {(recommendations ?? []).map((rec, i) => (
        <RoadmapCard key={i} rec={rec} index={i} />
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Your Report</h1>
        {isPro && (
          <form action={`/api/reports/${report.id}/pdf`} method="GET">
            <Button variant="outline" size="sm" type="submit">
              Export PDF
            </Button>
          </form>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Executive Summary</CardTitle>
        </CardHeader>
        <p className="text-sm text-slate-600 dark:text-slate-400">{report.executive_summary}</p>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="flex flex-col items-center justify-center">
          <CardTitle className="mb-4">Business Score</CardTitle>
          {report.business_score !== null && <BusinessScoreGauge score={report.business_score} />}
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Score Breakdown</CardTitle>
          </CardHeader>
          {scoreBreakdown && <ScoreBreakdown breakdown={scoreBreakdown} />}
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Revenue Trend</CardTitle>
          </CardHeader>
          <RevenueTrendChart data={chartData.revenue_trend ?? []} />
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Customer Breakdown</CardTitle>
          </CardHeader>
          <CustomerBreakdownChart data={chartData.customer_breakdown ?? []} />
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top Categories</CardTitle>
        </CardHeader>
        <TopCategoriesChart data={chartData.top_categories ?? []} />
      </Card>

      <div>
        <h2 className="mb-4 text-xl font-bold">AI Growth Roadmap™</h2>
        {isPro ? roadmapContent : <LockedOverlay>{roadmapContent}</LockedOverlay>}
      </div>
    </div>
  );
}
