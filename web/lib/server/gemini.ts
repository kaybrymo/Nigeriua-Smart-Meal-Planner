import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";

// The most Gemini may write. Its hidden "thinking" can count towards this too, so the shown text has its own cap.
const MAX_OUTPUT_TOKENS = 4096;
export const MAX_ANSWER_CHARS = 6000;

/** Cuts an over-long answer at the end of a line. */
function capAnswer(text: string): string {
  if (text.length <= MAX_ANSWER_CHARS) return text;
  const cut = text.slice(0, MAX_ANSWER_CHARS - 1);
  const line = cut.lastIndexOf("\n");
  return `${(line > MAX_ANSWER_CHARS / 2 ? cut.slice(0, line) : cut).trimEnd()}…`;
}

/** Calls Gemini with the given key. Returns null on any failure so callers can fall back. */
export async function askGemini(prompt: string, key: string): Promise<string | null> {
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { maxOutputTokens: MAX_OUTPUT_TOKENS } }),
      signal: AbortSignal.timeout(45_000),
    });
    if (!res.ok) {
      console.warn("Gemini returned", res.status);
      return null;
    }
    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    return typeof text === "string" && text.trim() ? capAnswer(text) : null;
  } catch (e) {
    // Only the kind of error: the message of a refused header can repeat the key.
    console.warn("Gemini request failed", (e as Error).name);
    return null;
  }
}

// Personal keys are encrypted at rest with a key derived from AUTH_SECRET (AES-256-GCM).
function encKey(): Buffer {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be set to at least 32 characters");
  return createHash("sha256").update(`gemini-key:${s}`).digest();
}

export function encryptSecret(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encKey(), iv);
  const body = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), body].map((b) => b.toString("base64url")).join(".");
}

export function decryptSecret(stored: string): string | null {
  try {
    const [iv, tag, body] = stored.split(".").map((p) => Buffer.from(p, "base64url"));
    const decipher = createDecipheriv("aes-256-gcm", encKey(), iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(body), decipher.final()]).toString("utf8");
  } catch {
    return null;
  }
}
