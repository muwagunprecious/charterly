import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import type { DataRoomCategory, UserRole } from "@prisma/client";
import { prisma } from "@/lib/db";
import {
  decryptBuffer,
  encryptBuffer,
  sha256Hex,
  signDownloadPayload,
  verifyDownloadPayload,
} from "@/lib/crypto";
import { getServerEnv, isSupabaseStorageConfigured } from "@/lib/env";
import { calculateDataRoomReadinessPct } from "@/modules/businesses/financials";
import { recordAuditLog } from "@/modules/audit/audit.service";

const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB
const LOCAL_STORAGE_ROOT = path.resolve(process.cwd(), ".charterly-storage");

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "text/csv",
  "text/plain",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

export function validateUploadedFile(params: {
  fileName: string;
  mimeType: string;
  buffer: Buffer;
}): { ok: true; sanitizedName: string } | { ok: false; error: string } {
  if (params.buffer.byteLength === 0) {
    return { ok: false, error: "Uploaded file is empty" };
  }
  if (params.buffer.byteLength > MAX_FILE_SIZE_BYTES) {
    return { ok: false, error: "File exceeds 20 MB maximum limit" };
  }
  if (!ALLOWED_MIME_TYPES.has(params.mimeType)) {
    return {
      ok: false,
      error: "Unsupported file type. Allowed: PDF, DOCX, XLSX, CSV, TXT, PNG, JPEG.",
    };
  }

  // Magic-byte signature check for binary formats
  if (params.mimeType === "application/pdf") {
    const header = params.buffer.subarray(0, 5).toString("ascii");
    if (header !== "%PDF-") {
      return { ok: false, error: "File content does not match PDF header signature" };
    }
  } else if (params.mimeType === "image/png") {
    const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
    if (!params.buffer.subarray(0, 4).equals(pngSig)) {
      return { ok: false, error: "File content does not match PNG signature" };
    }
  } else if (params.mimeType === "image/jpeg") {
    if (params.buffer[0] !== 0xff || params.buffer[1] !== 0xd8) {
      return { ok: false, error: "File content does not match JPEG signature" };
    }
  } else if (
    params.mimeType === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
    params.mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    if (params.buffer[0] !== 0x50 || params.buffer[1] !== 0x4b) {
      return { ok: false, error: "Office document content does not match ZIP/OOXML signature" };
    }
  }

  const base = path.basename(params.fileName).replace(/[^a-zA-Z0-9._-]/g, "_");
  return { ok: true, sanitizedName: base || `document_${Date.now()}` };
}

export async function storePrivateFile(params: {
  folder: string;
  fileName: string;
  mimeType: string;
  buffer: Buffer;
}): Promise<{ storageProvider: string; storageKey: string; sha256Hash: string }> {
  const safeFolder = params.folder.replace(/[^a-zA-Z0-9/_-]/g, "");
  const uniqueName = `${Date.now()}-${crypto.randomUUID()}-${params.fileName}`;
  const storageKey = `${safeFolder}/${uniqueName}`;
  const sha256Hash = sha256Hex(params.buffer);

  if (isSupabaseStorageConfigured()) {
    const env = getServerEnv();
    const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false },
    });
    const { error } = await supabase.storage
      .from(env.SUPABASE_STORAGE_BUCKET)
      .upload(storageKey, params.buffer, {
        contentType: params.mimeType,
        upsert: false,
      });

    if (error) {
      throw new Error(`Supabase private storage upload failed: ${error.message}`);
    }
    return { storageProvider: "SUPABASE_PRIVATE", storageKey, sha256Hash };
  }

  // Local encrypted private storage outside public/
  const encrypted = encryptBuffer(params.buffer);
  const fullPath = path.resolve(LOCAL_STORAGE_ROOT, `${storageKey}.enc`);
  if (!fullPath.startsWith(LOCAL_STORAGE_ROOT)) {
    throw new Error("Invalid storage path traversal attempt");
  }
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, encrypted);

  return { storageProvider: "LOCAL_PRIVATE", storageKey, sha256Hash };
}

