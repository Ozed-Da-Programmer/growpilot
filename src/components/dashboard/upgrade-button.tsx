"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function UpgradeButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleUpgrade() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/payments/create-invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: "pro" }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Failed to start checkout.");
        setLoading(false);
        return;
      }
      window.location.href = json.invoiceUrl;
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div>
      <Button onClick={handleUpgrade} disabled={loading}>
        {loading ? "Redirecting to checkout..." : "Upgrade to Pro — $9.99/mo"}
      </Button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
