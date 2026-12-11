"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, MailCheck } from "lucide-react";
import { Button, Card } from "@/components/ui/primitives";

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = React.useState<"idle" | "verifying" | "verified" | "error">(
    token ? "verifying" : "idle"
  );
  const [message, setMessage] = React.useState("");

  React.useEffect(() => {
    if (!token) return;
    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async (r) => {
        const data = await r.json();
        if (r.ok) {
          setStatus("verified");
          setMessage(`Email ${data.email} verified.`);
        } else {
          setStatus("error");
          setMessage(data.error || "Verification link is invalid or expired.");
        }
      })
      .catch(() => {
        setStatus("error");
        setMessage("Unable to verify email token.");
      });
  }, [token]);

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <Card className="p-8 text-center">
        {status === "verified" ? (
          <CheckCircle2 className="mx-auto h-9 w-9 text-[var(--primary)]" />
        ) : (
          <MailCheck className="mx-auto h-9 w-9 text-[var(--primary)]" />
        )}
        <h1 className="mt-3 text-xl font-semibold">Email Verification</h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          {status === "verifying"
            ? "Verifying your token..."
            : status === "verified"
              ? message
              : status === "error"
                ? message
                : "Open the verification link from your Charterly notification inbox or email outbox."}
        </p>
        <div className="mt-6">
          <Link href="/login">
            <Button className="rounded-full">Continue to Charterly</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <React.Suspense fallback={<div className="mx-auto max-w-md px-4 py-14" />}>
      <VerifyEmailInner />
    </React.Suspense>
  );
}
