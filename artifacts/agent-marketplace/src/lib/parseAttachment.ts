import * as mammoth from "mammoth";
import * as XLSX from "xlsx";
import * as pdfjsLib from "pdfjs-dist";
// @ts-ignore - vite worker import
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl as string;

const MAX_CHARS_PER_FILE = 200_000;
const MAX_FILE_BYTES = 25 * 1024 * 1024;

export type AttachmentKind = "pdf" | "docx" | "xlsx" | "csv" | "text";

export interface ParsedAttachment {
  name: string;
  size: number;
  kind: AttachmentKind;
  text: string;
  truncated: boolean;
}

function detectKind(file: File): AttachmentKind | null {
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf")) return "pdf";
  if (name.endsWith(".docx")) return "docx";
  if (name.endsWith(".xlsx") || name.endsWith(".xls")) return "xlsx";
  if (name.endsWith(".csv")) return "csv";
  if (name.endsWith(".txt") || name.endsWith(".md") || name.endsWith(".json")) return "text";
  return null;
}

function clip(text: string): { text: string; truncated: boolean } {
  if (text.length <= MAX_CHARS_PER_FILE) return { text, truncated: false };
  return {
    text:
      text.slice(0, MAX_CHARS_PER_FILE) +
      `\n\n[... attachment truncated; ${text.length - MAX_CHARS_PER_FILE} more characters omitted ...]`,
    truncated: true,
  };
}

async function readPdf(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const doc = await pdfjsLib.getDocument({ data: buf }).promise;
  const pages: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const text = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
    if (text) pages.push(`--- Page ${i} ---\n${text}`);
  }
  return pages.join("\n\n");
}

async function readDocx(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer: buf });
  return result.value.trim();
}

async function readXlsx(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: "array" });
  const parts: string[] = [];
  for (const sheetName of wb.SheetNames) {
    const sheet = wb.Sheets[sheetName];
    const csv = XLSX.utils.sheet_to_csv(sheet, { blankrows: false });
    if (csv.trim()) parts.push(`--- Sheet: ${sheetName} ---\n${csv.trim()}`);
  }
  return parts.join("\n\n");
}

async function readText(file: File): Promise<string> {
  return (await file.text()).trim();
}

export async function parseAttachment(file: File): Promise<ParsedAttachment> {
  if (file.size > MAX_FILE_BYTES) {
    throw new Error(
      `${file.name} is larger than 25 MB. Please attach a smaller file.`,
    );
  }
  const kind = detectKind(file);
  if (!kind) {
    throw new Error(
      `${file.name}: unsupported file type. Use PDF, Word (.docx), Excel (.xlsx), CSV, or text files.`,
    );
  }

  let raw: string;
  try {
    switch (kind) {
      case "pdf":
        raw = await readPdf(file);
        break;
      case "docx":
        raw = await readDocx(file);
        break;
      case "xlsx":
        raw = await readXlsx(file);
        break;
      case "csv":
      case "text":
        raw = await readText(file);
        break;
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`Could not read ${file.name}: ${msg}`);
  }

  if (!raw.trim()) {
    throw new Error(
      `${file.name} appears to be empty or unreadable (e.g. a scanned PDF without text).`,
    );
  }

  const { text, truncated } = clip(raw);
  return { name: file.name, size: file.size, kind, text, truncated };
}

export function buildContextWithAttachments(
  context: string,
  attachments: ParsedAttachment[],
): string {
  const base = context.trim();
  if (attachments.length === 0) return base;

  const blocks = attachments.map(
    (a) => `=== Attachment: ${a.name} (${a.kind.toUpperCase()}) ===\n${a.text}`,
  );

  return [base, blocks.join("\n\n")].filter(Boolean).join("\n\n");
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
