import "server-only";
import { appConfig } from "@/lib/config/env";

const ALLOWED_EXTENSIONS = [".csv"];
const ALLOWED_MIME_TYPES = ["text/csv", "application/vnd.ms-excel", "application/csv", ""];

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

/** Defense in depth: extension, MIME type, AND size are all checked server-side —
 *  client-side validation is a UX nicety, never trusted alone. */
export function validateUploadFile(file: { name: string; type: string; size: number }): FileValidationResult {
  const lowerName = file.name.toLowerCase();
  const hasValidExtension = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  if (!hasValidExtension) {
    return { valid: false, error: "Only .csv files are supported." };
  }

  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return { valid: false, error: "Invalid file type detected." };
  }

  const maxBytes = appConfig.maxUploadSizeMb * 1024 * 1024;
  if (file.size > maxBytes) {
    return { valid: false, error: `File exceeds the ${appConfig.maxUploadSizeMb}MB limit.` };
  }

  if (file.size === 0) {
    return { valid: false, error: "File is empty." };
  }

  return { valid: true };
}
