import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-[#0b0c0e] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 text-white">
              <span className="text-lg font-bold tracking-tight">
                <span className="text-white/60">/</span>CH
              </span>
              <span className="text-sm font-semibold tracking-tight">Charterly</span>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-white/65">
              Pan-African acquisition marketplace infrastructure connecting buyers with licensed financial institutions, payment service providers, microfinance banks, and remittance operators.
            </p>
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-white/10 bg-white/5 p-3 text-xs text-white/70">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0b5cff]" />
              <span>
                Charterly is an acquisition marketplace, not a financial licensing authority. Verification badges reflect document reviews and do not imply automatic licence transferability. All transactions remain subject to statutory regulator change-of-control approvals.
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white/50">
              Marketplace
            </h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/businesses" className="text-white/80 hover:text-white">
                  Explore businesses
                </Link>
              </li>
              <li>
                <Link href="/compare" className="text-white/80 hover:text-white">
                  Compare listings
                </Link>
              </li>
              <li>
                <Link href="/jobs" className="text-white/80 hover:text-white">
                  Jobs in licensed finance
                </Link>
              </li>
              <li>
                <Link href="/dashboard/seller/listings/new" className="text-white/80 hover:text-white">
                  List your business
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white/50">
              Platform & Governance
            </h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/how-it-works" className="text-white/80 hover:text-white">
                  How it works
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-white/80 hover:text-white">
                  Regulatory standards
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-white/80 hover:text-white">
                  Contact advisory desk
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-white/80 hover:text-white">
                  Sign in / Account portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/50 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Charterly Infrastructure. Demonstration listings clearly labelled.</p>
          <p>Confidential Data Rooms · Audit-Logged NDAs · Multi-Jurisdiction Compliance</p>
        </div>
      </div>
    </footer>
  );
}
