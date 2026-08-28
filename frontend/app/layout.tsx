import type { Metadata, Viewport } from "next";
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
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "GovPortal",
    statusBarStyle: "black-translucent",
    startupImage: [
      {
        url: "/icons/icon-512.png",
      },
    ],
  },
  formatDetection: {
    telephone: false,
    date: false,
    address: false,
    email: false,
  },
  icons: {
    icon: [
      {
        url: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        url: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
    apple: [
      {
        url: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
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

export const viewport: Viewport = {
  themeColor: "#0F6B4C",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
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
