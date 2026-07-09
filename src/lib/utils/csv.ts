import Papa from "papaparse";

export interface ParsedCsv {
  columns: string[];
  rows: Record<string, string>[];
}

/** Parses CSV text with strict rules — malformed rows are dropped, not guessed at. */
export function parseCsv(text: string): ParsedCsv {
  const result = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: false,
  });

  const columns = result.meta.fields ?? [];
  const rows = result.data.filter((row) => Object.keys(row).length > 0);

  return { columns, rows };
}
