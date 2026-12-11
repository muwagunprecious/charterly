"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, Star, Ban, Plus, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button, Card, Input, Select, Textarea } from "@/components/ui/primitives";

export function AdminVerificationControls({
  businessId,
  businessName,
}: {
  businessId: string;
  businessName: string;
}) {
  const router = useRouter();
  const [tier, setTier] = React.useState<"ADMIN_REVIEWED" | "INDEPENDENTLY_VERIFIED">("ADMIN_REVIEWED");
  const [corpChecked, setCorpChecked] = React.useState(true);
  const [regChecked, setRegChecked] = React.useState(false);
  const [finChecked, setFinChecked] = React.useState(true);
  const [amlChecked, setAmlChecked] = React.useState(true);
  const [notes, setNotes] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  async function submitDecision(decision: "VERIFIED" | "INFO_REQUESTED" | "REJECTED") {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/verifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "VERIFY",
          businessId,
          decision,
          tier,
          checklist: {
            corporateRegistrationChecked: corpChecked,
            regulatorLicenceCrossChecked: regChecked,
            auditedFinancialsReviewed: finChecked,
            amlKycPolicyReviewed: amlChecked,
            changeOfControlRulesAttached: true,
            beneficialOwnershipDisclosed: corpChecked,
          },
          notes: notes.trim() || `${decision} by Charterly compliance team`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Verification update failed");
        return;
      }
      toast.success(`${businessName} marked ${decision.replaceAll("_", " ")}`);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 space-y-3 border-t border-[var(--border)] pt-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium">Verification tier</label>
          <Select
            value={tier}
            onChange={(e) =>
              setTier(e.target.value as "ADMIN_REVIEWED" | "INDEPENDENTLY_VERIFIED")
            }
          >
            <option value="ADMIN_REVIEWED">Charterly Document Reviewed</option>
            <option value="INDEPENDENTLY_VERIFIED">Independently Registry Verified</option>
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs pt-5">
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={corpChecked} onChange={(e) => setCorpChecked(e.target.checked)} className="accent-[var(--primary)]" />
            Corporate reg.
          </label>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={regChecked} onChange={(e) => setRegChecked(e.target.checked)} className="accent-[var(--primary)]" />
            Regulator check
          </label>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={finChecked} onChange={(e) => setFinChecked(e.target.checked)} className="accent-[var(--primary)]" />
            Financials
          </label>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={amlChecked} onChange={(e) => setAmlChecked(e.target.checked)} className="accent-[var(--primary)]" />
            AML/KYC policy
          </label>
        </div>
      </div>

      <Textarea
        rows={2}
        placeholder="Compliance verification notes / requested corrections..."
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        className="text-xs"
      />

      <div className="flex flex-wrap gap-2">
        <Button size="sm" disabled={busy} onClick={() => submitDecision("VERIFIED")}>
          <Check className="h-3.5 w-3.5" />
          Approve & Verify
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={busy}
          onClick={() => submitDecision("INFO_REQUESTED")}
        >
          Request more documents
        </Button>
        <Button
          variant="danger"
          size="sm"
          disabled={busy}
          onClick={() => submitDecision("REJECTED")}
        >
          Reject listing
        </Button>
      </div>
    </div>
  );
}

export function AdminListingModerationButtons({
  businessId,
  featured,
  status,
}: {
  businessId: string;
  featured: boolean;
  status: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);

  async function toggleFeatured() {
    setBusy(true);
    try {
      await fetch("/api/admin/verifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "TOGGLE_FEATURED",
          businessId,
          featured: !featured,
        }),
      });
      toast.success(featured ? "Removed from featured" : "Marked as featured");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function setStatus(listingStatus: "ACTIVE" | "PAUSED" | "ARCHIVED") {
    setBusy(true);
    try {
      await fetch("/api/admin/verifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "MODERATE_STATUS",
          businessId,
          listingStatus,
        }),
      });
      toast.success(`Listing status updated to ${listingStatus}`);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" size="sm" disabled={busy} onClick={toggleFeatured}>
        <Star className={`h-3.5 w-3.5 ${featured ? "fill-current" : ""}`} />
        {featured ? "Unfeature" : "Feature"}
      </Button>
      {status === "ACTIVE" ? (
        <Button variant="danger" size="sm" disabled={busy} onClick={() => setStatus("PAUSED")}>
          <Ban className="h-3.5 w-3.5" />
          Suspend
        </Button>
      ) : (
        <Button variant="secondary" size="sm" disabled={busy} onClick={() => setStatus("ACTIVE")}>
          Activate
        </Button>
      )}
    </div>
  );
}

