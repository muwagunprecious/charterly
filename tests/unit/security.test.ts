import { describe, expect, it } from "vitest";
import {
  decryptBuffer,
  encryptBuffer,
  signDownloadPayload,
  verifyDownloadPayload,
} from "@/lib/crypto";
import { validateUploadedFile } from "@/modules/dataroom/storage.service";
import { hasPermission } from "@/modules/auth/rbac";

describe("Cryptographic & Storage Security", () => {
  it("encrypts and decrypts private data room documents with AES-256-GCM", () => {
    const original = Buffer.from("%PDF-1.4\nConfidential audited financial statements");
    const encrypted = encryptBuffer(original);
    expect(encrypted.equals(original)).toBe(false);
    const decrypted = decryptBuffer(encrypted);
    expect(decrypted.equals(original)).toBe(true);

    // Tampering with ciphertext must fail GCM auth tag verification
    const tampered = Buffer.from(encrypted);
    tampered[tampered.length - 1] ^= 0xff;
    expect(() => decryptBuffer(tampered)).toThrow();
  });

  it("validates HMAC signed download tokens and rejects tampering or expiry", () => {
    const validToken = signDownloadPayload({
      docId: "doc-123",
      uid: "user-456",
      exp: Date.now() + 60_000,
    });
    const decoded = verifyDownloadPayload<{ docId: string; uid: string }>(validToken);
    expect(decoded?.docId).toBe("doc-123");
    expect(decoded?.uid).toBe("user-456");

    // Tampered token
    const tampered = `${validToken.slice(0, -3)}xxx`;
    expect(verifyDownloadPayload(tampered)).toBeNull();

    // Expired token
    const expired = signDownloadPayload({
      docId: "doc-123",
      uid: "user-456",
      exp: Date.now() - 1000,
    });
    expect(verifyDownloadPayload(expired)).toBeNull();
  });

  it("enforces MIME type, magic-byte signatures, and path sanitization on uploads", () => {
    const validPdf = validateUploadedFile({
      fileName: "../../../../etc/passwd.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.7\nValid PDF body"),
    });
    expect(validPdf.ok).toBe(true);
    if (validPdf.ok) {
      expect(validPdf.sanitizedName).not.toContain("..");
      expect(validPdf.sanitizedName).not.toContain("/");
    }

    // Spoofed PDF (script disguised as PDF)
    const spoofedPdf = validateUploadedFile({
      fileName: "malware.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("<script>alert(1)</script>"),
    });
    expect(spoofedPdf.ok).toBe(false);

    // Executable rejected
    const exe = validateUploadedFile({
      fileName: "payload.exe",
      mimeType: "application/x-msdownload",
      buffer: Buffer.from("MZ"),
    });
    expect(exe.ok).toBe(false);
  });

  it("enforces strict RBAC boundaries", () => {
    expect(hasPermission("BUYER", "listings:verify")).toBe(false);
    expect(hasPermission("SELLER", "listings:verify")).toBe(false);
    expect(hasPermission("SELLER", "users:manage")).toBe(false);
    expect(hasPermission("PROFESSIONAL", "dataroom:read_authorized")).toBe(false);
    expect(hasPermission("ADMIN", "listings:verify")).toBe(true);
    expect(hasPermission("BUYER", "nda:request")).toBe(true);
  });
});
