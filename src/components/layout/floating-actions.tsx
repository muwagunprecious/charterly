"use client";

import Link from "next/link";
import { ArrowUp, MessageCircle } from "lucide-react";

export function FloatingActions() {
  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Scroll to top"
        className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--foreground)] shadow-md transition-transform hover:-translate-y-0.5"
      >
        <ArrowUp className="h-4 w-4" />
      </button>

      <Link
        href="/contact"
        className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2 text-xs font-semibold text-[#0b5cff] shadow-md transition-transform hover:-translate-y-0.5"
      >
        <span>Contact us</span>
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#7c5cff] text-white">
          <MessageCircle className="h-3.5 w-3.5" />
        </span>
      </Link>
    </div>
  );
}
