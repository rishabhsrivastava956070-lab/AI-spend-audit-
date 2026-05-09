import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "@/styles/globals.css";
import { ThemeProvider } from "@/components/theme-provider";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "Credex AI Spend Audit",
    template: "%s | Credex AI Spend Audit"
  },
  description: "Audit AI tool spend, find honest savings, and create a shareable startup-ready optimization report.",
  openGraph: {
    title: "Credex AI Spend Audit",
    description: "Find AI SaaS overspend in minutes with deterministic savings analysis.",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "Credex AI Spend Audit",
    description: "AI spend analysis built for lean startup teams."
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
