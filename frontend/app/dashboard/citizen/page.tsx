"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fraunces, Inter } from "next/font/google";

import {
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Eye,
  Building2,
  ShieldCheck,
  Info,
  CheckCheck,
  Plus,
} from "lucide-react";

import { useUserStore } from "@/services/user/store/user.store";
import { useGetAllGovernmentServices } from "@/services/government-service/hooks/useGovernmentServices";
import { useMyApplications } from "@/services/application/hooks/useApplications";

import type {
  Application,
  ApplicationStatus,
} from "@/services/application/types/application.types";

// Base routes for this section, so every link stays in sync in one place.
const ROUTES = {
  dashboard: "/dashboard/citizen",
  services: "/dashboard/citizen/services",
  serviceDetails: (id: number) => `/dashboard/citizen/services/${id}`,
  applyToService: (id: number) => `/dashboard/citizen/service/${id}/apply`,
  applications: "/dashboard/citizen/applications",
  applicationDetails: (id: number) => `/dashboard/citizen/applications/${id}`,
};

const display = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-display",
});

const body = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
});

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
  amber: "#D97706",
  red: "#DC2626",
  white: "#FFFFFF",
};

export default function CitizenDashboard() {
  const router = useRouter();

  const user = useUserStore((state) => state.user);

  const {
    data: services,
    isLoading: servicesLoading,
    isError: servicesError,
    error: servicesErrorData,
  } = useGetAllGovernmentServices();

  const {
    data: applications = [],
    isLoading: appsLoading,
    isError: appsError,
    error: appsErrorData,
    refetch: refetchApplications,
  } = useMyApplications();

  const handleApply = (serviceId: number) => {
    router.push(ROUTES.applyToService(serviceId));
  };

  if (!user) {
    return (
      <main
        className="flex min-h-screen items-center justify-center"
        style={{ backgroundColor: C.bg }}
      >
        <div
          className="h-8 w-8 animate-spin rounded-full border-4 border-t-transparent"
          style={{
            borderColor: C.emerald,
            borderTopColor: "transparent",
          }}
        />
      </main>
    );
  }

  const activeServices =
    services?.filter((s) => s.status === "ACTIVE") || [];

  const totalApps = applications.length;

  const pendingApps = applications.filter(
    (a: Application) => a.status === "PENDING"
  ).length;

  const underReviewApps = applications.filter(
    (a: Application) => a.status === "UNDER_REVIEW"
  ).length;

  const approvedApps = applications.filter(
    (a: Application) => a.status === "APPROVED"
  ).length;

  const completedApps = applications.filter(
    (a: Application) => a.status === "COMPLETED"
  ).length;

  const rejectedApps = applications.filter(
    (a: Application) => a.status === "REJECTED"
  ).length;

  const processingApps = pendingApps + underReviewApps;
  const successfulApps = approvedApps + completedApps;

  const recentApps = [...applications]
    .sort(
      (a: Application, b: Application) =>
        new Date(b.createdAt || "").getTime() -
        new Date(a.createdAt || "").getTime()
    )
    .slice(0, 4);

  const firstName = user.fullName.split(" ")[0];


  const STATUS_META: Record<
    ApplicationStatus,
    {
      label: string;
      badge: string;
      dot: string;
      icon: string;
    }
  > = {
    PENDING: {
      label: "Waiting to be reviewed",
      badge: "bg-[#D97706]/10 text-[#B45309] border-[#D97706]/25",
      dot: "bg-[#D97706]",
      icon: "text-[#B45309]",
    },

    UNDER_REVIEW: {
      label: "Being reviewed",
      badge: "bg-blue-50 text-blue-700 border-blue-200",
      dot: "bg-blue-600",
      icon: "text-blue-600",
    },

    APPROVED: {
      label: "Approved",
      badge: "bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/20",
      dot: "bg-[#16A34A]",
      icon: "text-[#16A34A]",
    },

    REJECTED: {
      label: "Not approved",
      badge: "bg-red-50 text-red-600 border-red-200",
      dot: "bg-red-500",
      icon: "text-red-600",
    },

    COMPLETED: {
      label: "Completed",
      badge: "bg-purple-50 text-purple-700 border-purple-200",
      dot: "bg-purple-600",
      icon: "text-purple-600",
    },
    CANCELLED: {
      label: "",
      badge: "",
      dot: "",
      icon: ""
    }
  };

  const getStatusMeta = (status: ApplicationStatus) =>
    STATUS_META[status] ?? {
      label: status,
      badge: "bg-gray-100 text-gray-600 border-gray-200",
      dot: "bg-gray-400",
      icon: "text-gray-500",
    };

  const getStatusIcon = (status: ApplicationStatus) => {
    switch (status) {
      case "COMPLETED":
        return <CheckCheck size={17} />;

      case "APPROVED":
        return <CheckCircle2 size={17} />;

      case "REJECTED":
        return <AlertCircle size={17} />;

      case "UNDER_REVIEW":
        return <Eye size={17} />;

      default:
        return <Clock size={17} />;
    }
  };

  return (
    <>
      {/* Welcome banner */}
      <div
        className="relative overflow-hidden rounded-[22px] p-6 sm:p-8"
        style={{
          background: `linear-gradient(135deg, ${C.emerald} 0%, ${C.emeraldDark} 45%, #0A5A3A 100%)`,
        }}
      >
        {/* Dot-grid texture */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.10]"
          aria-hidden="true"
        >
          <pattern
            id="dotgrid"
            x="0"
            y="0"
            width="22"
            height="22"
            patternUnits="userSpaceOnUse"
          >
            <circle
              cx="1.5"
              cy="1.5"
              r="1.5"
              fill="white"
            />
          </pattern>

          <rect
            width="100%"
            height="100%"
            fill="url(#dotgrid)"
          />
        </svg>

        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />

        <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-white">
              <ShieldCheck size={11} />
              Citizen Portal
            </span>

            <h1 className="mt-3 font-[var(--font-display)] text-[1.4rem] font-medium leading-tight text-white sm:text-2xl">
              Welcome back,{" "}
              <span className="italic">{firstName}</span>
            </h1>

            <p className="mt-1 max-w-md text-[12px] leading-5 text-white/75">
              See what services are available and keep track of every
              application you&apos;ve started, all from one place.
            </p>
          </div>

          <Link
            href={ROUTES.services}
            className="inline-flex w-fit items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-[12px] font-semibold shadow-lg transition-transform hover:-translate-y-0.5"
            style={{ color: C.emerald }}
          >
            <FileText size={15} />
            Start New Application
          </Link>
        </div>

        <div className="relative mt-5 grid grid-cols-3 divide-x divide-white/15 border-t border-white/15 pt-4">
          <div className="pr-3 text-center sm:pr-5">
            <p className="font-[var(--font-display)] text-2xl font-medium text-white">
              {totalApps}
            </p>

            <p className="mt-0.5 text-[10px] text-white/70">
              Total
            </p>
          </div>

          <div className="px-3 text-center sm:px-5">
            <p className="font-[var(--font-display)] text-2xl font-medium text-white">
              {processingApps}
            </p>

            <p className="mt-0.5 text-[10px] text-white/70">
              Being reviewed
            </p>
          </div>

          <div className="pl-3 text-center sm:pl-5">
            <p className="font-[var(--font-display)] text-2xl font-medium text-white">
              {successfulApps}
            </p>

            <p className="mt-0.5 text-[10px] text-white/70">
              Successful
            </p>
          </div>
        </div>
      </div>

      {/* Statistics strip */}
      <div
        className="mt-5 grid grid-cols-2 divide-y rounded-2xl bg-white shadow-sm sm:grid-cols-4 sm:divide-x sm:divide-y-0"
        style={{ border: `1px solid ${C.line}` }}
      >
        <StatCell
          title="Total"
          value={totalApps}
          icon={<FileText size={15} strokeWidth={1.75} />}
          tint="neutral"
        />

        <StatCell
          title="Being reviewed"
          value={processingApps}
          icon={<Clock size={15} strokeWidth={1.75} />}
          tint="amber"
        />

        <StatCell
          title="Approved"
          value={approvedApps}
          icon={<CheckCircle2 size={15} strokeWidth={1.75} />}
          tint="emerald"
        />

        <StatCell
          title="Not approved"
          value={rejectedApps}
          icon={<AlertCircle size={15} strokeWidth={1.75} />}
          tint="red"
        />
      </div>

      {/* Services */}
      <div
        className="mt-6 overflow-hidden rounded-2xl bg-white shadow-sm"
        style={{ border: `1px solid ${C.line}` }}
      >
        <div
          className="flex flex-col items-start justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
          style={{ borderBottom: `1px solid ${C.line}` }}
        >
          <div>
            <h2
              className="font-[var(--font-display)] text-[16px] font-medium"
              style={{ color: C.ink }}
            >
              Available Services
            </h2>

            <p
              className="mt-0.5 text-[12px]"
              style={{ color: C.muted }}
            >
              Choose a service to start your application
            </p>
          </div>

          <Link
            href={ROUTES.services}
            className="flex items-center gap-1 text-[12px] font-semibold"
            style={{ color: C.emerald }}
          >
            View all <ArrowRight size={14} />
          </Link>
        </div>

        {servicesLoading && (
          <div className="flex min-h-[240px] flex-col items-center justify-center">
            <div
              className="h-6 w-6 animate-spin rounded-full border-4 border-t-transparent"
              style={{
                borderColor: C.emerald,
                borderTopColor: "transparent",
              }}
            />

            <p
              className="mt-3 text-[12px]"
              style={{ color: C.muted }}
            >
              Getting the list of services ready…
            </p>
          </div>
        )}

        {servicesError && (
          <div className="flex min-h-[240px] flex-col items-center justify-center px-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertCircle size={22} />
            </div>

            <h3
              className="mt-4 text-[13px] font-semibold"
              style={{ color: C.ink }}
            >
              We couldn&apos;t load the list of services
            </h3>

            <p
              className="mt-1 max-w-md text-[12px]"
              style={{ color: C.muted }}
            >
              {servicesErrorData?.message ||
                "Please check your connection and try again."}
            </p>
          </div>
        )}

        {!servicesLoading &&
          !servicesError &&
          activeServices.length === 0 && (
            <div className="flex min-h-[240px] flex-col items-center justify-center px-6 text-center">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-full"
                style={{
                  backgroundColor: C.emeraldLight,
                  color: C.emerald,
                }}
              >
                <FileText size={20} />
              </div>

              <h3
                className="mt-3 text-[13px] font-semibold"
                style={{ color: C.ink }}
              >
                No services available right now
              </h3>

              <p
                className="mt-1.5 text-[12px]"
                style={{ color: C.muted }}
              >
                Please check back later.
              </p>
            </div>
          )}

        {!servicesLoading &&
          !servicesError &&
          activeServices.length > 0 && (
            <div className="grid grid-cols-1 gap-3 p-5 md:grid-cols-2">
              {activeServices.slice(0, 4).map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  onApply={handleApply}
                />
              ))}
            </div>
          )}
      </div>

      {/* My Applications */}
      <div
        className="mt-6 overflow-hidden rounded-2xl bg-white shadow-sm"
        style={{ border: `1px solid ${C.line}` }}
      >
        <div
          className="flex flex-col items-start justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
          style={{ borderBottom: `1px solid ${C.line}` }}
        >
          <div>
            <h2
              className="font-[var(--font-display)] text-[16px] font-medium"
              style={{ color: C.ink }}
            >
              My Applications
            </h2>

            <p
              className="mt-0.5 text-[12px]"
              style={{ color: C.muted }}
            >
              Track your recent applications
            </p>
          </div>

          <Link
            href={ROUTES.applications}
            className="flex items-center gap-1 text-[12px] font-semibold"
            style={{ color: C.emerald }}
          >
            View all <ArrowRight size={14} />
          </Link>
        </div>

        {appsLoading && (
          <div className="flex min-h-[200px] flex-col items-center justify-center">
            <div
              className="h-6 w-6 animate-spin rounded-full border-4 border-t-transparent"
              style={{
                borderColor: C.emerald,
                borderTopColor: "transparent",
              }}
            />

            <p
              className="mt-3 text-[12px]"
              style={{ color: C.muted }}
            >
              Loading your applications…
            </p>
          </div>
        )}

        {appsError && (
          <div className="flex min-h-[200px] flex-col items-center justify-center px-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertCircle size={22} />
            </div>

            <h3
              className="mt-4 text-[13px] font-semibold"
              style={{ color: C.ink }}
            >
              We couldn&apos;t load your applications
            </h3>

            <p
              className="mt-1 text-[12px]"
              style={{ color: C.muted }}
            >
              {appsErrorData?.message ||
                "Something went wrong. Please try again."}
            </p>

            <button
              onClick={() => refetchApplications()}
              className="mt-4 rounded-lg px-4 py-2 text-[12px] font-semibold text-white"
              style={{ backgroundColor: C.emerald }}
            >
              Try again
            </button>
          </div>
        )}

        {!appsLoading &&
          !appsError &&
          recentApps.length === 0 && (
            <div className="flex min-h-[200px] flex-col items-center justify-center px-6 text-center">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-full"
                style={{
                  backgroundColor: C.emeraldLight,
                  color: C.emerald,
                }}
              >
                <FileText size={20} />
              </div>

              <h3
                className="mt-3 text-[13px] font-semibold"
                style={{ color: C.ink }}
              >
                You haven&apos;t started any applications yet
              </h3>

              <p
                className="mt-1.5 text-[12px]"
                style={{ color: C.muted }}
              >
                Choose a service to get started.
              </p>

              <Link
                href={ROUTES.services}
                className="mt-4 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-[12px] font-semibold text-white"
                style={{ backgroundColor: C.emerald }}
              >
                <Plus size={14} />
                Start an application
              </Link>
            </div>
          )}

        {!appsLoading &&
          !appsError &&
          recentApps.length > 0 && (
            <div
              className="divide-y"
              style={{ borderColor: C.line }}
            >
              {recentApps.map((app: Application) => (
                <ApplicationItem
                  key={app.id}
                  app={app}
                  getStatusMeta={getStatusMeta}
                  getStatusIcon={getStatusIcon}
                />
              ))}
            </div>
          )}
      </div>

      {/* Quick tips */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TipCard
          icon={<Info size={17} strokeWidth={1.75} />}
          title="Need Help?"
          desc="Visit our help center for guides and support."
          link="/help"
          linkText="Learn more"
          tone="blue"
        />

        <TipCard
          icon={<ShieldCheck size={17} strokeWidth={1.75} />}
          title="Secure Portal"
          desc="Your application data is encrypted and protected."
          link="/security"
          linkText="Learn more"
          tone="emerald"
        />
      </div>
    </>
  );
}