export function AdminUserControls({
  userId,
  currentStatus,
}: {
  userId: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);

  async function updateUser(payload: { status?: string; kycStatus?: string }) {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, ...payload }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Update failed");
        return;
      }
      toast.success("Account updated");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        size="sm"
        disabled={busy}
        onClick={() => updateUser({ kycStatus: "VERIFIED" })}
      >
        <ShieldCheck className="h-3.5 w-3.5" />
        Verify KYC/KYB
      </Button>
      {currentStatus === "SUSPENDED" ? (
        <Button
          variant="secondary"
          size="sm"
          disabled={busy}
          onClick={() => updateUser({ status: "ACTIVE" })}
        >
          Reinstate
        </Button>
      ) : (
        <Button
          variant="danger"
          size="sm"
          disabled={busy}
          onClick={() => updateUser({ status: "SUSPENDED" })}
        >
          Suspend
        </Button>
      )}
    </div>
  );
}

export function AdminAddCountryForm() {
  const router = useRouter();
  const [code, setCode] = React.useState("");
  const [name, setName] = React.useState("");
  const [region, setRegion] = React.useState("East Africa");
  const [currencyCode, setCurrencyCode] = React.useState("");
  const [framework, setFramework] = React.useState("");
  const [windowMonths, setWindowMonths] = React.useState("4–8 months");
  const [busy, setBusy] = React.useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/reference", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "COUNTRY",
          code,
          name,
          region,
          currencyCode,
          changeOfControlFramework: framework,
          typicalApprovalWindowMonths: windowMonths,
        }),
      });
      if (res.ok) {
        toast.success(`Added jurisdiction: ${name}`);
        setCode("");
        setName("");
        router.refresh();
      } else {
        toast.error("Could not add country");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="p-5">
      <h2 className="text-sm font-semibold">Add supported African market</h2>
      <form onSubmit={submit} className="mt-3 grid gap-3 sm:grid-cols-3">
        <Input required placeholder="ISO Code (e.g. TZ)" value={code} onChange={(e) => setCode(e.target.value)} />
        <Input required placeholder="Country name" value={name} onChange={(e) => setName(e.target.value)} />
        <Input required placeholder="Currency (e.g. TZS)" value={currencyCode} onChange={(e) => setCurrencyCode(e.target.value)} />
        <Input required placeholder="Region" value={region} onChange={(e) => setRegion(e.target.value)} />
        <Input required placeholder="Approval window" value={windowMonths} onChange={(e) => setWindowMonths(e.target.value)} />
        <Input required placeholder="Change-of-control law" value={framework} onChange={(e) => setFramework(e.target.value)} />
        <div className="sm:col-span-3">
          <Button type="submit" size="sm" disabled={busy}>
            <Plus className="h-3.5 w-3.5" />
            Add country
          </Button>
        </div>
      </form>
    </Card>
  );
}

export function AdminAddRegulatorForm({
  countries,
}: {
  countries: Array<{ id: string; name: string }>;
}) {
  const router = useRouter();
  const [countryId, setCountryId] = React.useState(countries[0]?.id ?? "");
  const [name, setName] = React.useState("");
  const [shortName, setShortName] = React.useState("");
  const [website, setWebsite] = React.useState("");
  const [rules, setRules] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/reference", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "REGULATOR",
          countryId,
          name,
          shortName,
          website,
          changeOfControlRules: rules,
        }),
      });
      if (res.ok) {
        toast.success(`Added regulator: ${shortName}`);
        setName("");
        setShortName("");
        router.refresh();
      } else {
        toast.error("Could not add regulator");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="p-5">
      <h2 className="text-sm font-semibold">Add financial regulatory authority</h2>
      <form onSubmit={submit} className="mt-3 grid gap-3 sm:grid-cols-2">
        <Select value={countryId} onChange={(e) => setCountryId(e.target.value)}>
          {countries.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <Input required placeholder="Short name (e.g. BoT)" value={shortName} onChange={(e) => setShortName(e.target.value)} />
        <Input required placeholder="Full authority name" value={name} onChange={(e) => setName(e.target.value)} />
        <Input placeholder="Official website URL" value={website} onChange={(e) => setWebsite(e.target.value)} />
        <div className="sm:col-span-2">
          <Input required placeholder="Change-of-control approval rules" value={rules} onChange={(e) => setRules(e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <Button type="submit" size="sm" disabled={busy}>
            <Plus className="h-3.5 w-3.5" />
            Add regulator
          </Button>
        </div>
      </form>
    </Card>
  );
}
