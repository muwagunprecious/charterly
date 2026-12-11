"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { Button, Card, Input, Select } from "@/components/ui/primitives";

export default function RegisterPage() {
  const router = useRouter();
  const { registerDemo } = useDemoStore();
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [role, setRole] = React.useState<"BUYER" | "SELLER" | "PROFESSIONAL">("BUYER");
  const [companyName, setCompanyName] = React.useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    registerDemo({ fullName, email, role, companyName: companyName || `${fullName} Holdings` });
    toast.success("Demo account created");
    if (role === "SELLER") router.push("/dashboard/seller");
    else if (role === "PROFESSIONAL") router.push("/dashboard/professional");
    else router.push("/dashboard/buyer");
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <Card className="p-6 sm:p-8">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
          <ShieldCheck className="h-3.5 w-3.5" />
          Demo Registration
        </div>
        <h1 className="mt-2 text-2xl font-semibold text-[var(--foreground)]">Join Charterly</h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Select your transaction role for this browser demo session.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium">Account role</label>
            <Select
              value={role}
              onChange={(e) => setRole(e.target.value as "BUYER" | "SELLER" | "PROFESSIONAL")}
            >
              <option value="BUYER">Buyer / Institutional Investor</option>
              <option value="SELLER">Seller / Licensed Institution</option>
              <option value="PROFESSIONAL">Professional / Finance Employer</option>
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Full name</label>
            <Input required value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Organization / Institution</label>
            <Input required value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Work email</label>
            <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Password</label>
            <Input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full">
            Create demo account
          </Button>
        </form>

        <p className="mt-5 text-center text-xs text-[var(--muted-foreground)]">
          Already registered?{" "}
          <Link href="/login" className="font-medium text-[var(--primary)] hover:underline">
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}
