import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button, Card } from "@/components/ui/primitives";

export default function UnauthorizedPage() {
  return (
    <div className="mx-auto flex max-w-lg items-center justify-center px-4 py-20">
      <Card className="w-full p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--status-rejected-bg)] text-[var(--status-rejected-text)]">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-xl font-semibold text-[var(--foreground)]">Access restricted</h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Your current account role does not have permission to view this area. Access controls are
          enforced server-side.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/">
            <Button variant="secondary">Return home</Button>
          </Link>
          <Link href="/businesses">
            <Button>Browse marketplace</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
