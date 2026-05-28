import fs from "fs";
import path from "path";
import crypto from "crypto";

/**
 * Saves a base64 encoded file to local uploads directory.
 * If the input is not a base64 string, returns it as-is.
 * @param base64Str Base64 representation (optionally with data URI scheme prefix)
 * @returns Saved file path relative to uploads, e.g. "/uploads/<uuid>.<ext>"
 */
export function saveBase64Image(base64Str: string): string {
  if (!base64Str) return base64Str;
  
  // If it's already a relative path or a direct URL, don't write again
  if (!base64Str.startsWith("data:image/")) {
    return base64Str;
  }

  // 1. Extract format and data
  const matches = base64Str.match(/^data:image\/([a-zA-Z+-]+);base64,(.+)$/);
  if (!matches || matches.length !== 3) {
    return base64Str;
  }

  const ext = matches[1] === "jpeg" ? "jpg" : matches[1];
  const data = matches[2];
  const buffer = Buffer.from(data, "base64");

  // 2. Ensure uploads directory exists
  const uploadsDir = path.join(process.cwd(), "uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  // 3. Generate filename and write file
  const filename = `${crypto.randomUUID()}.${ext}`;
  const filePath = path.join(uploadsDir, filename);
  fs.writeFileSync(filePath, buffer);

  return `/uploads/${filename}`;
}

/**
 * Iterates over attachments (or a single attachment) and converts any base64 values
 */
export function processAttachments(attachments: string[] | undefined | null): string[] {
  if (!attachments || !Array.isArray(attachments)) return [];
  return attachments.map(item => saveBase64Image(item));
}