// ==========================================
// Components
// ==========================================

function ServiceCard({
  service,
  onApply,
}: {
  service: {
    id: number;
    name: string;
    description: string;
    requiredDocuments: string;
    processingTime: string;
    status: string;
  };
  onApply: (id: number) => void;
}) {
  const docCount =
    service.requiredDocuments?.split(",").filter(Boolean).length || 0;

  return (
    <article
      className="group flex flex-col rounded-2xl p-6 transition-all duration-200 hover:-translate-y-0.5"
      style={{
        backgroundColor: C.white,
        border: `1px solid ${C.line}`,
        boxShadow: "0 1px 2px rgba(15,23,42,0.04)",
      }}
      onMouseEnter={(e) =>
        (e.currentTarget.style.boxShadow = "0 12px 24px -8px rgba(15,23,42,0.10)")
      }
      onMouseLeave={(e) =>
        (e.currentTarget.style.boxShadow = "0 1px 2px rgba(15,23,42,0.04)")
      }
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
            style={{ backgroundColor: C.emeraldLight, color: C.emerald }}
          >
            <Building2 size={19} strokeWidth={1.75} />
          </div>
          <h3
            className="text-[15px] font-semibold leading-snug"
            style={{ color: C.ink }}
          >
            {service.name}
          </h3>
        </div>

        <span
          className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-medium"
          style={{ backgroundColor: C.emeraldLight, color: C.emerald }}
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: C.emerald }}
          />
          Available
        </span>
      </div>

      <p
        className="mt-3 line-clamp-2 text-sm leading-relaxed"
        style={{ color: C.muted }}
      >
        {service.description}
      </p>

      {service.requiredDocuments && (
        <div className="mt-3 flex items-start gap-1.5">
          <FileText size={13} className="mt-0.5 shrink-0" style={{ color: C.faint }} />
          <p
            className="line-clamp-1 text-xs leading-relaxed"
            style={{ color: C.muted }}
          >
            You&apos;ll need: {service.requiredDocuments}
          </p>
        </div>
      )}

      <div
        className="mt-4 grid grid-cols-2 gap-3 border-t pt-4"
        style={{ borderColor: C.line }}
      >
        <div>
          <p
            className="text-[9px] font-medium uppercase tracking-wider"
            style={{ color: C.faint }}
          >
            Typical wait
          </p>
          <div className="mt-1 flex items-center gap-1.5">
            <Clock size={13} style={{ color: C.gold }} />
            <span
              className="truncate text-xs font-medium"
              style={{ color: C.ink }}
            >
              {service.processingTime}
            </span>
          </div>
        </div>

        <div>
          <p
            className="text-[9px] font-medium uppercase tracking-wider"
            style={{ color: C.faint }}
          >
            Documents
          </p>
          <div className="mt-1 flex items-center gap-1.5">
            <FileText size={13} style={{ color: C.emerald }} />
            <span className="text-xs font-medium" style={{ color: C.ink }}>
              {docCount} needed
            </span>
          </div>
        </div>
      </div>

      <div
        className="mt-5 flex items-center justify-between gap-3 border-t pt-4"
        style={{ borderColor: C.line }}
      >
        <Link
          href={ROUTES.serviceDetails(service.id)}
          className="inline-flex items-center gap-1.5 text-xs font-medium transition-colors hover:text-slate-700"
          style={{ color: C.muted }}
        >
          <Eye size={14} strokeWidth={1.75} />
          What you&apos;ll need
        </Link>

        <button
          onClick={() => onApply(service.id)}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-colors"
          style={{ backgroundColor: C.emerald }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.backgroundColor = C.emeraldDark)
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor = C.emerald)
          }
        >
          Start application
          <ArrowRight size={13} />
        </button>
      </div>
    </article>
  );
}

