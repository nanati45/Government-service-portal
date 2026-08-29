"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bell,
  ShieldCheck,
  Globe,
  Mail,
  Clock,
  Server,
  Database,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  KeyRound,
} from "lucide-react";

const C = {
  bg: "#F9FAFB",
  ink: "#111827",
  muted: "#6B7280",
  faint: "#9CA3AF",
  line: "#F3F4F6",
  border: "#E5E7EB",
  green: "#16A34A",
  greenDark: "#15803D",
  greenLight: "#F0FDF4",
  amber: "#D97706",
  amberLight: "#FFFBEB",
  red: "#DC2626",
  redLight: "#FEF2F2",
};

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="relative h-6 w-11 shrink-0 rounded-full transition-colors"
      style={{ backgroundColor: checked ? C.green : C.border }}
    >
      <span
        className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform"
        style={{ transform: checked ? "translateX(22px)" : "translateX(2px)" }}
      />
    </button>
  );
}

function SettingRow({
  icon: Icon,
  title,
  description,
  control,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  control: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
          style={{ backgroundColor: C.greenLight, color: C.green }}
        >
          <Icon size={16} strokeWidth={1.9} />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold" style={{ color: C.ink }}>
            {title}
          </p>
          <p className="mt-0.5 text-[13px]" style={{ color: C.muted }}>
            {description}
          </p>
        </div>
      </div>
      <div className="flex shrink-0 items-center self-center">{control}</div>
    </div>
  );
}

