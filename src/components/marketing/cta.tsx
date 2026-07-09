import Link from "next/link";
import { Button } from "@/components/ui/button";

export function CTA() {
  return (
    <section className="mx-auto max-w-4xl px-6 py-20 text-center">
      <div className="rounded-2xl bg-gradient-to-r from-brand-blue to-brand-green p-12 text-white">
        <h2 className="text-3xl font-bold">Ready to see what your data is telling you?</h2>
        <p className="mt-3 text-white/90">Your first report is free. No credit card required.</p>
        <Link href="/register" className="mt-8 inline-block">
          <Button size="lg" variant="outline" className="border-white bg-white text-brand-blue hover:bg-slate-50">
            Get started free
          </Button>
        </Link>
      </div>
    </section>
  );
}
