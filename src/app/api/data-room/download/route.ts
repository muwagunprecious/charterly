import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireApiAuth } from "@/modules/auth/session";
import {
  authorizeDataRoomAccess,
  createSignedDocumentDownloadToken,
  readPrivateFile,
  verifySignedDocumentDownloadToken,
} from "@/modules/dataroom/storage.service";

export async function GET(request: Request) {
  try {
    const auth = await requireApiAuth(["BUYER", "SELLER", "ADMIN"]);
    if ("error" in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");
    const documentId = searchParams.get("documentId");

    // Step 1: Request a short-lived signed download URL
    if (documentId && !token) {
      const doc = await prisma.dataRoomDocument.findUnique({
        where: { id: documentId },
        include: { dataRoom: true },
      });

      if (!doc || doc.deletedAt) {
        return NextResponse.json({ error: "Document not found" }, { status: 404 });
      }

      const accessCheck = await authorizeDataRoomAccess({
        dataRoomId: doc.dataRoomId,
        userId: auth.user.id,
        userRole: auth.user.role,
      });

      if (!accessCheck.authorized) {
        await prisma.dataRoomAccessLog.create({
          data: {
            dataRoomId: doc.dataRoomId,
            documentId: doc.id,
            userId: auth.user.id,
            action: `DENIED_${accessCheck.reason}`,
            ipAddress: request.headers.get("x-forwarded-for") ?? "local",
            userAgent: request.headers.get("user-agent"),
          },
        });
        return NextResponse.json(
          { error: `Access denied (${accessCheck.reason})` },
          { status: 403 }
        );
      }

      if (!doc.storageKey) {
        return NextResponse.json(
          { error: "Document is marked available in checklist but binary file is not uploaded yet" },
          { status: 404 }
        );
      }

      const signedToken = createSignedDocumentDownloadToken({
        documentId: doc.id,
        userId: auth.user.id,
      });

      return NextResponse.json({
        downloadUrl: `/api/data-room/download?token=${encodeURIComponent(signedToken)}`,
        expiresInSeconds: 300,
      });
    }

    // Step 2: Stream decrypted/private file using verified signed token bound to current user
    if (token) {
      const payload = verifySignedDocumentDownloadToken(token);
      if (!payload || payload.uid !== auth.user.id) {
        return NextResponse.json(
          { error: "Download token is invalid, expired, or bound to another user" },
          { status: 403 }
        );
      }

      const doc = await prisma.dataRoomDocument.findUnique({
        where: { id: payload.docId },
      });

      if (!doc || doc.deletedAt || !doc.storageKey) {
        return NextResponse.json({ error: "Document unavailable" }, { status: 404 });
      }

      const accessCheck = await authorizeDataRoomAccess({
        dataRoomId: doc.dataRoomId,
        userId: auth.user.id,
        userRole: auth.user.role,
      });

      if (!accessCheck.authorized) {
        return NextResponse.json({ error: "NDA or data room access no longer active" }, { status: 403 });
      }

      const bytes = await readPrivateFile({
        storageProvider: doc.storageProvider,
        storageKey: doc.storageKey,
      });

      await prisma.dataRoomAccessLog.create({
        data: {
          dataRoomId: doc.dataRoomId,
          documentId: doc.id,
          userId: auth.user.id,
          action: "DOWNLOAD",
          ipAddress: request.headers.get("x-forwarded-for") ?? "local",
          userAgent: request.headers.get("user-agent"),
        },
      });

      return new NextResponse(new Uint8Array(bytes), {
        status: 200,
        headers: {
          "Content-Type": doc.mimeType || "application/octet-stream",
          "Content-Disposition": `attachment; filename="${doc.fileName || "document"}"`,
          "Cache-Control": "private, no-store, max-age=0",
        },
      });
    }

    return NextResponse.json({ error: "documentId or token parameter required" }, { status: 400 });
  } catch (error) {
    console.error("Data room download error:", error);
    return NextResponse.json({ error: "Failed to process download" }, { status: 500 });
  }
}
