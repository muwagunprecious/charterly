"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Button, Card, Input } from "@/components/ui/primitives";

function ForgotPasswordInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [email, setEmail] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [done, setDone] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(token ? { token, newPassword } : { email }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Request failed");
        return;
      }
      setDone(true);
      toast.success(data.message || "Request processed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <Card className="p-6 sm:p-8">
        <h1 className="text-2xl font-semibold text-[var(--foreground)]">
          {token ? "Set new password" : "Reset your password"}
        </h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          {token
            ? "Enter a strong replacement password for your Charterly account."
            : "Enter your work email and we will queue a password reset token."}
        </p>

        {done ? (
          <div className="mt-6 space-y-4">
            <p className="text-sm text-[var(--foreground)]">
              {token ? "Password updated successfully." : "If the email is registered, a reset link has been sent."}
            </p>
            <Link href="/login">
              <Button className="w-full rounded-full">Return to sign in</Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {token ? (
              <div>
                <label className="mb-1 block text-xs font-medium">New password (min 8 chars)</label>
                <Input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
            ) : (
              <div>
                <label className="mb-1 block text-xs font-medium">Work email</label>
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            )}
            <Button type="submit" disabled={loading} className="w-full rounded-full">
              {loading ? "Processing..." : token ? "Update password" : "Send reset instructions"}
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <React.Suspense fallback={<div className="mx-auto max-w-md px-4 py-14" />}>
      <ForgotPasswordInner />
    </React.Suspense>
  );
}
