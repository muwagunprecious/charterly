"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, X } from "lucide-react";

export function AnnouncementBar() {
  const [dismissed, setDismissed] = React.useState(false);

  if (dismissed) return null;

  return (
    <div className="border-b border-black/10 bg-[#d9f900] text-[#0b0c0e]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 text-xs sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-medium">
          <span>
            Acquiring or divesting a licensed financial institution in Africa? Connect directly with vetted counterparties.
          </span>
          <Link
            href="/businesses"
            className="inline-flex items-center gap-0.5 font-semibold text-[#0b5cff] hover:underline"
          >
            More details
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss announcement"
          className="shrink-0 rounded p-0.5 text-[#0b0c0e]/70 hover:bg-black/10 hover:text-[#0b0c0e]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
