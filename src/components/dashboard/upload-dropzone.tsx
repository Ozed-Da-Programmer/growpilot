"use client";
import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { UploadCloud, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

type Stage = "idle" | "uploading" | "analyzing" | "error";

export function UploadDropzone() {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>("idle");
  const [error, setError] = useState<string | null>(null);
  const [upgradeRequired, setUpgradeRequired] = useState(false);

  const handleFile = useCallback(
    async (file: File) => {
      setStage("uploading");
      setError(null);
      setUpgradeRequired(false);

      try {
        const formData = new FormData();
        formData.append("file", file);

        const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
        const uploadJson = await uploadRes.json();

        if (!uploadRes.ok) {
          setError(uploadJson.error ?? "Upload failed.");
          setUpgradeRequired(Boolean(uploadJson.upgradeRequired));
          setStage("error");
          return;
        }

        setStage("analyzing");
        const analyzeRes = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ uploadId: uploadJson.uploadId }),
        });
        const analyzeJson = await analyzeRes.json();

        if (!analyzeRes.ok) {
          setError(analyzeJson.error ?? "Analysis failed.");
          setUpgradeRequired(Boolean(analyzeJson.upgradeRequired));
          setStage("error");
          return;
        }

        router.push(`/reports/${analyzeJson.reportId}`);
      } catch {
        setError("Something went wrong. Please try again.");
        setStage("error");
      }
    },
    [router]
  );

  return (
    <div
      className="rounded-2xl border-2 border-dashed border-slate-300 p-12 text-center dark:border-slate-700"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const file = e.dataTransfer.files[0];
        if (file) handleFile(file);
      }}
    >
      {stage === "idle" || stage === "error" ? (
        <>
          <UploadCloud className="mx-auto mb-4 h-10 w-10 text-slate-400" />
          <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">
            Drag and drop a CSV file here, or click to browse
          </p>
          <input
            id="file-input"
            type="file"
            accept=".csv"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
          <label htmlFor="file-input">
            <Button type="button" onClick={() => document.getElementById("file-input")?.click()}>
              Choose file
            </Button>
          </label>
          {error && (
            <div className="mt-4 flex items-center justify-center gap-2 text-sm text-red-600">
              <AlertCircle className="h-4 w-4" />
              {error}
              {upgradeRequired && (
                <a href="/billing" className="ml-1 underline">
                  Upgrade to Pro
                </a>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-brand-blue" />
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {stage === "uploading" ? "Uploading your file..." : "Generating your AI Growth Roadmap..."}
          </p>
        </div>
      )}
    </div>
  );
}
