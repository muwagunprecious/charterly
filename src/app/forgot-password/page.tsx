"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button, Card, Input } from "@/components/ui/primitives";

export default function ForgotPasswordPage() {
  const [email, setEmail] = React.useState("");
  const [done, setDone] = React.useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setDone(true);
    toast.success("Demo password reset instructions noted");
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <Card className="p-6 sm:p-8">
        <h1 className="text-2xl font-semibold text-[var(--foreground)]">Reset your password</h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Demo mode — use any sandbox quick-fill account on the sign in page.
        </p>

        {done ? (
          <div className="mt-6 space-y-4">
            <p className="text-sm">Password reset simulation completed for {email}.</p>
            <Link href="/login">
              <Button className="w-full">Return to sign in</Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium">Work email</label>
              <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <Button type="submit" className="w-full">
              Send reset instructions
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}
