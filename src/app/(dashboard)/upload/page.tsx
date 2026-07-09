import { UploadDropzone } from "@/components/dashboard/upload-dropzone";

export const metadata = { title: "Upload" };

export default function UploadPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-2 text-2xl font-bold">Upload your business data</h1>
      <p className="mb-8 text-sm text-slate-500">
        CSV files only. We'll generate your Business Score and AI Growth Roadmap in about a minute.
      </p>
      <UploadDropzone />
    </div>
  );
}
