"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Bookmark,
  Scale,
  FileSignature,
  Handshake,
  Bell,
  Building2,
  PlusCircle,
  FolderLock,
  BarChart3,
  Briefcase,
  Users,
  ShieldCheck,
  FileCheck2,
  Globe2,
  ScrollText,
  Settings,
  AlertOctagon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";

const ICON_MAP = {
  overview: LayoutDashboard,
  shortlist: Bookmark,
  comparisons: Scale,
  ndas: FileSignature,
  offers: Handshake,
  notifications: Bell,
  listings: Building2,
  new: PlusCircle,
  dataroom: FolderLock,
  analytics: BarChart3,
  jobs: Briefcase,
  users: Users,
  verifications: ShieldCheck,
  documents: FileCheck2,
  countries: Globe2,
  audit: ScrollText,
  settings: Settings,
  reports: AlertOctagon,
};

export interface DashboardNavItem {
  href: string;
  label: string;
  icon: keyof typeof ICON_MAP;
  badge?: number;
}

export function DashboardShell({
  title,
  subtitle,
  roleLabel,
  navItems,
  children,
}: {
  title: string;
  subtitle: string;
  roleLabel: string;
  navItems: DashboardNavItem[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="mb-4 border-b border-[var(--border)] pb-3">
              <Badge variant="sage">{roleLabel}</Badge>
              <p className="mt-2 text-sm font-semibold text-[var(--foreground)]">{title}</p>
            </div>
            <nav className="space-y-1" aria-label="Workspace navigation">
              {navItems.map((item) => {
                const Icon = ICON_MAP[item.icon];
                const active =
                  pathname === item.href ||
                  (item.href !== "/dashboard/buyer" &&
                    item.href !== "/dashboard/seller" &&
                    item.href !== "/dashboard/professional" &&
                    item.href !== "/admin" &&
                    pathname.startsWith(item.href));

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors",
                      active
                        ? "bg-[var(--primary)] font-medium text-white"
                        : "text-[var(--foreground)] hover:bg-[var(--surface-elevated)]"
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {item.badge && item.badge > 0 ? (
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                          active
                            ? "bg-white/20 text-white"
                            : "bg-[var(--muted-sage)] text-[var(--primary)]"
                        )}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9">
          {/* Mobile Horizontal Nav */}
          <div className="mb-5 flex gap-2 overflow-x-auto pb-2 lg:hidden">
            {navItems.map((item) => {
              const Icon = ICON_MAP[item.icon];
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium",
                    active
                      ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                      : "border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)]"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="mb-6">
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">
              {title}
            </h1>
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">{subtitle}</p>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
