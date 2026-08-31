"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Eye,
  Search,
  FileText,
  Users,
  Mail,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  X,
  ExternalLink,
  Download,
  ArrowLeft,
  Check,
} from "lucide-react";

import { useUserStore } from "@/services/user/store/user.store";
import {
  getAllApplications,
  updateApplicationStatus,
} from "@/services/application/api/admin-application.apis";
import { getStatusLabel } from "@/services/application/types/application.types";
import type {
  Application,
  ApplicationDocument,
  ApplicationStatus,
} from "@/services/application/types/application.types";

const statuses: ApplicationStatus[] = [
  "UNDER_REVIEW",
  "APPROVED",
  "REJECTED",
  "COMPLETED",
];

const C = {
  ink: "#111827",
  muted: "#6B7280",
  faint: "#9CA3AF",
  line: "#F3F4F6",
  emerald: "#10B981",
  emeraldDark: "#059669",
  emeraldLight: "#D1FAE5",
  gold: "#D97706",
  blue: "#3B82F6",
  blueLight: "#DBEAFE",
  red: "#EF4444",
  redLight: "#FEE2E2",
  purple: "#8B5CF6",
  purpleLight: "#EDE9FE",
  bg: "#F9FAFB",
  white: "#FFFFFF",
};

const StatusIcon = {
  PENDING: Clock,
  UNDER_REVIEW: AlertCircle,
  APPROVED: CheckCircle2,
  REJECTED: XCircle,
  COMPLETED: CheckCircle2,
};

const StatusColors: Record<ApplicationStatus, { bg: string; color: string }> = {
  PENDING: { bg: "#FEF3C7", color: "#D97706" },
  UNDER_REVIEW: { bg: C.blueLight, color: C.blue },
  APPROVED: { bg: C.emeraldLight, color: C.emeraldDark },
  REJECTED: { bg: C.redLight, color: C.red },
  COMPLETED: { bg: C.purpleLight, color: C.purple },
};

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg,#10B981,#059669)",
  "linear-gradient(135deg,#3B82F6,#2563EB)",
  "linear-gradient(135deg,#8B5CF6,#7C3AED)",
  "linear-gradient(135deg,#D97706,#B45309)",
  "linear-gradient(135deg,#EF4444,#DC2626)",
];

function avatarGradient(name?: string) {
  const idx = (name?.charCodeAt(0) ?? 0) % AVATAR_GRADIENTS.length;
  return AVATAR_GRADIENTS[idx];
}

function StatusBadge({ status }: { status: ApplicationStatus }) {
  const Icon = StatusIcon[status] || Clock;
  const colors = StatusColors[status];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium"
      style={{ backgroundColor: colors.bg, color: colors.color }}
    >
      <Icon size={12} />
      {getStatusLabel(status)}
    </span>
  );
}

function DocumentsButton({
  application,
  onOpen,
}: {
  application: Application;
  onOpen: (app: Application) => void;
}) {
  const count = application.documents?.length ?? 0;
  if (count === 0) {
    return (
      <span className="text-xs" style={{ color: C.faint }}>
        No files
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onOpen(application);
      }}
      className="inline-flex items-center gap-1.5 text-xs font-medium transition-colors duration-150 hover:text-blue-700"
      style={{ color: C.blue }}
    >
      <FileText size={14} />
      {count} File{count > 1 ? "s" : ""}
    </button>
  );
}

