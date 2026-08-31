"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Loader2,
  ArrowLeft,
  FileText,
  Calendar,
  MessageSquare,
  CheckCircle2,
  Clock,
  AlertCircle,
  Eye,
} from "lucide-react";
import { useMyApplication } from "@/services/application/hooks/useApplications";
import ApplicationFormDataView from "@/components/application/ApplicationFormDataView";

const C = {
  bg: "#F9FAFB",
  ink: "#111827",
  muted: "#6B7280",
  line: "#F3F4F6",
  emerald: "#16A34A",
  emeraldDark: "#15803D",
  emeraldLight: "#F0FDF4",
  gold: "#D97706",
  red: "#DC2626",
};

export default function CitizenApplicationDetailPage() {
  const params = useParams<{ id: string }>();
  const query = useMyApplication(Number(params.id));
  const application = query.data;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "COMPLETED":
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
      <div className="flex items-center justify-between gap-4">
        <div>
          <p
            className="text-[11px] font-semibold uppercase tracking-widest"
            style={{ color: C.gold }}
          >
            Application details
          </p>
          <h1 className="mt-1.5 text-2xl font-bold" style={{ color: C.ink }}>
            {application?.serviceName || "Application Details"}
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
          style={{ border: `1px solid ${C.line}`, color: C.muted }}
        >
          <ArrowLeft size={13} />
          Back
        </Link>
      </div>

      {query.isLoading ? (
        <div className="mt-10 flex items-center justify-center">
          <Loader2 className="animate-spin" size={28} style={{ color: C.emerald }} />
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
              icon={<Calendar size={14} style={{ color: C.emerald }} />}
              label="Submitted"
              value={
                application.submittedAt
                  ? new Date(application.submittedAt).toLocaleString()
                  : "Not available"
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

          <div className="mt-6">
            <h2 className="text-[15px] font-semibold" style={{ color: C.ink }}>
              Submitted information
            </h2>
            <p className="mt-1 text-[13px]" style={{ color: C.muted }}>
              All answers from your application form.
            </p>
            <div className="mt-4">
              <ApplicationFormDataView formData={application.formData || {}} />
            </div>
          </div>

          {application.status === "REJECTED" && (
            <div
              className="mt-6 rounded-xl border px-4 py-4 text-sm"
              style={{ borderColor: "#FECACA", backgroundColor: "#FEF2F2", color: C.red }}
            >
              This application was rejected. You can submit a new application for
              the same service when you are ready.
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <Link
              href="/dashboard/citizen/applications"
              className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[12px] font-semibold text-white shadow-sm transition"
              style={{ backgroundColor: C.emerald }}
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

function DetailItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg p-3.5" style={{ backgroundColor: C.bg }}>
      <div className="flex items-center gap-2">
        {icon}
        <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: C.muted }}>
          {label}
        </p>
      </div>
      <p className="mt-2 text-[13px] font-medium" style={{ color: C.ink }}>
        {value}
      </p>
    </div>
  );
}
