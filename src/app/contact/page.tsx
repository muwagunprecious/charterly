"use client";

import * as React from "react";
import { Mail, Building2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button, Card, Input, Select, Textarea } from "@/components/ui/primitives";

export default function ContactPage() {
  const [sent, setSent] = React.useState(false);
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [topic, setTopic] = React.useState("Buy-side institutional onboarding");
  const [message, setMessage] = React.useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSent(true);
    toast.success("Enquiry logged with Charterly institutional desk");
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)]">
        Contact Charterly Advisory & Compliance Desk
      </h1>
      <p className="mt-2 text-sm text-[var(--muted-foreground)]">
        Reach our transaction and regulatory compliance specialists for institutional onboarding,
        sell-side structuring, or verification questions.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-12">
        <div className="space-y-4 md:col-span-5">
          <Card className="p-5">
            <Mail className="h-5 w-5 text-[var(--primary)]" />
            <h2 className="mt-3 text-sm font-semibold">Direct Desk</h2>
            <p className="mt-1 text-xs text-[var(--muted-foreground)]">
              compliance@charterly.africa
            </p>
            <p className="text-xs text-[var(--muted-foreground)]">deals@charterly.africa</p>
          </Card>
          <Card className="p-5">
            <Building2 className="h-5 w-5 text-[var(--primary)]" />
            <h2 className="mt-3 text-sm font-semibold">Regional Coverage</h2>
            <p className="mt-1 text-xs text-[var(--muted-foreground)]">
              Lagos · Nairobi · Accra · Kigali · Johannesburg · Dakar
            </p>
          </Card>
        </div>

        <div className="md:col-span-7">
          {sent ? (
            <Card className="p-8 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-[var(--primary)]" />
              <h2 className="mt-3 text-base font-semibold">Enquiry received</h2>
              <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                A Charterly compliance or M&A representative will follow up at {email}.
              </p>
            </Card>
          ) : (
            <Card className="p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-medium">Full name</label>
                  <Input required value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Work email</label>
                  <Input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Enquiry topic</label>
                  <Select value={topic} onChange={(e) => setTopic(e.target.value)}>
                    <option>Buy-side institutional onboarding</option>
                    <option>Sell-side listing & data room setup</option>
                    <option>Regulatory & change-of-control support</option>
                    <option>Employer & advisory talent partnership</option>
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Message</label>
                  <Textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>
                <Button type="submit" className="rounded-full px-6">
                  Send message
                </Button>
              </form>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