// Modern Toast Component
function Toast({
  message,
  status,
  onClose,
}: {
  message: string;
  status: ApplicationStatus;
  onClose: () => void;
}) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const colors = StatusColors[status] || StatusColors.PENDING;

  return (
    <div className="fixed bottom-6 right-6 z-[100] animate-slide-up">
      <div
        className="flex items-center gap-3 rounded-xl border bg-white px-4 py-3 shadow-2xl"
        style={{ borderColor: colors.bg }}
      >
        <span
          className="flex h-8 w-8 items-center justify-center rounded-full"
          style={{ backgroundColor: colors.bg, color: colors.color }}
        >
          <Check size={16} />
        </span>
        <div className="pr-2">
          <p className="text-sm font-semibold" style={{ color: C.ink }}>
            Status Updated
          </p>
          <p className="text-xs" style={{ color: C.muted }}>
            {message}
          </p>
        </div>
        <button onClick={onClose} className="rounded-full p-1 hover:bg-gray-100">
          <X size={14} style={{ color: C.muted }} />
        </button>
      </div>
    </div>
  );
}

function ReviewApplicationModal({
  application,
  onClose,
  onUpdateStatus,
  isUpdating,
}: {
  application: Application | null;
  onClose: () => void;
  onUpdateStatus: (id: number, status: ApplicationStatus) => void;
  isUpdating: boolean;
}) {
  if (!application) return null;
  const docs = application.documents ?? [];
  const formData = application.formData || {};

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex w-full max-w-3xl max-h-[90vh] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 border-b border-gray-100 p-6">
          <div className="flex items-start justify-between">
            <div>
              <p
                className="text-xs font-medium uppercase tracking-wide"
                style={{ color: C.gold }}
              >
                Application Review
              </p>
              <h2 className="mt-1 text-xl font-semibold" style={{ color: C.ink }}>
                {application.serviceName}
              </h2>
              <p className="mt-1 font-mono text-xs" style={{ color: C.emeraldDark }}>
                {application.referenceNumber}
              </p>
            </div>
            <button
              onClick={onClose}
              className="rounded-full p-1 transition hover:bg-gray-100"
              aria-label="Close"
            >
              <X size={18} style={{ color: C.muted }} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-gray-50 p-4">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white"
                  style={{ background: avatarGradient(application.fullName) }}
                >
                  {application.fullName?.charAt(0) || "U"}
                </div>
                <div>
                  <p className="text-sm font-semibold" style={{ color: C.ink }}>
                    {application.fullName}
                  </p>
                  <p className="text-xs" style={{ color: C.muted }}>
                    {application.applicantEmail}
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-xs font-medium" style={{ color: C.muted }}>
                Submitted On
              </p>
              <p className="mt-1 text-sm font-semibold" style={{ color: C.ink }}>
                {new Date(application.submittedAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-semibold" style={{ color: C.ink }}>
              Application Details
            </h3>
            <div className="mt-3 space-y-2">
              {Object.entries(formData).map(([key, value]) => (
                <div
                  key={key}
                  className="flex justify-between gap-4 border-b border-gray-100 pb-2 text-sm"
                >
                  <span style={{ color: C.muted }}>{key}</span>
                  <span className="font-medium text-right" style={{ color: C.ink }}>
                    {value || "—"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-semibold" style={{ color: C.ink }}>
              Attached Documents
            </h3>
            {docs.length === 0 ? (
              <p className="mt-2 text-sm" style={{ color: C.muted }}>
                No documents uploaded.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {docs.map((doc: ApplicationDocument, i: number) => (
                  <div
                    key={doc.id ?? i}
                    className="flex items-center justify-between rounded-xl p-3 transition hover:bg-gray-50"
                    style={{ border: `1px solid ${C.line}` }}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                        style={{ backgroundColor: C.blueLight, color: C.blue }}
                      >
                        <FileText size={16} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium" style={{ color: C.ink }}>
                          {doc.fileName || `Document ${i + 1}`}
                        </p>
                        <p className="text-xs" style={{ color: C.muted }}>
                          {doc.contentType || "File"}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <a
                        href={doc.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg p-2 transition hover:bg-blue-50"
                        style={{ color: C.blue }}
                        title="Preview"
                      >
                        <ExternalLink size={15} />
                      </a>
                      <a
                        href={doc.fileUrl}
                        download
                        className="rounded-lg p-2 transition hover:bg-emerald-50"
                        style={{ color: C.emeraldDark }}
                        title="Download"
                      >
                        <Download size={15} />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="shrink-0 border-t border-gray-100 bg-gray-50 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold" style={{ color: C.ink }}>
                Update Status
              </p>
              <p className="text-xs" style={{ color: C.muted }}>
                Current: {getStatusLabel(application.status)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {statuses.map((statusOption) => (
                <button
                  key={statusOption}
                  disabled={isUpdating}
                  onClick={() => onUpdateStatus(application.id, statusOption)}
                  className="rounded-lg px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
                  style={{ backgroundColor: StatusColors[statusOption].color }}
                >
                  {getStatusLabel(statusOption)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-gray-200" />
          <div className="space-y-2">
            <div className="h-3 w-28 rounded bg-gray-200" />
            <div className="h-2.5 w-36 rounded bg-gray-100" />
          </div>
        </div>
      </td>
      <td className="px-5 py-4">
        <div className="h-3 w-20 rounded bg-gray-200" />
      </td>
      <td className="px-5 py-4">
        <div className="h-3 w-16 rounded bg-gray-200" />
      </td>
      <td className="px-5 py-4">
        <div className="h-3 w-16 rounded bg-gray-200" />
      </td>
      <td className="px-5 py-4">
        <div className="h-3 w-14 rounded bg-gray-200" />
      </td>
      <td className="px-5 py-4">
        <div className="h-6 w-20 rounded-full bg-gray-200" />
      </td>
      <td className="px-5 py-4">
        <div className="ml-auto h-8 w-24 rounded-lg bg-gray-200" />
      </td>
    </tr>
  );
}

export default function AdminApplicationsPage() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [showDocumentModal, setShowDocumentModal] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | "ALL">(
    "ALL"
  );
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    status: ApplicationStatus;
  } | null>(null);

  const applications = useQuery({
    queryKey: ["admin-applications"],
    queryFn: getAllApplications,
    enabled: user?.role === "ADMIN",
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: ApplicationStatus }) =>
      updateApplicationStatus(id, status),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["admin-applications"] });
      setToast({
        message: `${variables.status.replace(/_/g, " ")} successfully.`,
        status: variables.status,
      });
    },
    onError: (error) => {
      setToast({
        message: `Failed to update status: ${error.message}`,
        status: "REJECTED",
      });
    },
  });

  useEffect(() => {
    if (user && user.role !== "ADMIN") {
      router.replace("/login");
    }
  }, [router, user]);

  const filteredApps = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return (applications.data || []).filter((app) => {
      const matchesSearch =
        !term ||
        app.fullName?.toLowerCase().includes(term) ||
        app.referenceNumber?.toLowerCase().includes(term) ||
        app.serviceName?.toLowerCase().includes(term);
      const matchesStatus =
        statusFilter === "ALL" || app.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [applications.data, searchTerm, statusFilter]);

  const statusCounts = useMemo(() => {
    const counts: Partial<Record<ApplicationStatus, number>> = {};
    for (const app of applications.data || []) {
      counts[app.status] = (counts[app.status] || 0) + 1;
    }
    return counts;
  }, [applications.data]);

  const hasActiveFilters = searchTerm.trim() !== "" || statusFilter !== "ALL";

  if (!user || user.role !== "ADMIN") {
    return null;
  }

  const handleUpdateStatus = (id: number, status: ApplicationStatus) => {
    statusMutation.mutate({ id, status });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 lg:p-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p
            className="text-xs font-medium uppercase tracking-wide"
            style={{ color: C.gold }}
          >
            Administration
          </p>
          <h1 className="mt-1 text-2xl font-semibold" style={{ color: C.ink }}>
            Applications
          </h1>
          <p className="mt-1 text-sm" style={{ color: C.muted }}>
            Review, track, and manage all citizen applications.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="rounded-full px-3 py-1 text-xs font-medium"
            style={{ backgroundColor: C.emeraldLight, color: C.emeraldDark }}
          >
            {applications.data?.length ?? 0} Total
          </span>
          {statuses.map((s) =>
            statusCounts[s] ? (
              <span
                key={s}
                className="rounded-full px-3 py-1 text-xs font-medium"
                style={{
                  backgroundColor: StatusColors[s].bg,
                  color: StatusColors[s].color,
                }}
              >
                {statusCounts[s]} {getStatusLabel(s)}
              </span>
            ) : null
          )}
        </div>
      </div>

      {/* Filters */}
      <div
        className="mt-6 flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
        style={{ border: `1px solid ${C.line}` }}
      >
        <div className="relative w-full sm:max-w-xs">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: C.muted }}
          />
          <input
            type="text"
            placeholder="Search by applicant, service, or ref..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border py-2 pl-10 pr-8 text-sm outline-none transition-colors duration-150"
            style={{ borderColor: C.line, backgroundColor: C.bg, color: C.ink }}
            onFocus={(e) => (e.currentTarget.style.borderColor = C.emerald)}
            onBlur={(e) => (e.currentTarget.style.borderColor = C.line)}
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 hover:bg-gray-200"
              aria-label="Clear search"
            >
              <X size={13} style={{ color: C.muted }} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(["ALL", ...statuses] as (ApplicationStatus | "ALL")[]).map(
            (status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className="rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150"
                style={{
                  backgroundColor:
                    statusFilter === status ? C.emerald : C.bg,
                  color: statusFilter === status ? "white" : C.muted,
                  border: `1px solid ${
                    statusFilter === status ? C.emerald : C.line
                  }`,
                }}
              >
                {status === "ALL" ? "All" : getStatusLabel(status)}
              </button>
            )
          )}
          {hasActiveFilters && (
            <button
              onClick={() => {
                setSearchTerm("");
                setStatusFilter("ALL");
              }}
              className="ml-1 flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 hover:bg-gray-100"
              style={{ color: C.muted }}
            >
              <X size={12} /> Clear
            </button>
          )}
        </div>
      </div>

      {/* Applications Table (desktop) */}
      <div
        className="mt-6 hidden overflow-hidden rounded-2xl bg-white shadow-sm lg:block"
        style={{ border: `1px solid ${C.line}` }}
      >
        {applications.isError ? (
          <div className="p-10 text-center">
            <XCircle size={28} style={{ color: C.red }} className="mx-auto" />
            <p className="mt-2 text-sm font-medium" style={{ color: C.red }}>
              Failed to load applications
            </p>
            <p className="text-xs" style={{ color: C.muted }}>
              {applications.error.message}
            </p>
          </div>
        ) : !applications.isLoading && filteredApps.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 p-16">
            <Users size={28} style={{ color: C.faint }} />
            <p className="text-sm" style={{ color: C.muted }}>
              {hasActiveFilters
                ? "No applications match your filters"
                : "No applications yet"}
            </p>
            {hasActiveFilters && (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("ALL");
                }}
                className="mt-1 text-xs font-medium"
                style={{ color: C.emeraldDark }}
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="max-h-[70vh] overflow-y-auto">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 z-10 border-b bg-gray-50 text-xs font-medium uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-5 py-4">Applicant</th>
                  <th className="px-5 py-4">Service</th>
                  <th className="px-5 py-4">Reference</th>
                  <th className="px-5 py-4">Submitted</th>
                  <th className="px-5 py-4">Documents</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {applications.isLoading
                  ? Array.from({ length: 6 }).map((_, i) => (
                      <SkeletonRow key={i} />
                    ))
                  : filteredApps.map((application) => (
                      <tr
                        key={application.id}
                        className="cursor-pointer transition-colors duration-150 hover:bg-gray-50/80"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2.5">
                            <div
                              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-medium text-white"
                              style={{
                                background: avatarGradient(
                                  application.fullName
                                ),
                              }}
                            >
                              {application.fullName?.charAt(0) || "U"}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-gray-900">
                                {application.fullName}
                              </p>
                              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-gray-500">
                                <Mail size={11} />
                                <span className="truncate">
                                  {application.applicantEmail}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-gray-700">
                          {application.serviceName}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className="font-mono text-xs"
                            style={{ color: C.emeraldDark }}
                          >
                            {application.referenceNumber}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1.5 text-xs text-gray-500">
                            <Calendar size={12} />
                            {new Date(
                              application.submittedAt
                            ).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                            })}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <DocumentsButton
                            application={application}
                            onOpen={setSelectedApp}
                          />
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge status={application.status} />
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedApp(application)}
                            className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium text-white transition-colors duration-150"
                            style={{ backgroundColor: C.emerald }}
                            onMouseEnter={(e) =>
                              (e.currentTarget.style.backgroundColor =
                                C.emeraldDark)
                            }
                            onMouseLeave={(e) =>
                              (e.currentTarget.style.backgroundColor =
                                C.emerald)
                            }
                          >
                            <Eye size={13} /> Review
                          </button>
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Applications Cards (mobile/tablet) */}
      <div className="mt-6 space-y-3 lg:hidden">
        {applications.isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="animate-pulse rounded-2xl bg-white p-4 shadow-sm"
              style={{ border: `1px solid ${C.line}` }}
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-gray-200" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 w-1/2 rounded bg-gray-200" />
                  <div className="h-2.5 w-2/3 rounded bg-gray-100" />
                </div>
              </div>
            </div>
          ))
        ) : applications.isError ? (
          <div
            className="rounded-2xl bg-white p-8 text-center shadow-sm"
            style={{ border: `1px solid ${C.line}` }}
          >
            <XCircle size={26} style={{ color: C.red }} className="mx-auto" />
            <p className="mt-2 text-sm font-medium" style={{ color: C.red }}>
              Failed to load applications
            </p>
          </div>
        ) : filteredApps.length === 0 ? (
          <div
            className="rounded-2xl bg-white p-10 text-center shadow-sm"
            style={{ border: `1px solid ${C.line}` }}
          >
            <Users size={26} style={{ color: C.faint }} className="mx-auto" />
            <p className="mt-2 text-sm" style={{ color: C.muted }}>
              {hasActiveFilters
                ? "No applications match your filters"
                : "No applications yet"}
            </p>
          </div>
        ) : (
          filteredApps.map((application) => (
            <div
              key={application.id}
              className="cursor-pointer rounded-2xl bg-white p-4 shadow-sm transition-shadow duration-150 hover:shadow-md"
              style={{ border: `1px solid ${C.line}` }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-medium text-white"
                    style={{ background: avatarGradient(application.fullName) }}
                  >
                    {application.fullName?.charAt(0) || "U"}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-900">
                      {application.fullName}
                    </p>
                    <p className="truncate text-xs text-gray-500">
                      {application.serviceName}
                    </p>
                  </div>
                </div>
                <StatusBadge status={application.status} />
              </div>

              <div
                className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs"
                style={{ color: C.muted }}
              >
                <span className="font-mono" style={{ color: C.emeraldDark }}>
                  {application.referenceNumber}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar size={12} />
                  {new Date(application.submittedAt).toLocaleDateString(
                    "en-US",
                    { month: "short", day: "numeric" }
                  )}
                </span>
                <DocumentsButton application={application} onOpen={setSelectedApp} />
              </div>

              <div
                className="mt-3 flex items-center gap-2"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => setSelectedApp(application)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-white"
                  style={{ backgroundColor: C.emerald }}
                >
                  <Eye size={13} /> Review
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Review Modal */}
      <ReviewApplicationModal
        application={selectedApp}
        onClose={() => setSelectedApp(null)}
        onUpdateStatus={handleUpdateStatus}
        isUpdating={statusMutation.isPending}
      />

      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          status={toast.status}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}