import type { NotificationType } from "@prisma/client";
import { Resend } from "resend";
import { prisma } from "@/lib/db";
import { getServerEnv, isResendConfigured } from "@/lib/env";

export interface DispatchNotificationInput {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  actionUrl?: string;
  sendEmail?: boolean;
  emailSubject?: string;
}

export async function dispatchNotification(input: DispatchNotificationInput) {
  const notification = await prisma.notification.create({
    data: {
      userId: input.userId,
      type: input.type,
      title: input.title,
      message: input.message,
      actionUrl: input.actionUrl ?? null,
    },
  });

  if (input.sendEmail) {
    const user = await prisma.user.findUnique({
      where: { id: input.userId },
      select: { email: true, fullName: true, notificationPref: true },
    });

    if (user?.email) {
      await sendTransactionalEmail({
        toEmail: user.email,
        subject: input.emailSubject ?? `[Charterly] ${input.title}`,
        htmlBody: buildEmailHtml(user.fullName, input.title, input.message, input.actionUrl),
      });
    }
  }

  return notification;
}

export async function sendTransactionalEmail(params: {
  toEmail: string;
  subject: string;
  htmlBody: string;
}) {
  const env = getServerEnv();

  if (isResendConfigured()) {
    try {
      const resend = new Resend(env.RESEND_API_KEY);
      const response = await resend.emails.send({
        from: env.EMAIL_FROM,
        to: params.toEmail,
        subject: params.subject,
        html: params.htmlBody,
      });

      if (response.error) {
        return prisma.emailOutbox.create({
          data: {
            toEmail: params.toEmail,
            subject: params.subject,
            htmlBody: params.htmlBody,
            provider: "RESEND",
            status: "FAILED",
            errorMessage: response.error.message,
          },
        });
      }

      return prisma.emailOutbox.create({
        data: {
          toEmail: params.toEmail,
          subject: params.subject,
          htmlBody: params.htmlBody,
          provider: "RESEND",
          providerId: response.data?.id ?? null,
          status: "SENT",
          sentAt: new Date(),
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown email error";
      return prisma.emailOutbox.create({
        data: {
          toEmail: params.toEmail,
          subject: params.subject,
          htmlBody: params.htmlBody,
          provider: "RESEND",
          status: "FAILED",
          errorMessage: message,
        },
      });
    }
  }

  // Recorded in EmailOutbox when RESEND_API_KEY is not configured in local dev.
  return prisma.emailOutbox.create({
    data: {
      toEmail: params.toEmail,
      subject: params.subject,
      htmlBody: params.htmlBody,
      provider: "LOCAL_OUTBOX",
      status: "LOGGED_DEV_ONLY",
    },
  });
}

function buildEmailHtml(
  recipientName: string,
  title: string,
  message: string,
  actionUrl?: string
): string {
  const { APP_URL } = getServerEnv();
  const safeUrl = actionUrl ? `${APP_URL}${actionUrl.startsWith("/") ? actionUrl : `/${actionUrl}`}` : APP_URL;
  return `
    <div style="font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif; color: #0f172a; max-width: 600px; margin: 0 auto; padding: 32px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <div style="font-size: 14px; font-weight: 700; color: #1f4cff; letter-spacing: 0.04em; text-transform: uppercase; margin-bottom: 16px;">Charterly</div>
      <h1 style="font-size: 20px; font-weight: 600; margin: 0 0 12px 0;">${escapeHtml(title)}</h1>
      <p style="font-size: 14px; line-height: 1.6; color: #475569; margin: 0 0 20px 0;">Hello ${escapeHtml(recipientName)},</p>
      <p style="font-size: 14px; line-height: 1.6; color: #0f172a; margin: 0 0 24px 0;">${escapeHtml(message)}</p>
      <a href="${escapeHtml(safeUrl)}" style="display: inline-block; background: #1f4cff; color: #FFFFFF; text-decoration: none; font-size: 14px; font-weight: 600; padding: 10px 18px; border-radius: 8px;">Open Charterly</a>
      <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 28px 0 16px 0;" />
      <p style="font-size: 12px; color: #64748b; margin: 0;">Charterly is an acquisition marketplace, not a licensing authority. Regulatory change-of-control approvals apply.</p>
    </div>
  `;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
