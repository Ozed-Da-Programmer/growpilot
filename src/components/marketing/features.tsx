"use client";
import { motion } from "framer-motion";
import { BarChart3, Sparkles, TrendingUp, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/card";

const features = [
  {
    icon: BarChart3,
    title: "Instant Business Score",
    description: "A 0–100 score across Sales, Marketing, Customers, Growth, and Operations.",
  },
  {
    icon: Sparkles,
    title: "AI Growth Roadmap™",
    description: "Three high-impact, prioritized recommendations — not a wall of generic advice.",
  },
  {
    icon: TrendingUp,
    title: "Trend Analysis",
    description: "Revenue trends, customer breakdowns, and top categories, visualized clearly.",
  },
  {
    icon: ShieldCheck,
    title: "Private by Default",
    description: "Your data is encrypted at rest and never used to train models.",
  },
];

export function Features() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <div className="mb-12 text-center">
        <h2 className="text-3xl font-bold sm:text-4xl">Everything you need, nothing you don't</h2>
        <p className="mt-3 text-slate-600 dark:text-slate-400">
          Built for freelancers, startups, and agencies who need answers, not dashboards.
        </p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.08 }}
          >
            <Card className="h-full">
              <f.icon className="mb-4 h-8 w-8 text-brand-blue" />
              <h3 className="mb-2 font-semibold">{f.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">{f.description}</p>
            </Card>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
