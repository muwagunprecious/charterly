import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { CompareProvider } from "@/components/providers/compare-provider";
import { DemoStoreProvider } from "@/components/providers/demo-store-provider";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { FloatingActions } from "@/components/layout/floating-actions";
import { CompareDock } from "@/components/marketplace/compare-dock";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Charterly | Africa's Licensed Financial Business Acquisition Marketplace",
  description:
    "Buy or sell licensed financial businesses in Africa. Discover regulated fintechs, microfinance banks, commercial banks, PSPs, and MTOs.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[var(--background)] text-[var(--foreground)]">
        <ThemeProvider>
          <DemoStoreProvider>
            <CompareProvider>
              <SiteHeader />
              <main className="flex-1">{children}</main>
              <SiteFooter />
              <CompareDock />
              <FloatingActions />
              <Toaster richColors position="top-right" />
            </CompareProvider>
          </DemoStoreProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
