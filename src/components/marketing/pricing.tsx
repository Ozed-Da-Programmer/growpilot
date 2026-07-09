import Link from "next/link";
import { Check, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { appConfig } from "@/lib/config/env";

const freeFeatures = [
  { label: "1 lifetime report", included: true },
  { label: "Up to 250 rows, CSV only", included: true },
  { label: "Executive Summary + basic charts", included: true },
  { label: "Business Score & AI Growth Roadmap", included: false },
  { label: "Report history & PDF export", included: false },
];

const proFeatures = [
  { label: "Unlimited uploads & reports", included: true },
  { label: "Full Business Score breakdown", included: true },
  { label: "AI Growth Roadmap™ (3 recommendations)", included: true },
  { label: "Report history", included: true },
  { label: "PDF export & priority processing", included: true },
];

export function Pricing() {
  return (
    <section id="pricing" className="mx-auto max-w-5xl px-6 py-20">
      <div className="mb-12 text-center">
        <h2 className="text-3xl font-bold sm:text-4xl">Simple, honest pricing</h2>
        <p className="mt-3 text-slate-600 dark:text-slate-400">
          Start free. Upgrade when you're ready for the full roadmap.
        </p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <Card>
          <h3 className="text-xl font-semibold">Free</h3>
          <p className="mt-1 text-sm text-slate-500">Try it, no card required</p>
          <p className="mt-6 text-4xl font-bold">$0</p>
          <ul className="mt-6 space-y-3">
            {freeFeatures.map((f) => (
              <li key={f.label} className="flex items-center gap-2 text-sm">
                {f.included ? (
                  <Check className="h-4 w-4 text-brand-green" />
                ) : (
                  <X className="h-4 w-4 text-slate-300" />
                )}
                <span className={f.included ? "" : "text-slate-400"}>{f.label}</span>
              </li>
            ))}
          </ul>
          <Link href="/register" className="mt-8 block">
            <Button variant="outline" className="w-full">
              Start free
            </Button>
          </Link>
        </Card>

        <Card className="border-2 border-brand-blue">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold">Pro</h3>
            <span className="rounded-full bg-brand-blue px-3 py-1 text-xs font-medium text-white">
              Most popular
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">For growing businesses</p>
          <p className="mt-6 text-4xl font-bold">
            ${appConfig.proPlanPriceUsd}
            <span className="text-base font-normal text-slate-500">/month</span>
          </p>
          <ul className="mt-6 space-y-3">
            {proFeatures.map((f) => (
              <li key={f.label} className="flex items-center gap-2 text-sm">
                <Check className="h-4 w-4 text-brand-green" />
                <span>{f.label}</span>
              </li>
            ))}
          </ul>
          <Link href="/register" className="mt-8 block">
            <Button className="w-full">Upgrade to Pro</Button>
          </Link>
        </Card>
      </div>
    </section>
  );
}
