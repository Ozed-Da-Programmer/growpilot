import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-lg font-bold">
          Growth<span className="text-brand-green">Pilot</span>{" "}
          <span className="text-slate-400">AI</span>
        </Link>
        <div className="hidden items-center gap-8 text-sm font-medium sm:flex">
          <Link href="#pricing">Pricing</Link>
          <Link href="/login">Log in</Link>
        </div>
        <Link href="/register">
          <Button size="sm">Get started</Button>
        </Link>
      </nav>
    </header>
  );
}
