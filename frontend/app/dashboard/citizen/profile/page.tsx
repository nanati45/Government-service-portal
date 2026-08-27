"use client";

import Link from "next/link";
import { Mail, Phone, UserRound, ShieldCheck, ArrowLeft } from "lucide-react";
import { useUserStore } from "@/services/user/store/user.store";

const C = {
  bg: "#F9FAFB",
  ink: "#111827",
  muted: "#6B7280",
  faint: "#9CA3AF",
  line: "#F3F4F6",
  emerald: "#16A34A",
  emeraldDark: "#15803D",
  emeraldLight: "#F0FDF4",
  gold: "#D97706",
  red: "#DC2626",
  white: "#FFFFFF",
};

export default function CitizenProfilePage() {
  const user = useUserStore((state) => state.user);

  return (
    <>
      {/* Page Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <p
            className="text-[11px] font-semibold uppercase tracking-widest"
            style={{ color: C.gold }}
          >
            Citizen account
          </p>
          <h1 className="mt-1.5 text-2xl font-bold" style={{ color: C.ink }}>
            Profile
          </h1>
          <p className="mt-0.5 text-[13px]" style={{ color: C.muted }}>
            Manage and view your personal account information.
          </p>
        </div>
        <div
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold"
          style={{ backgroundColor: C.emeraldLight, color: C.emerald }}
        >
          <ShieldCheck size={12} />
          Verified
        </div>
      </div>

      {/* Profile Card */}
      <div
        className="mt-5 overflow-hidden rounded-xl bg-white shadow-sm"
        style={{ border: `1px solid ${C.line}` }}
      >
        {/* Profile Header */}
        <div
          className="relative overflow-hidden px-5 py-6 sm:px-6"
          style={{
            background: `linear-gradient(135deg, ${C.emerald} 0%, ${C.emeraldDark} 45%, #0A5A3A 100%)`,
          }}
        >
          <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full bg-white/10" />
          <div className="absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-white/5" />

          <div className="relative flex flex-col items-center gap-3 sm:flex-row">
            <div
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-3 border-white/20 bg-white shadow-lg"
              style={{ color: C.emerald }}
            >
              <UserRound size={28} strokeWidth={1.8} />
            </div>

            <div className="text-center sm:text-left">
              <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-white/70">
                Citizen account
              </p>
              <h2 className="text-xl font-semibold text-white">
                {user?.fullName || "Citizen"}
              </h2>
              <p className="text-[12px] text-white/70">
                {user?.email || "No email provided"}
              </p>
            </div>
          </div>
        </div>

        {/* Profile Content */}
        <div className="p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p
                className="text-[10px] font-semibold uppercase tracking-[0.16em]"
                style={{ color: C.gold }}
              >
                Personal information
              </p>
              <h3 className="text-lg font-semibold" style={{ color: C.ink }}>
                Account details
              </h3>
            </div>
          </div>

          {/* Info Grid */}
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <InfoCard
              icon={<UserRound size={16} />}
              label="Full name"
              value={user?.fullName || "Not available"}
            />
            <InfoCard
              icon={<Mail size={16} />}
              label="Email address"
              value={user?.email || "Not available"}
            />
            <InfoCard
              icon={<Phone size={16} />}
              label="Phone number"
              value={user?.phone || "Not available"}
            />
            <InfoCard
              icon={<ShieldCheck size={16} />}
              label="Account type"
              value="Citizen"
            />
          </div>

          {/* Security Note */}
          <div
            className="mt-5 rounded-lg p-3.5"
            style={{ backgroundColor: C.bg }}
          >
            <div className="flex gap-3">
              <div
                className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: C.emerald }}
              />
              <div>
                <p className="text-[12px] font-semibold" style={{ color: C.ink }}>
                  Your information is protected
                </p>
                <p className="mt-0.5 text-[11px] leading-5" style={{ color: C.muted }}>
                  Your personal information is securely associated with your
                  citizen account and is used to provide government services
                  through this portal.
                </p>
              </div>
            </div>
          </div>

          {/* Return Button */}
          <div className="mt-5 flex justify-end">
            <Link
              href="/dashboard/citizen"
              className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[12px] font-semibold text-white shadow-sm transition"
              style={{ backgroundColor: C.emerald }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = C.emeraldDark;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = C.emerald;
              }}
            >
              <ArrowLeft size={13} />
              Return to dashboard
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

// ==========================================
// Components
// ==========================================

function InfoCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div
      className="group rounded-lg border p-3.5 transition hover:shadow-sm"
      style={{ borderColor: C.line, backgroundColor: C.bg }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = C.emeraldLight;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = C.line;
      }}
    >
      <div className="flex items-start gap-3">
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
          style={{ backgroundColor: C.emeraldLight, color: C.emerald }}
        >
          {icon}
        </div>

        <div className="min-w-0">
          <p
            className="text-[9px] font-medium uppercase tracking-wider"
            style={{ color: C.muted }}
          >
            {label}
          </p>
          <p
            className="mt-0.5 break-words text-[13px] font-semibold"
            style={{ color: C.ink }}
          >
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}