function StatCell({
  title,
  value,
  icon,
  tint,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  tint: "neutral" | "emerald" | "amber" | "red";
}) {
  const tints: Record<
    string,
    {
      bg: string;
      fg: string;
    }
  > = {
    neutral: {
      bg: "rgba(20,35,28,0.06)",
      fg: C.ink,
    },

    emerald: {
      bg: C.emeraldLight,
      fg: C.emerald,
    },

    amber: {
      bg: "rgba(217,119,6,0.12)",
      fg: C.gold,
    },

    red: {
      bg: "#FEF2F2",
      fg: C.red,
    },
  };

  const t = tints[tint];

  return (
    <div className="flex items-center gap-3 p-4">
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
        style={{
          backgroundColor: t.bg,
          color: t.fg,
        }}
      >
        {icon}
      </div>

      <div>
        <p
          className="font-[var(--font-display)] text-xl font-medium leading-none"
          style={{ color: C.ink }}
        >
          {value}
        </p>

        <p
          className="mt-1 text-[11px]"
          style={{ color: C.muted }}
        >
          {title}
        </p>
      </div>
    </div>
  );
}

function ApplicationItem({
  app,
  getStatusMeta,
  getStatusIcon,
}: {
  app: Application;

  getStatusMeta: (status: ApplicationStatus) => {
    label: string;
    badge: string;
    dot: string;
    icon: string;
  };

  getStatusIcon: (status: ApplicationStatus) => React.ReactNode;
}) {
  const router = useRouter();

  const status = app.status as ApplicationStatus;
  const meta = getStatusMeta(status);

  return (
    <div
      className="flex flex-col gap-2.5 px-5 py-3.5 transition-colors hover:bg-[#16A34A]/[0.03] sm:flex-row sm:items-center sm:justify-between"
      style={{ borderColor: C.line }}
    >
      <div className="flex items-center gap-3.5">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${meta.badge}`}
        >
          <span className={meta.icon}>
            {getStatusIcon(status)}
          </span>
        </div>

        <div className="min-w-0">
          <p
            className="truncate text-[13px] font-medium"
            style={{ color: C.ink }}
          >
            {app.serviceName || `Service #${app.serviceId}`}
          </p>

          <div className="mt-0.5 flex flex-wrap items-center gap-2.5">
            <p
              className="text-[11px]"
              style={{ color: C.muted }}
            >
              Ref:{" "}
              <span className="font-mono">
                {app.referenceNumber || `APP-${app.id}`}
              </span>
            </p>

            <p
              className="text-[11px]"
              style={{ color: C.muted }}
            >
              {app.submittedAt
                ? new Date(app.submittedAt).toLocaleDateString(
                    "en-US",
                    {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    }
                  )
                : "Not submitted yet"}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${meta.badge}`}
        >
          <span
            className={`h-1 w-1 rounded-full ${meta.dot}`}
          />

          {meta.label}
        </span>

        <button
          onClick={() => router.push(ROUTES.applicationDetails(app.id))}
          aria-label="View application"
          className="rounded-full p-1.5 transition-colors hover:bg-[#16A34A]/10"
          style={{ color: C.muted }}
        >
          <Eye size={14} strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}

function TipCard({
  icon,
  title,
  desc,
  link,
  linkText,
  tone,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  link: string;
  linkText: string;
  tone: "blue" | "emerald";
}) {
  const tones = {
    blue: {
      border: "#DBEAFE",
      gradient:
        "linear-gradient(135deg, #EFF6FF, rgba(239,246,255,0.3))",
      iconBg: "rgba(37,99,235,0.1)",
      iconFg: "#2563EB",
    },

    emerald: {
      border: C.emeraldLight,
      gradient: `linear-gradient(135deg, ${C.emeraldLight}, rgba(240,253,244,0.3))`,
      iconBg: C.emeraldLight,
      iconFg: C.emerald,
    },
  }[tone];

  return (
    <div
      className="rounded-2xl p-5"
      style={{
        border: `1px solid ${tones.border}`,
        background: tones.gradient,
      }}
    >
      <div className="flex items-start gap-3.5">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl"
          style={{
            backgroundColor: tones.iconBg,
            color: tones.iconFg,
          }}
        >
          {icon}
        </div>

        <div>
          <h4
            className="text-[13px] font-semibold"
            style={{ color: C.ink }}
          >
            {title}
          </h4>

          <p
            className="mt-0.5 text-[11px]"
            style={{ color: C.muted }}
          >
            {desc}
          </p>

          <Link
            href={link}
            className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold hover:underline"
            style={{ color: tones.iconFg }}
          >
            {linkText}
            <ArrowRight size={12} />
          </Link>
        </div>
      </div>
    </div>
  );
}