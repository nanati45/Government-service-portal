"use client";

import Link from "next/link";
import { Fraunces, Inter } from "next/font/google";
import { Construction, ArrowLeft } from "lucide-react";
import { useUserStore } from "@/services/user/store/user.store";
import { getDashboardHref } from "@/lib/navigation";

const display = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-display",
});

const body = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
});

const C = {
  deepGreen: "#0F6B4C",
  darkGreen: "#0B5A40",
  lightGreen: "#E8F5F0",
  vLightGreen: "#F4FAF7",
  white: "#FFFFFF",
  warmOffWhite: "#FAF9F6",
  border: "#E2E8E5",
  text: "#183027",
  textSecondary: "#65756E",
  gold: "#B08D57",
};

export default function NotFound() {
  const user = useUserStore((state) => state.user);
  const homeHref = getDashboardHref(user);

  return (
    <main
      className={`${display.variable} ${body.variable} font-[var(--font-body)]`}
      style={{
        minHeight: "100vh",
        backgroundColor: C.warmOffWhite,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "-120px",
          right: "-120px",
          width: "320px",
          height: "320px",
          borderRadius: "9999px",
          backgroundColor: C.lightGreen,
          opacity: 0.6,
          filter: "blur(60px)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "-140px",
          left: "-100px",
          width: "300px",
          height: "300px",
          borderRadius: "9999px",
          backgroundColor: C.lightGreen,
          opacity: 0.5,
          filter: "blur(60px)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "440px",
          backgroundColor: C.white,
          borderRadius: "20px",
          border: `1px solid ${C.border}`,
          boxShadow: "0 20px 60px rgba(15, 107, 76, 0.12)",
          padding: "44px 36px",
          textAlign: "center",
        }}
      >
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: "60px",
            height: "60px",
            borderRadius: "16px",
            backgroundColor: C.vLightGreen,
            margin: "0 auto",
          }}
        >
          <Construction size={26} style={{ color: C.deepGreen }} />
        </span>

        <span
          style={{
            display: "block",
            marginTop: "20px",
            fontSize: "11px",
            fontWeight: 600,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: C.gold,
          }}
        >
          Page not found
        </span>

        <h1
          className="font-[var(--font-display)]"
          style={{
            marginTop: "10px",
            fontSize: "1.75rem",
            fontWeight: 500,
            lineHeight: 1.3,
            color: C.text,
          }}
        >
          We couldn&apos;t find
          <br />
          <span style={{ color: C.deepGreen, fontStyle: "italic" }}>
            that page.
          </span>
        </h1>

        <p
          style={{
            marginTop: "14px",
            fontSize: "14.5px",
            lineHeight: 1.7,
            color: C.textSecondary,
          }}
        >
          The link may be outdated or the page may have moved. Return to your
          dashboard to continue, or go back to the public homepage.
        </p>

        <div
          style={{
            marginTop: "28px",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "12px",
          }}
        >
          <Link
            href={homeHref}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "12px 22px",
              borderRadius: "10px",
              backgroundColor: C.deepGreen,
              color: C.white,
              fontSize: "14px",
              fontWeight: 600,
              transition: "background-color 0.2s",
            }}
          >
            <ArrowLeft size={15} />
            {user ? "Back to dashboard" : "Back to homepage"}
          </Link>

          <Link
            href="/#contact"
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: "12px 22px",
              borderRadius: "10px",
              border: `1px solid ${C.border}`,
              color: C.text,
              fontSize: "14px",
              fontWeight: 600,
            }}
          >
            Contact support
          </Link>
        </div>

        <p
          style={{
            marginTop: "18px",
            fontSize: "12px",
            lineHeight: 1.6,
            color: C.textSecondary,
          }}
        >
          Need help? Email{" "}
          <a href="mailto:support@govportal.gov" style={{ color: C.deepGreen }}>
            support@govportal.gov
          </a>{" "}
          or call +251 11 000 0000.
        </p>
      </div>
    </main>
  );
}