export async function readPrivateFile(params: {
  storageProvider: string;
  storageKey: string;
}): Promise<Buffer> {
  if (params.storageProvider === "SUPABASE_PRIVATE") {
    const env = getServerEnv();
    if (!isSupabaseStorageConfigured()) {
      throw new Error("Supabase private storage credentials are not configured");
    }
    const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false },
    });
    const { data, error } = await supabase.storage
      .from(env.SUPABASE_STORAGE_BUCKET)
      .download(params.storageKey);
    if (error || !data) {
      throw new Error(`Failed to fetch file from private bucket: ${error?.message ?? "Missing"}`);
    }
    return Buffer.from(await data.arrayBuffer());
  }

  const fullPath = path.resolve(LOCAL_STORAGE_ROOT, `${params.storageKey}.enc`);
  if (!fullPath.startsWith(LOCAL_STORAGE_ROOT)) {
    throw new Error("Invalid storage path");
  }
  const encrypted = await fs.readFile(fullPath);
  return decryptBuffer(encrypted);
}

/**
 * Generates a short-lived (5 minute) signed token bound to a specific user and document.
 */
export function createSignedDocumentDownloadToken(params: {
  documentId: string;
  userId: string;
  ttlMs?: number;
}): string {
  return signDownloadPayload({
    docId: params.documentId,
    uid: params.userId,
    exp: Date.now() + (params.ttlMs ?? 5 * 60 * 1000),
  });
}

export function verifySignedDocumentDownloadToken(token: string): {
  docId: string;
  uid: string;
  exp: number;
} | null {
  return verifyDownloadPayload<{ docId: string; uid: string; exp: number }>(token);
}

/**
 * Verifies whether a user is authorized to view/download documents in a Data Room.
 * Strictly requires Admin, Business Owner, OR an active non-revoked, non-expired DataRoomAccess
 * backed by a SIGNED_ACTIVE NDA.
 */
export async function authorizeDataRoomAccess(params: {
  dataRoomId: string;
  userId: string;
  userRole: UserRole;
}): Promise<{ authorized: boolean; reason: string; isOwnerOrAdmin: boolean }> {
  if (params.userRole === "ADMIN") {
    return { authorized: true, reason: "ADMIN_OVERSIGHT", isOwnerOrAdmin: true };
  }

  const room = await prisma.dataRoom.findUnique({
    where: { id: params.dataRoomId },
    include: {
      business: {
        select: { ownerId: true, listing: { select: { id: true } } },
      },
    },
  });

  if (!room) {
    return { authorized: false, reason: "DATA_ROOM_NOT_FOUND", isOwnerOrAdmin: false };
  }

  if (room.business.ownerId === params.userId) {
    return { authorized: true, reason: "SELLER_OWNER", isOwnerOrAdmin: true };
  }

  if (room.isLocked) {
    return { authorized: false, reason: "DATA_ROOM_LOCKED", isOwnerOrAdmin: false };
  }

  const access = await prisma.dataRoomAccess.findUnique({
    where: {
      dataRoomId_userId: {
        dataRoomId: params.dataRoomId,
        userId: params.userId,
      },
    },
  });

  if (!access || access.revokedAt) {
    return { authorized: false, reason: "NO_ACTIVE_ACCESS", isOwnerOrAdmin: false };
  }

  if (access.expiresAt && access.expiresAt < new Date()) {
    return { authorized: false, reason: "ACCESS_EXPIRED", isOwnerOrAdmin: false };
  }

  // Verify underlying NDA is genuinely SIGNED_ACTIVE and not expired/revoked
  if (room.business.listing?.id) {
    const nda = await prisma.ndaRequest.findUnique({
      where: {
        listingId_buyerId: {
          listingId: room.business.listing.id,
          buyerId: params.userId,
        },
      },
      select: { status: true, expiresAt: true, revokedAt: true },
    });

    if (
      !nda ||
      nda.status !== "SIGNED_ACTIVE" ||
      nda.revokedAt ||
      (nda.expiresAt && nda.expiresAt < new Date())
    ) {
      return { authorized: false, reason: "NDA_NOT_ACTIVE", isOwnerOrAdmin: false };
    }
  }

  return { authorized: true, reason: "NDA_AUTHORIZED", isOwnerOrAdmin: false };
}

