"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Contrast,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  Scale,
  Building2,
} from "lucide-react";
import { useTheme } from "@/components/providers/theme-provider";
import { useCompare } from "@/components/providers/compare-provider";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { toast } from "sonner";

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { items: compareItems } = useCompare();
  const { currentUser: user, logout } = useDemoStore();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const dashboardHref =
    user?.role === "ADMIN"
      ? "/admin"
      : user?.role === "SELLER"
        ? "/dashboard/seller"
        : user?.role === "PROFESSIONAL"
          ? "/dashboard/professional"
          : "/dashboard/buyer";

  function handleLogout() {
    logout();
    toast.success("Signed out");
    router.push("/");
  }

  const navLinks = [
    { href: "/businesses", label: "Ready business", arrow: true },
    { href: "/jobs", label: "Jobs", arrow: true },
    { href: "/how-it-works", label: "How it works", arrow: true },
    { href: "/about", label: "About", arrow: false },
    { href: "/contact", label: "Contact", arrow: false },
  ];

  return (
    <div className="sticky top-0 z-40">
      <AnnouncementBar />
      <header className="border-b border-white/10 bg-[#0b0c0e] text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-9">
            <Link href="/" className="flex items-center gap-2.5 text-white">
              <span className="text-xl font-bold tracking-tight">
                <span className="text-white/60">/</span>CH
              </span>
              <span className="hidden border-l border-white/20 pl-2.5 text-[10px] leading-tight text-white/65 sm:block">
                Charterly
                <br />
                Licensed M&amp;A
              </span>
            </Link>

            <nav className="hidden items-center gap-6 md:flex" aria-label="Main navigation">
              {navLinks.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-1 text-xs font-medium transition-colors ${
                      active ? "text-[#d9f900]" : "text-white/80 hover:text-white"
                    }`}
                  >
                    {item.label}
                    {item.arrow ? <ArrowUpRight className="h-3 w-3 opacity-60" /> : null}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="hidden items-center gap-2.5 md:flex">
            <Link
              href="/compare"
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                compareItems.length > 0
                  ? "border-[#0b5cff] bg-[#0b5cff] text-white hover:bg-[#0046d5]"
                  : "border-white/25 bg-white/5 text-white/90 hover:border-white/55 hover:text-white"
              }`}
            >
              <Scale className={`h-3.5 w-3.5 ${compareItems.length > 0 ? "text-white" : "text-[#608aff]"}`} />
              Compare ({compareItems.length}/3)
            </Link>

            {user ? (
              <>
                <Link
                  href={dashboardHref}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white hover:border-white/50"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  {user.role === "ADMIN" ? "Admin Console" : "Dashboard"}
                </Link>
                <Link
                  href="/dashboard/seller/listings/new"
                  className="inline-flex items-center rounded-full border border-white/40 px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white hover:text-[#0b0c0e]"
                >
                  List your business
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sign out"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white/75 hover:bg-white/10 hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-3 py-1.5 text-xs font-medium text-white/80 hover:text-white"
                >
                  Sign in
                </Link>
                <Link
                  href="/dashboard/seller/listings/new"
                  className="inline-flex items-center rounded-full border border-white/40 px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white hover:text-[#0b0c0e]"
                >
                  List your business
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              <Contrast className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <Link
              href="/compare"
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold ${
                compareItems.length > 0
                  ? "border-[#0b5cff] bg-[#0b5cff] text-white"
                  : "border-white/25 text-white/90"
              }`}
            >
              <Scale className="h-3 w-3" />
              {compareItems.length}/3
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white"
            >
              <Contrast className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Open menu"
              className="flex h-9 w-9 items-center justify-center rounded-md border border-white/20 text-white"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileOpen ? (
          <div className="border-t border-white/10 bg-[#0b0c0e] px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3">
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 text-sm font-medium text-white/90"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/compare"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-2 py-1.5 text-sm font-medium text-white/90"
              >
                <Scale className="h-4 w-4 text-[#608aff]" />
                Compare listings ({compareItems.length}/3)
              </Link>
              <hr className="border-white/10" />
              {user ? (
                <>
                  <Link
                    href={dashboardHref}
                    onClick={() => setMobileOpen(false)}
                    className="py-1.5 text-sm font-medium text-[#d9f900]"
                  >
                    Open {user.role === "ADMIN" ? "Admin Console" : "Dashboard"}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="py-1.5 text-left text-sm font-medium text-white/70"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-3 pt-1">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-full border border-white/25 py-2 text-center text-xs font-medium text-white"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-full bg-[#0b5cff] py-2 text-center text-xs font-semibold text-white"
                  >
                    Create account
                  </Link>
                </div>
              )}
              <Link
                href="/dashboard/seller/listings/new"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/40 py-2 text-xs font-medium text-white"
              >
                <Building2 className="h-4 w-4" />
                List your business
              </Link>
            </div>
          </div>
        ) : null}
      </header>
    </div>
  );
}
