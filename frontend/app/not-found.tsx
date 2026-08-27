"use client";

import Link from "next/link";
import { Fraunces, Inter } from "next/font/google";
import { Construction, ArrowLeft } from "lucide-react";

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
      {/* soft decorative glow */}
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

      {/* Centered modal card */}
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
          Page unavailable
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
          Sorry, this page is
          <br />
          <span style={{ color: C.deepGreen, fontStyle: "italic" }}>
            still under development.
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
          We&apos;re working on making this service available. Please check
          back soon, or return to the homepage in the meantime.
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
            href="/"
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
            Back to homepage
          </Link>

          <Link
            href="/help"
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
      </div>
    </main>
  );
}