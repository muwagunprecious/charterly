"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { getAdminNav } from "../page";
import { Badge, Button, Card, Input } from "@/components/ui/primitives";

export default function AdminCountriesPage() {
  const { businesses, countries, addCountry } = useDemoStore();
  const [code, setCode] = React.useState("");
  const [name, setName] = React.useState("");
  const [currency, setCurrency] = React.useState("");
  const [regulator, setRegulator] = React.useState("");
  const pending = businesses.filter((b) => b.verificationStatus === "PENDING_VERIFICATION").length;

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    addCountry({
      id: `country-${Date.now()}`,
      code: code.toUpperCase(),
      name,
      region: "Africa",
      currencyCode: currency.toUpperCase() || "USD",
      changeOfControlFramework: "Central Bank Change-of-Control Guidelines",
      typicalApprovalWindowMonths: "4–8 months",
      regulatorName: regulator || "Central Bank",
      regulatorShortName: regulator.slice(0, 5).toUpperCase() || "CB",
      regulatorRules: "Prior written regulatory consent required.",
    });
    toast.success(`Added ${name}`);
    setCode("");
    setName("");
    setCurrency("");
    setRegulator("");
  }

  return (
    <DemoRoleGate requiredRole="ADMIN" demoEmail="admin@charterly.africa" label="Administrator">
      <DashboardShell
        title="Supported African Countries"
        subtitle="Country-specific change-of-control frameworks and statutory review timelines."
        roleLabel="Administrator"
        navItems={getAdminNav(pending)}
      >
        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="text-sm font-semibold">Add supported African market (demo)</h2>
            <form onSubmit={handleAdd} className="mt-3 grid gap-3 sm:grid-cols-4">
              <Input required placeholder="Code (e.g. TZ)" value={code} onChange={(e) => setCode(e.target.value)} />
              <Input required placeholder="Country name" value={name} onChange={(e) => setName(e.target.value)} />
              <Input required placeholder="Currency (e.g. TZS)" value={currency} onChange={(e) => setCurrency(e.target.value)} />
              <Input required placeholder="Regulator name" value={regulator} onChange={(e) => setRegulator(e.target.value)} />
              <div className="sm:col-span-4">
                <Button type="submit" size="sm">
                  <Plus className="h-3.5 w-3.5" /> Add country
                </Button>
              </div>
            </form>
          </Card>

          <div className="space-y-3">
            {countries.map((c) => (
              <Card key={c.id} className="p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{c.name}</span>
                    <Badge variant="outline">{c.code}</Badge>
                    <Badge variant="neutral">{c.currencyCode}</Badge>
                  </div>
                  <span className="text-xs text-[var(--primary)]">
                    {businesses.filter((b) => b.countryCode === c.code).length} listings
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[var(--muted-foreground)]">
                  Framework: {c.changeOfControlFramework} · Window: {c.typicalApprovalWindowMonths}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </DashboardShell>
    </DemoRoleGate>
  );
}
