// Shared domain types — mirror supabase/migrations/0001_init.sql exactly.
// Regenerate/adjust here whenever the schema changes.

export type SubscriptionPlan = "free" | "pro";
export type SubscriptionStatus = "active" | "expired" | "canceled" | "past_due";
export type PaymentStatus = "pending" | "confirmed" | "failed" | "expired";
export type UploadStatus = "pending" | "processing" | "completed" | "failed";
export type ReportStatus = "pending" | "generating" | "completed" | "failed";
export type UserRole = "user" | "admin";

export interface Profile {
  id: string;
  full_name: string | null;
  company_name: string | null;
  role: UserRole;
  is_active: boolean;
  lifetime_report_used: boolean;
  created_at: string;
  updated_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  current_period_start: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  user_id: string;
  subscription_id: string | null;
  nowpayments_invoice_id: string;
  nowpayments_payment_id: string | null;
  amount_usd: number;
  pay_currency: string | null;
  status: PaymentStatus;
  is_sandbox: boolean;
  webhook_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface Upload {
  id: string;
  user_id: string;
  file_name: string;
  storage_path: string;
  mime_type: string;
  file_size_bytes: number;
  row_count: number | null;
  status: UploadStatus;
  error_message: string | null;
  created_at: string;
}

export interface ScoreBreakdown {
  sales: number;
  marketing: number;
  customers: number;
  growth: number;
  operations: number;
}

export interface GrowthRecommendation {
  title: string;
  reason: string;
  estimated_impact: "Low" | "Medium" | "High";
  difficulty: "Easy" | "Medium" | "Hard";
  estimated_time: string;
  checklist: string[];
}

export interface Report {
  id: string;
  user_id: string;
  upload_id: string;
  status: ReportStatus;
  business_score: number | null;
  score_breakdown: ScoreBreakdown | null;
  executive_summary: string | null;
  revenue_summary: Record<string, unknown> | null;
  customer_summary: Record<string, unknown> | null;
  trend_analysis: Record<string, unknown> | null;
  recommendations: GrowthRecommendation[] | null; // exactly 3 when completed
  chart_data: Record<string, unknown> | null;
  pdf_storage_path: string | null;
  error_message: string | null;
  created_at: string;
  completed_at: string | null;
}

export interface Settings {
  user_id: string;
  theme: "light" | "dark" | "system";
  email_notifications: boolean;
  updated_at: string;
}

export interface ActivityLog {
  id: string;
  user_id: string | null;
  action: string;
  metadata: Record<string, unknown> | null;
  ip_address: string | null;
  created_at: string;
}
