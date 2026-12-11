"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock } from "lucide-react";
import { toast } from "sonner";
import { Button, Card, Input } from "@/components/ui/primitives";

const DEMO_ACCOUNTS = [
  { label: "Buyer (Kestrel Capital)", email: "buyer@kestrelcapital.africa", pass: "CharterlyBuyer!2026" },
  { label: "Seller (Zuri Pay / Regional)", email: "seller@zuripay.ke", pass: "CharterlySeller!2026" },
  { label: "Seller (PayNest NG)", email: "seller@paynest.ng", pass: "CharterlySeller!2026" },
  { label: "Professional / Employer", email: "talent@charterlypartners.africa", pass: "CharterlyPro!2026" },
  { label: "Compliance Admin", email: "admin@charterly.africa", pass: "CharterlyAdmin!2026" },
];

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect");

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Sign in failed");
        return;
      }
      toast.success(`Signed in as ${data.user.fullName}`);

      if (redirectTarget && redirectTarget.startsWith("/")) {
        router.push(redirectTarget);
      } else if (data.user.role === "ADMIN") {
        router.push("/admin");
      } else if (data.user.role === "SELLER") {
        router.push("/dashboard/seller");
      } else if (data.user.role === "PROFESSIONAL") {
        router.push("/dashboard/professional");
      } else {
        router.push("/dashboard/buyer");
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <Card className="p-6 sm:p-8">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
          <Lock className="h-3.5 w-3.5" />
          Institutional Sign In
        </div>
        <h1 className="mt-2 text-2xl font-semibold text-[var(--foreground)]">
          Access your Charterly workspace
        </h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Manage NDAs, confidential data rooms, indicative offers, and compliance listings.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium">Work email</label>
            <Input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-medium">Password</label>
              <Link href="/forgot-password" className="text-xs text-[var(--primary)] hover:underline">
                Forgot password?
              </Link>
            </div>
            <Input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={loading} className="w-full rounded-full">
            {loading ? "Authenticating..." : "Sign in"}
          </Button>
        </form>

        <p className="mt-5 text-center text-xs text-[var(--muted-foreground)]">
          New to Charterly?{" "}
          <Link href="/register" className="font-medium text-[var(--primary)] hover:underline">
            Create an account
          </Link>
        </p>

        {/* Demo Sandbox Helper */}
        <div className="mt-6 border-t border-[var(--border)] pt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            Demonstration Sandbox Accounts
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => {
                  setEmail(acc.email);
                  setPassword(acc.pass);
                }}
                className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--foreground)] hover:border-[var(--primary)]"
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense fallback={<div className="mx-auto max-w-md px-4 py-14" />}>
      <LoginFormInner />
    </React.Suspense>
  );
}
