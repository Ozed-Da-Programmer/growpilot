import Link from "next/link";
import { Lock } from "lucide-react";

/** Wraps Pro-only content: renders it blurred with an upgrade prompt on top,
 *  per spec — locked features stay visible but blurred, never hidden entirely. */
export function LockedOverlay({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative">
      <div className="pointer-events-none select-none blur-sm">{children}</div>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-2xl bg-white/70 dark:bg-slate-950/70">
        <Lock className="h-6 w-6 text-brand-blue" />
        <p className="text-center text-sm font-medium">
          Upgrade to Pro to unlock your AI Growth Blueprint
        </p>
        <Link href="/billing" className="rounded-xl bg-brand-blue px-4 py-2 text-sm font-medium text-white">
          Upgrade to Pro
        </Link>
      </div>
    </div>
  );
}
