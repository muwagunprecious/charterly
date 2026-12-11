"use client";

import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button, Card } from "@/components/ui/primitives";

export default function VerifyEmailPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <Card className="p-8 text-center">
        <CheckCircle2 className="mx-auto h-9 w-9 text-[var(--primary)]" />
        <h1 className="mt-3 text-xl font-semibold">Demo Verification Active</h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Sandbox accounts are pre-verified for immediate frontend exploration.
        </p>
        <div className="mt-6">
          <Link href="/login">
            <Button>Continue to Charterly</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
