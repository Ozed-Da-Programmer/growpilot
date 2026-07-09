"use client";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function ErrorBoundary({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Log server-side details here (Sentry, etc). Never render error.stack to the user.
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 text-center px-6">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="text-slate-500">We've logged the issue. Please try again.</p>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
