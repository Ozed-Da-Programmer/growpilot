import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 px-6 py-12 dark:border-slate-800">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-slate-500 sm:flex-row">
        <p>© {new Date().getFullYear()} GrowthPilot AI. All rights reserved.</p>
        <div className="flex gap-6">
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="#pricing">Pricing</Link>
        </div>
      </div>
    </footer>
  );
}
