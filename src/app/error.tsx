"use client";

import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { Button, Card } from "@/components/ui/primitives";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-lg items-center justify-center px-4 py-20">
      <Card className="w-full p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--status-rejected-bg)] text-[var(--status-rejected-text)]">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-xl font-semibold text-[var(--foreground)]">
          Unable to load this page
        </h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          A server configuration or database connectivity issue occurred. Ensure PostgreSQL
          migrations and environment variables are configured.
        </p>
        {error?.digest ? (
          <p className="mt-2 font-mono text-xs text-[var(--muted-foreground)]">
            Digest: {error.digest}
          </p>
        ) : null}
        <div className="mt-6 flex justify-center gap-3">
          <Button onClick={() => reset()}>Try again</Button>
          <Link href="/">
            <Button variant="secondary">Return home</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
