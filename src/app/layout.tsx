import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Providers } from "@/components/providers";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CyFun Tracker - CyberFundamentals Compliance for Belgian SMEs",
  description:
    "Auto-check your Microsoft 365 tenant against Belgium's 34 CyFun Basic-level controls. NIS2 compliance tracker with automated scanning, guided attestations, and actionable remediation.",
  keywords: [
    "CyberFundamentals",
    "CyFun",
    "NIS2",
    "compliance",
    "Belgium",
    "Microsoft 365",
    "cybersecurity",
    "CCB",
    "SafeOnWeb",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