export default function AdminSettingsPage() {
  const [notifyNewApplications, setNotifyNewApplications] = useState(true);
  const [notifyStatusChanges, setNotifyStatusChanges] = useState(true);
  const [notifyWeeklyDigest, setNotifyWeeklyDigest] = useState(false);
  const [requireTwoFactor, setRequireTwoFactor] = useState(true);
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  const systemStatus = [
    {
      label: "API status",
      value: "Operational",
      tone: "good" as const,
      icon: Server,
    },
    {
      label: "Database",
      value: "Connected",
      tone: "good" as const,
      icon: Database,
    },
    {
      label: "Last backup",
      value: "6 hours ago",
      tone: "neutral" as const,
      icon: Clock,
    },
    {
      label: "Environment",
      value: "Production",
      tone: "neutral" as const,
      icon: Globe,
    },
  ];

  const toneStyles = {
    good: { bg: C.greenLight, fg: C.green },
    warn: { bg: C.amberLight, fg: C.amber },
    neutral: { bg: "#F3F4F6", fg: C.ink },
  };

  return (
    <main className="min-h-screen" style={{ backgroundColor: C.bg }}>
      <section className="mx-auto flex max-w-7xl gap-0 px-4 py-10 sm:px-8">

        <div className="min-w-0 flex-1 px-0 sm:px-4">
          <Link
            href="/dashboard/admin"
            className="inline-flex items-center gap-2 text-sm font-medium transition hover:underline"
            style={{ color: C.green }}
          >
            <ArrowLeft size={16} />
            Back to dashboard
          </Link>

          <div className="mt-6">
          
            <h1 className="mt-2 text-3xl font-bold" style={{ color: C.ink }}>
              Settings
            </h1>
            <p className="mt-2 max-w-xl text-sm" style={{ color: C.muted }}>
              Manage how GovPortal notifies your team, secures admin access,
              and reports on system health.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <div
                className="rounded-2xl bg-white p-6 shadow-sm"
                style={{ border: `1px solid ${C.line}` }}
              >
                <div className="flex items-center gap-2.5">
                  <Mail size={17} style={{ color: C.ink }} />
                  <h2 className="text-base font-bold" style={{ color: C.ink }}>
                    Portal information
                  </h2>
                </div>
                <p className="mt-1 text-[13px]" style={{ color: C.muted }}>
                  Basic details shown to residents and used for outgoing
                  notifications.
                </p>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-medium" style={{ color: C.faint }}>
                      Portal name
                    </p>
                    <p className="mt-1 text-sm font-semibold" style={{ color: C.ink }}>
                      GovPortal
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium" style={{ color: C.faint }}>
                      Support email
                    </p>
                    <p className="mt-1 text-sm font-semibold" style={{ color: C.ink }}>
                      support@govportal.gov
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium" style={{ color: C.faint }}>
                      Time zone
                    </p>
                    <p className="mt-1 text-sm font-semibold" style={{ color: C.ink }}>
                      East Africa Time (EAT, UTC+3)
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium" style={{ color: C.faint }}>
                      Default language
                    </p>
                    <p className="mt-1 text-sm font-semibold" style={{ color: C.ink }}>
                      English
                    </p>
                  </div>
                </div>

                <p className="mt-5 rounded-lg px-3 py-2 text-[12px]" style={{ backgroundColor: C.bg, color: C.faint }}>
                  These values are managed through the deployment environment
                  and database configuration.
                </p>
              </div>

              <div
                className="rounded-2xl bg-white p-6 shadow-sm"
                style={{ border: `1px solid ${C.line}` }}
              >
                <div className="flex items-center gap-2.5">
                  <Bell size={17} style={{ color: C.ink }} />
                  <h2 className="text-base font-bold" style={{ color: C.ink }}>
                    Notifications
                  </h2>
                </div>
                <p className="mt-1 text-[13px]" style={{ color: C.muted }}>
                  Choose what the admin team gets alerted about.
                </p>

                <div className="mt-2 divide-y" style={{ borderColor: C.line }}>
                  <SettingRow
                    icon={Bell}
                    title="New applications"
                    description="Get notified when a resident submits a new application."
                    control={
                      <Toggle
                        checked={notifyNewApplications}
                        onChange={setNotifyNewApplications}
                      />
                    }
                  />
                  <SettingRow
                    icon={RefreshCw}
                    title="Status changes"
                    description="Get notified when an application status is updated."
                    control={
                      <Toggle
                        checked={notifyStatusChanges}
                        onChange={setNotifyStatusChanges}
                      />
                    }
                  />
                  <SettingRow
                    icon={Mail}
                    title="Weekly digest"
                    description="A summary email of activity sent every Monday."
                    control={
                      <Toggle
                        checked={notifyWeeklyDigest}
                        onChange={setNotifyWeeklyDigest}
                      />
                    }
                  />
                </div>
              </div>

              <div
                className="rounded-2xl bg-white p-6 shadow-sm"
                style={{ border: `1px solid ${C.line}` }}
              >
                <div className="flex items-center gap-2.5">
                  <ShieldCheck size={17} style={{ color: C.ink }} />
                  <h2 className="text-base font-bold" style={{ color: C.ink }}>
                    Security
                  </h2>
                </div>
                <p className="mt-1 text-[13px]" style={{ color: C.muted }}>
                  Controls that apply to every admin account.
                </p>

                <div className="mt-2 divide-y" style={{ borderColor: C.line }}>
                  <SettingRow
                    icon={KeyRound}
                    title="Require two-factor authentication"
                    description="All admins must verify sign-in with a second factor."
                    control={
                      <Toggle
                        checked={requireTwoFactor}
                        onChange={setRequireTwoFactor}
                      />
                    }
                  />
                  <SettingRow
                    icon={AlertTriangle}
                    title="Maintenance mode"
                    description="Temporarily block resident sign-ins during upgrades."
                    control={
                      <Toggle
                        checked={maintenanceMode}
                        onChange={setMaintenanceMode}
                      />
                    }
                  />
                </div>

                {maintenanceMode && (
                  <p
                    className="mt-2 flex items-center gap-2 rounded-lg px-3 py-2 text-[12.5px] font-medium"
                    style={{ backgroundColor: C.amberLight, color: C.amber }}
                  >
                    <AlertTriangle size={14} />
                    Maintenance mode is on. Residents cannot sign in until this is turned off.
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-6">
              <div
                className="rounded-2xl bg-white p-6 shadow-sm"
                style={{ border: `1px solid ${C.line}` }}
              >
                <h2 className="text-base font-bold" style={{ color: C.ink }}>
                  System status
                </h2>
                <p className="mt-1 text-[13px]" style={{ color: C.muted }}>
                  Live snapshot of core services.
                </p>

                <div className="mt-4 space-y-3">
                  {systemStatus.map((item) => {
                    const tone = toneStyles[item.tone];
                    return (
                      <div
                        key={item.label}
                        className="flex items-center justify-between rounded-xl px-3 py-2.5"
                        style={{ backgroundColor: C.bg }}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className="flex h-7 w-7 items-center justify-center rounded-full"
                            style={{ backgroundColor: tone.bg, color: tone.fg }}
                          >
                            <item.icon size={13} strokeWidth={1.9} />
                          </span>
                          <span className="text-[13px] font-medium" style={{ color: C.ink }}>
                            {item.label}
                          </span>
                        </div>
                        <span className="text-[12.5px] font-semibold" style={{ color: C.muted }}>
                          {item.value}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div
                  className="mt-4 flex items-center gap-2 rounded-lg px-3 py-2.5 text-[12.5px] font-semibold"
                  style={{ backgroundColor: C.greenLight, color: C.green }}
                >
                  <CheckCircle2 size={14} />
                  All systems normal
                </div>
              </div>

              <div
                className="rounded-2xl p-6"
                style={{ backgroundColor: C.redLight, border: `1px solid #FECACA` }}
              >
                <div className="flex items-center gap-2.5">
                  <AlertTriangle size={17} style={{ color: C.red }} />
                  <h2 className="text-base font-bold" style={{ color: C.red }}>
                    Danger zone
                  </h2>
                </div>
                <p className="mt-1 text-[13px]" style={{ color: "#B91C1C" }}>
                  These actions affect the entire portal. Proceed with care.
                </p>
                <button
                  type="button"
                  className="mt-4 w-full rounded-lg border px-4 py-2.5 text-[13px] font-semibold transition hover:bg-white"
                  style={{ borderColor: "#FECACA", color: C.red }}
                >
                  Clear cached data
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}