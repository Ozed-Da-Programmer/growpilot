"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="mx-auto max-w-5xl px-6 pb-20 pt-28 text-center">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <span className="mb-6 inline-block rounded-full bg-gradient-to-r from-brand-blue/10 to-brand-green/10 px-4 py-1.5 text-sm font-medium text-brand-blue">
          Business Intelligence Powered by AI
        </span>
        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
          Upload a CSV. Get a{" "}
          <span className="bg-gradient-to-r from-brand-blue to-brand-green bg-clip-text text-transparent">
            Growth Roadmap
          </span>
          .
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600 dark:text-slate-400">
          GrowthPilot AI reads your business data and tells you what happened, why it
          happened, and exactly what to do next — in minutes, not weeks.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link href="/register">
            <Button size="lg">Get your free report</Button>
          </Link>
          <Link href="#pricing">
            <Button size="lg" variant="outline">
              See pricing
            </Button>
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
