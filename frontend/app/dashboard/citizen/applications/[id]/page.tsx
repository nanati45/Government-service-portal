"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Loader2, ArrowLeft, FileText, Calendar, User, Phone, MapPin, CreditCard, MessageSquare, CheckCircle2, Clock, AlertCircle, Eye } from "lucide-react";
import { useMyApplication } from "@/services/application/hooks/useApplications";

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

export default function CitizenApplicationDetailPage() {
  const params = useParams<{ id: string }>();
  const query = useMyApplication(Number(params.id));
  const application = query.data;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return <CheckCircle2 size={16} style={{ color: C.emerald }} />;
      case "APPROVED":
        return <CheckCircle2 size={16} style={{ color: C.emerald }} />;
      case "REJECTED":
        return <AlertCircle size={16} style={{ color: C.red }} />;
      case "UNDER_REVIEW":
        return <Eye size={16} style={{ color: "#2563EB" }} />;
      default:
        return <Clock size={16} style={{ color: C.gold }} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED":
      case "APPROVED":
        return C.emerald;
      case "REJECTED":
        return C.red;
      case "UNDER_REVIEW":
        return "#2563EB";
      default:
        return C.gold;
    }
  };

  const getStatusBg = (status: string) => {
    switch (status) {
      case "COMPLETED":
      case "APPROVED":
        return C.emeraldLight;
      case "REJECTED":
        return "#FEF2F2";
      case "UNDER_REVIEW":
        return "#EFF6FF";
      default:
        return "#FEF3C7";
    }
  };

  return (
    <>
      {/* Page Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <p
            className="text-[11px] font-semibold uppercase tracking-widest"
            style={{ color: C.gold }}
          >
            Application details
          </p>
          <h1 className="mt-1.5 text-2xl font-bold" style={{ color: C.ink }}>
            Application Details
          </h1>
          {application && (
            <p className="mt-0.5 font-mono text-[13px]" style={{ color: C.emerald }}>
              {application.referenceNumber}
            </p>
          )}
        </div>
        <Link
          href="/dashboard/citizen/applications"
          className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[12px] font-semibold transition"
          style={{
            border: `1px solid ${C.line}`,
            color: C.muted,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = C.bg;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "transparent";
          }}
        >
          <ArrowLeft size={13} />
          Back
        </Link>
      </div>

      {/* Content */}
      {query.isLoading ? (
        <div className="mt-10 flex items-center justify-center">
          <Loader2
            className="animate-spin"
            size={28}
            style={{ color: C.emerald }}
          />
        </div>
      ) : query.error ? (
        <div
          className="mt-6 rounded-xl border p-4"
          style={{ borderColor: "#FECACA", backgroundColor: "#FEF2F2" }}
        >
          <p className="text-sm" style={{ color: C.red }}>
            {query.error.message}
          </p>
        </div>
      ) : application ? (
        <>
          {/* Status Badge */}
          <div
            className="mt-6 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[12px] font-semibold"
            style={{
              backgroundColor: getStatusBg(application.status),
              color: getStatusColor(application.status),
            }}
          >
            {getStatusIcon(application.status)}
            {application.status?.replace("_", " ") || "Unknown"}
          </div>

          {/* Details Grid */}
          <div
            className="mt-4 grid gap-3 rounded-xl bg-white p-5 shadow-sm sm:grid-cols-2"
            style={{ border: `1px solid ${C.line}` }}
          >
            <DetailItem
              icon={<FileText size={14} style={{ color: C.emerald }} />}
              label="Service"
              value={application.serviceName}
            />
            <DetailItem
              icon={<User size={14} style={{ color: C.emerald }} />}
              label="Full Name"
              value={application.fullName}
            />
            <DetailItem
              icon={<Calendar size={14} style={{ color: C.emerald }} />}
              label="Date of Birth"
              value={application.dateOfBirth || "Not provided"}
            />
            <DetailItem
              icon={<User size={14} style={{ color: C.emerald }} />}
              label="Gender"
              value={application.gender || "Not provided"}
            />
            <DetailItem
              icon={<CreditCard size={14} style={{ color: C.emerald }} />}
              label="National ID"
              value={application.nationalId || "Not provided"}
            />
            <DetailItem
              icon={<Phone size={14} style={{ color: C.emerald }} />}
              label="Phone"
              value={application.phone || "Not provided"}
            />
            <DetailItem
              icon={<MapPin size={14} style={{ color: C.emerald }} />}
              label="Address"
              value={application.address || "Not provided"}
            />
            <DetailItem
              icon={<FileText size={14} style={{ color: C.emerald }} />}
              label="Documents"
              value={
                Array.isArray(application.documentUrls)
                  ? application.documentUrls.length > 0
                    ? `${application.documentUrls.length} document(s)`
                    : "No documents"
                  : application.documentUrls || "No documents"
              }
            />
            <div className="sm:col-span-2">
              <DetailItem
                icon={<MessageSquare size={14} style={{ color: C.emerald }} />}
                label="Message"
                value={application.message || "No message provided"}
              />
            </div>
          </div>

          {/* Return Button */}
          <div className="mt-6 flex justify-end">
            <Link
              href="/dashboard/citizen/applications"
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
              Back to Applications
            </Link>
          </div>
        </>
      ) : null}
    </>
  );
}

// ==========================================
// Components
// ==========================================

function DetailItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}) {
  return (
    <div
      className="rounded-lg p-3.5"
      style={{ backgroundColor: C.bg }}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 shrink-0">{icon}</div>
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
            {value || "Not provided"}
          </p>
        </div>
      </div>
    </div>
  );
}