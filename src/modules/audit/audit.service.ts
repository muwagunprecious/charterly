import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { computeAuditEntryHash } from "@/lib/crypto";

export interface RecordAuditInput {
  actorId?: string | null;
  actorRole?: string | null;
  action: string;
  targetType: string;
  targetId?: string | null;
  metadata?: Record<string, unknown> | null;
  ipAddress?: string | null;
}

/**
 * Appends a tamper-evident hash-chained audit log entry.
 * Each entry commits to the previous entry's SHA-256 digest.
 */
export async function recordAuditLog(input: RecordAuditInput) {
  const latest = await prisma.auditLog.findFirst({
    orderBy: { createdAt: "desc" },
    select: { entryHash: true },
  });

  const prevHash = latest?.entryHash ?? null;
  const timestamp = new Date().toISOString();
  const entryHash = computeAuditEntryHash(prevHash, {
    actorId: input.actorId ?? null,
    actorRole: input.actorRole ?? null,
    action: input.action,
    targetType: input.targetType,
    targetId: input.targetId ?? null,
    metadata: input.metadata ?? null,
    timestamp,
  });

  return prisma.auditLog.create({
    data: {
      actorId: input.actorId ?? null,
      actorRole: input.actorRole ?? null,
      action: input.action,
      targetType: input.targetType,
      targetId: input.targetId ?? null,
      metadata: (input.metadata ?? undefined) as Prisma.InputJsonValue | undefined,
      ipAddress: input.ipAddress ?? null,
      prevHash,
      entryHash,
    },
  });
}

export async function verifyAuditLogChain(limit = 200): Promise<{
  checked: number;
  intact: boolean;
}> {
  const entries = await prisma.auditLog.findMany({
    orderBy: { createdAt: "asc" },
    take: limit,
    select: { id: true, prevHash: true, entryHash: true },
  });

  for (let i = 1; i < entries.length; i += 1) {
    if (entries[i].prevHash !== entries[i - 1].entryHash) {
      return { checked: entries.length, intact: false };
    }
  }
  return { checked: entries.length, intact: true };
}
