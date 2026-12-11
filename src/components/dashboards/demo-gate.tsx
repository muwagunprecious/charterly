"use client";

import { Lock } from "lucide-react";
import { toast } from "sonner";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { Button, Card } from "@/components/ui/primitives";
import type { DemoRole } from "@/lib/demo-data";

export function DemoRoleGate({
  requiredRole,
  demoEmail,
  label,
  children,
}: {
  requiredRole: DemoRole;
  demoEmail: string;
  label: string;
  children: React.ReactNode;
}) {
  const { currentUser, loginDemo } = useDemoStore();

  if (currentUser && (currentUser.role === requiredRole || currentUser.role === "ADMIN")) {
    return <>{children}</>;
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-20">
      <Card className="p-8 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[var(--muted-sage)] text-[var(--primary)]">
          <Lock className="h-5 w-5" />
        </div>
        <h1 className="mt-4 text-xl font-semibold">{label} Workspace</h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Enter this frontend demonstration workspace as <strong>{demoEmail}</strong> to explore all
          interactive workflows.
        </p>
        <div className="mt-6">
          <Button
            onClick={() => {
              const u = loginDemo(demoEmail);
              if (u) toast.success(`Signed in as ${u.fullName}`);
            }}
          >
            Enter {label} Demo
          </Button>
        </div>
      </Card>
    </div>
  );
}