export async function uploadDataRoomDocument(params: {
  businessId: string;
  uploaderId: string;
  uploaderRole: UserRole;
  category: DataRoomCategory;
  title: string;
  description?: string;
  fileName: string;
  mimeType: string;
  buffer: Buffer;
  expiresAt?: Date | null;
}) {
  const business = await prisma.business.findUnique({
    where: { id: params.businessId },
    include: { dataRoom: true, listing: true },
  });

  if (!business) {
    throw new Error("Business not found");
  }
  if (business.ownerId !== params.uploaderId && params.uploaderRole !== "ADMIN") {
    throw new Error("Forbidden: only the business owner or an administrator can upload data room files");
  }

  const validation = validateUploadedFile({
    fileName: params.fileName,
    mimeType: params.mimeType,
    buffer: params.buffer,
  });
  if (!validation.ok) {
    throw new Error(validation.error);
  }

  let dataRoomId = business.dataRoom?.id;
  if (!dataRoomId) {
    const createdRoom = await prisma.dataRoom.create({
      data: { businessId: business.id, readinessPct: 0 },
    });
    dataRoomId = createdRoom.id;
  }

  const stored = await storePrivateFile({
    folder: `businesses/${business.id}/dataroom`,
    fileName: validation.sanitizedName,
    mimeType: params.mimeType,
    buffer: params.buffer,
  });

  // Check if an existing document with same title & category exists to increment version
  const existing = await prisma.dataRoomDocument.findFirst({
    where: {
      dataRoomId,
      category: params.category,
      title: params.title,
      deletedAt: null,
    },
    orderBy: { version: "desc" },
  });

  const doc = await prisma.dataRoomDocument.create({
    data: {
      dataRoomId,
      uploadedById: params.uploaderId,
      category: params.category,
      title: params.title,
      description: params.description ?? null,
      isAvailable: true,
      isConfidential: true,
      storageProvider: stored.storageProvider,
      storageKey: stored.storageKey,
      fileName: validation.sanitizedName,
      mimeType: params.mimeType,
      fileSizeBytes: params.buffer.byteLength,
      sha256Hash: stored.sha256Hash,
      version: existing ? existing.version + 1 : 1,
      verificationTier: params.uploaderRole === "ADMIN" ? "ADMIN_REVIEWED" : "SELLER_SUBMITTED",
      expiresAt: params.expiresAt ?? null,
    },
  });

  if (existing) {
    await prisma.dataRoomDocument.update({
      where: { id: existing.id },
      data: { replacedById: doc.id, deletedAt: new Date() },
    });
  }

  const allDocs = await prisma.dataRoomDocument.findMany({
    where: { dataRoomId, deletedAt: null },
    select: { isAvailable: true },
  });
  const readinessPct = calculateDataRoomReadinessPct(allDocs);

  await prisma.dataRoom.update({
    where: { id: dataRoomId },
    data: { readinessPct },
  });

  if (business.listing) {
    await prisma.businessListing.update({
      where: { id: business.listing.id },
      data: { dataRoomReadinessPct: readinessPct },
    });
  }

  await recordAuditLog({
    actorId: params.uploaderId,
    actorRole: params.uploaderRole,
    action: "DATAROOM_DOCUMENT_UPLOADED",
    targetType: "DataRoomDocument",
    targetId: doc.id,
    metadata: {
      businessId: business.id,
      category: params.category,
      fileName: validation.sanitizedName,
      version: doc.version,
      sha256Hash: stored.sha256Hash,
    },
  });

  return doc;
}
