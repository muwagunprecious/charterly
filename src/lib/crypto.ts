import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { getServerEnv } from "./env";

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}

export function sha256Hex(input: string | Buffer): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

export function generateRandomToken(byteLength = 32): string {
  return crypto.randomBytes(byteLength).toString("hex");
}

export function encryptBuffer(plaintext: Buffer): Buffer {
  const { DOCUMENT_ENCRYPTION_KEY } = getServerEnv();
  const key = Buffer.from(DOCUMENT_ENCRYPTION_KEY, "hex");
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();
  // Format: [12-byte IV][16-byte AuthTag][Ciphertext]
  return Buffer.concat([iv, authTag, encrypted]);
}

export function decryptBuffer(payload: Buffer): Buffer {
  if (payload.length < 28) {
    throw new Error("Encrypted payload is malformed");
  }
  const { DOCUMENT_ENCRYPTION_KEY } = getServerEnv();
  const key = Buffer.from(DOCUMENT_ENCRYPTION_KEY, "hex");
  const iv = payload.subarray(0, 12);
  const authTag = payload.subarray(12, 28);
  const ciphertext = payload.subarray(28);
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(authTag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
}

export function signDownloadPayload(payload: Record<string, string | number>): string {
  const { FILE_SIGNING_SECRET } = getServerEnv();
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", FILE_SIGNING_SECRET)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${signature}`;
}

export function verifyDownloadPayload<T extends Record<string, unknown>>(token: string): T | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, signature] = parts;
  const { FILE_SIGNING_SECRET } = getServerEnv();
  const expectedSig = crypto
    .createHmac("sha256", FILE_SIGNING_SECRET)
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as T & { exp?: number };
    if (typeof decoded.exp === "number" && Date.now() > decoded.exp) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function computeAuditEntryHash(prevHash: string | null, entryPayload: Record<string, unknown>): string {
  const canonical = JSON.stringify({
    prevHash: prevHash ?? "GENESIS",
    ...entryPayload,
  });
  return sha256Hex(canonical);
}
