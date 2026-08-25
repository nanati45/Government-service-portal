import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";
import QueryProvider from "./providers/QueryProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://govportal.gov.et"),

  title: {
    default: "GovPortal | Government Services",
    template: "%s | GovPortal",
  },

  description:
    "GovPortal is a modern digital government service portal where citizens can access government services, submit applications, and track requests online.",

  keywords: [
    "GovPortal",
    "government services",
    "eGovernment",
    "online government services",
    "citizen services",
    "government applications",
    "digital government",
  ],

  authors: [{ name: "GovPortal" }],
  creator: "GovPortal",
  publisher: "GovPortal",

  applicationName: "GovPortal",

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://govportal.gov.et",
    siteName: "GovPortal",
    title: "GovPortal | Government Services",
    description:
      "Access government services, submit applications, and track your requests online.",
  },

  twitter: {
    card: "summary_large_image",
    title: "GovPortal | Government Services",
    description:
      "Access government services, submit applications, and track your requests online.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen antialiased`}
      >
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}