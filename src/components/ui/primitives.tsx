import * as React from "react";
import { Check, Clock, AlertCircle, FileQuestion, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", type = "button", ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-[var(--primary)] text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)] border border-transparent",
      outline:
        "border border-[var(--input-border)] text-[var(--foreground)] bg-[var(--surface-elevated)] hover:border-[var(--primary)] hover:text-[var(--primary)]",
      secondary:
        "border border-[var(--border)] bg-[var(--neutral-100)] text-[var(--foreground)] hover:bg-[var(--surface)]",
      ghost:
        "bg-transparent text-[var(--foreground)] hover:bg-[var(--neutral-100)] border border-transparent",
      danger:
        "bg-[var(--status-rejected-bg)] text-[var(--status-rejected-text)] border border-red-200 dark:border-red-900/60 hover:opacity-90",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "h-9 px-3.5 text-xs rounded-md",
      md: "h-10 px-4 text-sm rounded-md",
      lg: "h-11 px-5 text-sm rounded-md",
    };

    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-semibold tracking-[0.01em] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--foreground)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-md border border-[var(--input-border)] bg-[var(--surface-elevated)] px-4 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/15 disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "w-full rounded-md border border-[var(--input-border)] bg-[var(--surface-elevated)] px-4 py-3 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/15 disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export function Select({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-11 w-full rounded-md border border-[var(--input-border)] bg-[var(--surface-elevated)] px-3.5 text-sm text-[var(--foreground)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/15 disabled:opacity-50",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export function Badge({
  children,
  variant = "neutral",
  className,
}: {
  children: React.ReactNode;
  variant?: "neutral" | "sage" | "verified" | "pending" | "rejected" | "outline";
  className?: string;
}) {
  const styles: Record<string, string> = {
    neutral: "bg-[var(--neutral-100)] text-[var(--foreground)] border border-transparent",
    sage: "bg-[var(--muted-sage)] text-[var(--primary)] border border-transparent",
    verified: "bg-[var(--status-verified-bg)] text-[var(--status-verified-text)] border border-transparent",
    pending: "bg-[var(--status-pending-bg)] text-[var(--status-pending-text)] border border-transparent",
    rejected: "bg-[var(--status-rejected-bg)] text-[var(--status-rejected-text)] border border-transparent",
    outline: "bg-transparent text-[var(--foreground)] border border-[var(--border)]",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold tracking-[0.01em]",
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function VerificationBadge({
  status,
  compact = false,
}: {
  status: string;
  compact?: boolean;
}) {
  if (status === "VERIFIED") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--status-verified-bg)] px-2.5 py-0.5 text-xs font-semibold text-[var(--status-verified-text)]">
        <Check className="h-3.5 w-3.5" />
        {compact ? "Verified" : "Verified"}
      </span>
    );
  }
  if (status === "INFO_REQUESTED") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--status-pending-bg)] px-2.5 py-0.5 text-xs font-semibold text-[var(--status-pending-text)]">
        <FileQuestion className="h-3.5 w-3.5" />
        Info requested
      </span>
    );
  }
  if (status === "REJECTED") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--status-rejected-bg)] px-2.5 py-0.5 text-xs font-semibold text-[var(--status-rejected-text)]">
        <AlertCircle className="h-3.5 w-3.5" />
        Declined
      </span>
    );
  }
  if (status === "DRAFT") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--neutral-100)] px-2.5 py-0.5 text-xs font-semibold text-[var(--muted-foreground)]">
        Draft
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--status-pending-bg)] px-2.5 py-0.5 text-xs font-semibold text-[var(--status-pending-text)]">
      <Clock className="h-3.5 w-3.5" />
      Pending verification
    </span>
  );
}

export function EmptyState({
  icon: Icon = ShieldAlert,
  title,
  description,
  action,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <Card className="flex flex-col items-center justify-center p-10 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--muted-sage)] text-[var(--primary)]">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="text-base font-semibold text-[var(--foreground)]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[var(--muted-foreground)]">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </Card>
  );
}

export function SkeletonCard() {
  return (
    <Card className="animate-pulse p-6">
      <div className="flex items-center justify-between">
        <div className="h-4 w-28 rounded bg-[var(--surface)]" />
        <div className="h-5 w-16 rounded-full bg-[var(--surface)]" />
      </div>
      <div className="mt-4 h-6 w-48 rounded bg-[var(--surface)]" />
      <div className="mt-2 h-4 w-40 rounded bg-[var(--surface)]" />
      <div className="mt-6 grid grid-cols-3 gap-4">
        <div className="h-10 rounded bg-[var(--surface)]" />
        <div className="h-10 rounded bg-[var(--surface)]" />
        <div className="h-10 rounded bg-[var(--surface)]" />
      </div>
    </Card>
  );
}
