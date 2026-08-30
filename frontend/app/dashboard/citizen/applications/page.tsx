"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Loader2,
  Eye,
  FileText,
  Calendar,
  User,
  Phone,
  Mail,
  MapPin,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  ChevronRight,
  Search,
  X,
  Download,
  Copy,
  Check,
  Building2,
  Home,
  BadgeCheck,
  FileCheck,
  MessageSquare,
  Users,
  Briefcase,
  Heart,
  Award,
  File,
  Pencil,
  Trash2,
  Save,
  FileUp,
} from "lucide-react";
import { useApplications, useCancelMyApplication, useUpdateMyApplication } from "@/services/application/hooks/useApplications";
import {
  getStatusLabel,
  getFullNameFromFormData,
  hasDocuments,
  getDocumentCount,
  openDocument,
  type Application,
  type Document,
} from "@/services/application/types/application.types";
import type { ApplicationRequest } from "@/services/application/types/application.types";

const COLORS = {
  ink: "#0F172A",
  muted: "#64748B",
  faint: "#94A3B8",
  line: "#E2E8F0",
  emerald: "#10B981",
  emeraldDark: "#059669",
  emeraldLight: "#D1FAE5",
  gold: "#D97706",
  red: "#EF4444",
  redLight: "#FEE2E2",
  blue: "#3B82F6",
  blueLight: "#DBEAFE",
  purple: "#8B5CF6",
  purpleLight: "#EDE9FE",
  bg: "#F1F5F9",
  white: "#FFFFFF",
  orange: "#F59E0B",
  orangeLight: "#FEF3C7",
  slate: "#475569",
};

const statusConfig = {
  PENDING: {
    bg: "#FEF3C7",
    color: "#D97706",
    icon: Clock,
    label: "Pending",
  },
  UNDER_REVIEW: {
    bg: "#DBEAFE",
    color: "#3B82F6",
    icon: AlertCircle,
    label: "Under Review",
  },
  APPROVED: {
    bg: "#D1FAE5",
    color: "#059669",
    icon: CheckCircle2,
    label: "Approved",
  },
  REJECTED: {
    bg: "#FEE2E2",
    color: "#DC2626",
    icon: XCircle,
    label: "Rejected",
  },
  COMPLETED: {
    bg: "#EDE9FE",
    color: "#7C3AED",
    icon: CheckCircle2,
    label: "Completed",
  },
  CANCELLED: {
    bg: "#F1F5F9",
    color: "#64748B",
    icon: XCircle,
    label: "Cancelled",
  },
};

const fieldIcons: Record<string, unknown> = {
  "First Name": User,
  "Middle Name": User,
  "Last Name": User,
  "Father's Full Name": Users,
  "Mother's Full Name": Users,
  "Date of Birth": Calendar,
  "Phone Number": Phone,
  "Email Address": Mail,
  "House Number": Home,
  Kebele: Building2,
  "Sub-City": MapPin,
  City: MapPin,
  Region: MapPin,
  Woreda: MapPin,
  Gender: User,
  Nationality: Award,
  "Marital Status": Heart,
  Occupation: Briefcase,
  "Reason for Application": FileCheck,
  "Previous ID Number": BadgeCheck,
};

type FilterStatus = "ALL" | "PENDING" | "UNDER_REVIEW" | "APPROVED" | "REJECTED" | "COMPLETED" | "CANCELLED";

export default function CitizenApplicationsPage() {
  const router = useRouter();
  const query = useApplications();
  const { mutate: cancelApplication, isPending: isCancelling } = useCancelMyApplication();
  const { mutate: updateApplication, isPending: isUpdating } = useUpdateMyApplication();
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("ALL");
  const [copied, setCopied] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [editForm, setEditForm] = useState<Record<string, string>>({});
  const [editFiles, setEditFiles] = useState<File[]>([]);
  const [editFileNames, setEditFileNames] = useState<string[]>([]);
  const [editMessage, setEditMessage] = useState("");

  const handleViewDetails = (app: Application) => {
    setSelectedApp(app);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedApp(null);
    setShowCancelConfirm(false);
  };

  const copyReference = (ref: string) => {
    navigator.clipboard.writeText(ref);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCancelClick = () => {
    setShowCancelConfirm(true);
  };

  const confirmCancel = () => {
    if (selectedApp) {
      cancelApplication(selectedApp.id, {
        onSuccess: () => {
          setShowCancelConfirm(false);
          setShowModal(false);
          setSelectedApp(null);
        },
      });
    }
  };

  const handleEditClick = () => {
    if (selectedApp) {
      const formData: Record<string, string> = {};
      Object.entries(selectedApp.formData).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData[key] = String(value);
        }
      });
      setEditForm(formData);
      setEditMessage(selectedApp.message || "");
      setEditFiles([]);
      setEditFileNames([]);
      setShowEditModal(true);
      setShowModal(false);
    }
  };

  const handleEditFieldChange = (fieldName: string, value: string) => {
    setEditForm((prev) => ({
      ...prev,
      [fieldName]: value,
    }));
  };

  const handleEditFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length > 0) {
      setEditFiles((prev) => [...prev, ...files]);
      setEditFileNames((prev) => [...prev, ...files.map((f) => f.name)]);
    }
    event.target.value = "";
  };

  const removeEditFile = (index: number) => {
    setEditFiles((prev) => prev.filter((_, i) => i !== index));
    setEditFileNames((prev) => prev.filter((_, i) => i !== index));
  };

  const handleEditSubmit = () => {
    if (!selectedApp) return;

    const formData: Record<string, string> = {};
    Object.entries(editForm).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData[key] = value;
      }
    });

    const payload: ApplicationRequest = {
      serviceId: selectedApp.serviceId,
      formData: formData,
      message: editMessage || undefined,
    };

    updateApplication(
      {
        id: selectedApp.id,
        data: payload,
        documents: editFiles.length > 0 ? editFiles : undefined,
      },
      {
        onSuccess: () => {
          setShowEditModal(false);
          setEditFiles([]);
          setEditFileNames([]);
          setSelectedApp(null);
          setShowModal(false);
        },
      }
    );
  };

  const filteredApps = query.applications.filter((app) => {
    const matchesSearch =
      app.serviceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.referenceNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getAppDisplay = (app: Application) => {
    const fullName = getFullNameFromFormData(app.formData) || app.fullName || "N/A";
    const phone = app.formData["Phone Number"] || "—";
    const email = app.formData["Email Address"] || app.applicantEmail || "—";
    return { fullName, phone, email };
  };

  const getTimeline = (status: string) => {
    const steps = [
      { label: "Submitted", completed: true, icon: FileText },
      { label: "Under Review", completed: status !== "PENDING" && status !== "CANCELLED", icon: AlertCircle },
      {
        label: status === "REJECTED" ? "Rejected" : status === "CANCELLED" ? "Cancelled" : "Approved",
        completed: status === "APPROVED" || status === "COMPLETED" || status === "REJECTED" || status === "CANCELLED",
        icon: status === "REJECTED" ? XCircle : status === "CANCELLED" ? XCircle : CheckCircle2,
        isRejected: status === "REJECTED" || status === "CANCELLED",
      },
      { label: "Completed", completed: status === "COMPLETED", icon: CheckCircle2 },
    ];
    return steps;
  };

  const canCancel = (status: string) => {
    return status === "PENDING";
  };

  const canEdit = (status: string) => {
    return status === "PENDING";
  };

  const getFieldType = (fieldName: string): string => {
    const selectFields = ["Gender", "Marital Status", "Nationality"];
    const dateFields = ["Date of Birth"];
    const textareaFields = ["Reason for Application", "Address", "Additional Document"];

    if (selectFields.includes(fieldName)) return "select";
    if (dateFields.includes(fieldName)) return "date";
    if (textareaFields.includes(fieldName)) return "textarea";
    return "text";
  };

  const getSelectOptions = (fieldName: string): string[] => {
    const options: Record<string, string[]> = {
      Gender: ["Male", "Female", "Other"],
      "Marital Status": ["Single", "Married", "Divorced", "Widowed"],
      Nationality: ["Ethiopian", "Other"],
    };
    return options[fieldName] || [];
  };

  if (query.isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" style={{ color: COLORS.emerald }} />
      </div>
    );
  }

  if (query.error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">
        <p className="font-medium">Failed to load applications</p>
        <p className="mt-1 text-sm text-red-600/80">{query.error.message}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: COLORS.gold }}>
            Citizen Portal
          </p>
          <h1 className="mt-1.5 text-2xl font-bold" style={{ color: COLORS.ink }}>
            My Applications
          </h1>
          <p className="mt-0.5 text-sm" style={{ color: COLORS.muted }}>
            Track and manage your submitted applications
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span
            className="rounded-full px-3 py-1 text-xs font-semibold"
            style={{ backgroundColor: COLORS.emeraldLight, color: COLORS.emeraldDark }}
          >
            {filteredApps.length} of {query.applications.length}
          </span>
          <button
            onClick={() => router.push("/dashboard/citizen/services")}
            className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
            style={{ backgroundColor: COLORS.emerald }}
          >
            New Application
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-xs">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: COLORS.muted }} />
          <input
            type="text"
            placeholder="Search by service or reference..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border px-4 py-2.5 pl-10 text-sm outline-none transition"
            style={{
              borderColor: COLORS.line,
              backgroundColor: COLORS.white,
              color: COLORS.ink,
            }}
            onFocus={(e) => (e.currentTarget.style.borderColor = COLORS.emerald)}
            onBlur={(e) => (e.currentTarget.style.borderColor = COLORS.line)}
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(["ALL", "PENDING", "UNDER_REVIEW", "APPROVED", "REJECTED", "COMPLETED", "CANCELLED"] as FilterStatus[]).map(
            (status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className="rounded-lg px-3.5 py-1.5 text-xs font-medium transition"
                style={{
                  backgroundColor: statusFilter === status ? COLORS.emerald : COLORS.white,
                  color: statusFilter === status ? "white" : COLORS.muted,
                  border: `1px solid ${statusFilter === status ? COLORS.emerald : COLORS.line}`,
                }}
              >
                {status === "ALL" ? "All" : getStatusLabel(status)}
              </button>
            )
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl bg-white shadow-sm" style={{ border: `1px solid ${COLORS.line}` }}>
        {filteredApps.length === 0 ? (
          <div className="flex min-h-[280px] flex-col items-center justify-center px-6 text-center">
            <div
              className="flex h-14 w-14 items-center justify-center rounded-full"
              style={{ backgroundColor: COLORS.emeraldLight, color: COLORS.emerald }}
            >
              <FileText className="h-7 w-7" />
            </div>
            <h3 className="mt-3 text-base font-semibold" style={{ color: COLORS.ink }}>
              {query.applications.length === 0 ? "No applications yet" : "No matches found"}
            </h3>
            <p className="mt-0.5 text-sm" style={{ color: COLORS.muted }}>
              {query.applications.length === 0
                ? "Browse available services to get started"
                : "Try adjusting your filters or search"}
            </p>
            {query.applications.length === 0 && (
              <button
                onClick={() => router.push("/dashboard/citizen/services")}
                className="mt-3 rounded-lg px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
                style={{ backgroundColor: COLORS.emerald }}
              >
                Browse Services
              </button>
            )}
          </div>
        ) : (
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead
              className="border-b text-xs uppercase tracking-wider"
              style={{ borderColor: COLORS.line, backgroundColor: COLORS.bg, color: COLORS.muted }}
            >
              <tr>
                <th className="px-5 py-3.5 font-medium">Service</th>
                <th className="px-5 py-3.5 font-medium">Reference</th>
                <th className="px-5 py-3.5 font-medium">Applicant</th>
                <th className="px-5 py-3.5 font-medium">Submitted</th>
                <th className="px-5 py-3.5 font-medium">Documents</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: COLORS.line }}>
              {filteredApps.map((app) => {
                const StatusIcon = statusConfig[app.status]?.icon || Clock;
                const status = statusConfig[app.status] || statusConfig.PENDING;
                const display = getAppDisplay(app);
                const hasDoc = hasDocuments(app);
                const docCount = getDocumentCount(app);

                return (
                  <tr key={app.id} className="transition hover:bg-gray-50/50">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                          style={{ backgroundColor: COLORS.emeraldLight, color: COLORS.emeraldDark }}
                        >
                          {app.serviceName?.[0]?.toUpperCase() || "S"}
                        </span>
                        <span className="font-medium" style={{ color: COLORS.ink }}>
                          {app.serviceName}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="font-mono text-xs" style={{ color: COLORS.emeraldDark }}>
                        {app.referenceNumber}
                      </span>
                    </td>
                    <td className="px-5 py-3.5" style={{ color: COLORS.ink }}>
                      <div className="truncate max-w-[140px]">{display.fullName}</div>
                    </td>
                    <td className="px-5 py-3.5 text-xs" style={{ color: COLORS.muted }}>
                      {new Date(app.submittedAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5">
                      {hasDoc ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium" style={{ color: COLORS.blue }}>
                          <File size={14} />
                          {docCount} file{docCount > 1 ? "s" : ""}
                        </span>
                      ) : (
                        <span className="text-xs" style={{ color: COLORS.muted }}>
                          —
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
                        style={{ backgroundColor: status.bg, color: status.color }}
                      >
                        <StatusIcon size={12} />
                        {getStatusLabel(app.status)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => handleViewDetails(app)}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition hover:opacity-80"
                        style={{ backgroundColor: COLORS.emeraldLight, color: COLORS.emeraldDark }}
                      >
                        <Eye size={14} />
                        View
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {showModal && selectedApp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(15,23,42,0.6)" }}
          onClick={closeModal}
        >
          <div
            className="w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="px-6 py-5"
              style={{
                background: `linear-gradient(135deg, ${COLORS.emerald}08 0%, ${COLORS.blue}08 100%)`,
                borderBottom: `1px solid ${COLORS.line}`,
              }}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl shadow-sm"
                    style={{ backgroundColor: COLORS.emerald, color: "white" }}
                  >
                    <FileText size={20} />
                  </div>
                  <div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <h2 className="text-xl font-bold" style={{ color: COLORS.ink }}>
                        {selectedApp.serviceName}
                      </h2>
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-semibold"
                        style={{
                          backgroundColor: statusConfig[selectedApp.status]?.bg || statusConfig.PENDING.bg,
                          color: statusConfig[selectedApp.status]?.color || statusConfig.PENDING.color,
                        }}
                      >
                        {getStatusLabel(selectedApp.status)}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-3 text-sm flex-wrap" style={{ color: COLORS.muted }}>
                      <span className="font-mono text-sm font-medium" style={{ color: COLORS.emeraldDark }}>
                        {selectedApp.referenceNumber}
                      </span>
                      <button
                        onClick={() => copyReference(selectedApp.referenceNumber)}
                        className="rounded p-0.5 transition hover:bg-gray-100"
                      >
                        {copied ? (
                          <Check size={14} style={{ color: COLORS.emerald }} />
                        ) : (
                          <Copy size={14} />
                        )}
                      </button>
                      <span>•</span>
                      <span className="text-sm">
                        {new Date(selectedApp.submittedAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={closeModal}
                  className="rounded-lg p-2 transition hover:bg-gray-100"
                  style={{ color: COLORS.muted }}
                >
                  <X size={20} />
                </button>
              </div>

              <div className="mt-4">
                <div className="flex items-center gap-2">
                  {getTimeline(selectedApp.status).map((step, idx, arr) => (
                    <div key={idx} className="flex items-center flex-1">
                      <div className="flex items-center gap-2">
                        <div
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                            step.completed ? "text-white" : "text-gray-400"
                          }`}
                          style={{
                            backgroundColor: step.completed
                              ? step.isRejected
                                ? COLORS.red
                                : COLORS.emerald
                              : COLORS.bg,
                            border: !step.completed ? `2px solid ${COLORS.line}` : "none",
                          }}
                        >
                          {step.completed ? (
                            step.isRejected ? (
                              <XCircle size={14} />
                            ) : (
                              <CheckCircle2 size={14} />
                            )
                          ) : (
                            <Clock size={14} />
                          )}
                        </div>
                        <span
                          className={`text-xs font-medium ${
                            step.completed ? "text-gray-700" : "text-gray-400"
                          }`}
                        >
                          {step.label}
                        </span>
                      </div>
                      {idx < arr.length - 1 && (
                        <div
                          className="h-0.5 flex-1 mx-2"
                          style={{
                            backgroundColor: step.completed ? COLORS.emerald : COLORS.line,
                          }}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="max-h-[55vh] overflow-y-auto px-6 py-5">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 mb-5">
                {[
                  { icon: User, label: "Applicant", value: getAppDisplay(selectedApp).fullName },
                  { icon: Calendar, label: "Submitted", value: new Date(selectedApp.submittedAt).toLocaleDateString() },
                  { icon: BadgeCheck, label: "Status", value: getStatusLabel(selectedApp.status) },
                  { icon: FileCheck, label: "Reason", value: selectedApp.formData["Reason for Application"] || "—" },
                ].map((item, idx) => (
                  <div key={idx} className="rounded-lg px-3 py-2.5" style={{ backgroundColor: COLORS.bg }}>
                    <div className="flex items-center gap-1.5">
                      <item.icon size={13} style={{ color: COLORS.muted }} />
                      <span className="text-[10px] font-medium uppercase tracking-wider" style={{ color: COLORS.muted }}>
                        {item.label}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-sm font-medium" style={{ color: COLORS.ink }}>
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              {hasDocuments(selectedApp) && (
                <div className="mb-5">
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider" style={{ color: COLORS.faint }}>
                    <FileText size={13} className="inline mr-1.5" style={{ color: COLORS.muted }} />
                    Uploaded Documents ({getDocumentCount(selectedApp)})
                  </h3>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {selectedApp.documents.map((doc: Document) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between rounded-lg px-3 py-2.5"
                        style={{ backgroundColor: COLORS.bg }}
                      >
                        <span className="flex items-center gap-2 text-sm truncate max-w-[160px]" style={{ color: COLORS.ink }}>
                          <File size={14} style={{ color: COLORS.muted }} />
                          {doc.fileName}
                        </span>
                        <button
                          onClick={() => openDocument(doc)}
                          className="flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium transition hover:opacity-80"
                          style={{ backgroundColor: COLORS.emeraldLight, color: COLORS.emeraldDark }}
                        >
                          <Download size={13} />
                          View
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid gap-5 lg:grid-cols-2">
                <div>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider" style={{ color: COLORS.faint }}>
                    <User size={13} className="inline mr-1.5" style={{ color: COLORS.muted }} />
                    Personal Information
                  </h3>
                  <div className="space-y-1.5">
                    {["First Name", "Middle Name", "Last Name", "Date of Birth", "Gender", "Nationality", "Marital Status", "Occupation"].map((field) => {
                      const value = selectedApp.formData[field];
                      if (!value) return null;
                      const Icon = fieldIcons[field] || User;
                      return (
                        <div key={field} className="flex items-center justify-between rounded-lg px-3 py-2" style={{ backgroundColor: COLORS.bg }}>
                          <span className="flex items-center gap-2 text-sm" style={{ color: COLORS.muted }}>
                            <Icon size={13} />
                            {field}
                          </span>
                          <span className="text-sm font-medium" style={{ color: COLORS.ink }}>
                            {value}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <h3 className="mb-2 mt-4 text-xs font-semibold uppercase tracking-wider" style={{ color: COLORS.faint }}>
                    <Phone size={13} className="inline mr-1.5" style={{ color: COLORS.muted }} />
                    Contact Details
                  </h3>
                  <div className="space-y-1.5">
                    {["Phone Number", "Email Address"].map((field) => {
                      const value = selectedApp.formData[field];
                      if (!value) return null;
                      const Icon = fieldIcons[field] || Mail;
                      return (
                        <div key={field} className="flex items-center justify-between rounded-lg px-3 py-2" style={{ backgroundColor: COLORS.bg }}>
                          <span className="flex items-center gap-2 text-sm" style={{ color: COLORS.muted }}>
                            <Icon size={13} />
                            {field}
                          </span>
                          <span className="text-sm font-medium" style={{ color: COLORS.ink }}>
                            {value}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider" style={{ color: COLORS.faint }}>
                    <MapPin size={13} className="inline mr-1.5" style={{ color: COLORS.muted }} />
                    Address Details
                  </h3>
                  <div className="space-y-1.5">
                    {["Region", "Sub-City", "Woreda", "Kebele", "House Number", "City"].map((field) => {
                      const value = selectedApp.formData[field];
                      if (!value) return null;
                      const Icon = fieldIcons[field] || MapPin;
                      return (
                        <div key={field} className="flex items-center justify-between rounded-lg px-3 py-2" style={{ backgroundColor: COLORS.bg }}>
                          <span className="flex items-center gap-2 text-sm" style={{ color: COLORS.muted }}>
                            <Icon size={13} />
                            {field}
                          </span>
                          <span className="text-sm font-medium" style={{ color: COLORS.ink }}>
                            {value}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <h3 className="mb-2 mt-4 text-xs font-semibold uppercase tracking-wider" style={{ color: COLORS.faint }}>
                    <Users size={13} className="inline mr-1.5" style={{ color: COLORS.muted }} />
                    Family Information
                  </h3>
                  <div className="space-y-1.5">
                    {["Father's Full Name", "Mother's Full Name"].map((field) => {
                      const value = selectedApp.formData[field];
                      if (!value) return null;
                      const Icon = fieldIcons[field] || Users;
                      return (
                        <div key={field} className="flex items-center justify-between rounded-lg px-3 py-2" style={{ backgroundColor: COLORS.bg }}>
                          <span className="flex items-center gap-2 text-sm" style={{ color: COLORS.muted }}>
                            <Icon size={13} />
                            {field.replace("'s Full Name", "")}
                          </span>
                          <span className="text-sm font-medium" style={{ color: COLORS.ink }}>
                            {value}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {selectedApp.message && (
                <div className="mt-5">
                  <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider" style={{ color: COLORS.faint }}>
                    <MessageSquare size={13} className="inline mr-1.5" style={{ color: COLORS.muted }} />
                    Applicant Message
                  </h3>
                  <div className="rounded-lg px-4 py-3 text-sm leading-relaxed" style={{ backgroundColor: COLORS.bg, borderLeft: `3px solid ${COLORS.gold}` }}>
                    <p style={{ color: COLORS.ink }}>{selectedApp.message}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 px-6 py-4" style={{ borderTop: `1px solid ${COLORS.line}` }}>
              <div className="flex gap-2">
                {canEdit(selectedApp.status) && (
                  <button
                    onClick={handleEditClick}
                    className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-medium transition hover:opacity-80"
                    style={{ backgroundColor: COLORS.blueLight, color: COLORS.blue }}
                  >
                    <Pencil size={15} />
                    Edit
                  </button>
                )}
                {canCancel(selectedApp.status) && (
                  <button
                    onClick={handleCancelClick}
                    disabled={isCancelling}
                    className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-medium transition hover:opacity-80"
                    style={{ backgroundColor: COLORS.redLight, color: COLORS.red }}
                  >
                    {isCancelling ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <Trash2 size={15} />
                    )}
                    Cancel
                  </button>
                )}
              </div>
              <button
                onClick={closeModal}
                className="rounded-lg px-4 py-2.5 text-sm font-medium transition hover:bg-gray-50"
                style={{ border: `1px solid ${COLORS.line}`, color: COLORS.muted }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showEditModal && selectedApp && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(15,23,42,0.6)" }}
          onClick={() => setShowEditModal(false)}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="px-6 py-5"
              style={{
                borderBottom: `1px solid ${COLORS.line}`,
              }}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl shadow-sm"
                    style={{ backgroundColor: COLORS.blue, color: "white" }}
                  >
                    <Pencil size={20} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold" style={{ color: COLORS.ink }}>
                      Edit Application
                    </h2>
                    <p className="mt-0.5 text-sm" style={{ color: COLORS.muted }}>
                      Update your application details
                    </p>
                    <p className="mt-0.5 text-xs" style={{ color: COLORS.emeraldDark }}>
                      Reference: {selectedApp.referenceNumber}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="rounded-lg p-2 transition hover:bg-gray-100"
                  style={{ color: COLORS.muted }}
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="max-h-[55vh] overflow-y-auto px-6 py-5">
              <div className="grid gap-4 sm:grid-cols-2">
                {Object.entries(editForm).map(([fieldName, value]) => {
                  const fieldType = getFieldType(fieldName);
                  const isRequired = !["Occupation", "Previous ID Number", "Additional Document"].includes(fieldName);

                  return (
                    <div
                      key={fieldName}
                      className={fieldType === "textarea" ? "sm:col-span-2" : ""}
                    >
                      <label
                        className="mb-1.5 block text-sm font-medium"
                        style={{ color: COLORS.ink }}
                      >
                        {fieldName}
                        {isRequired && <span style={{ color: COLORS.red }}>*</span>}
                      </label>

                      {fieldType === "select" ? (
                        <select
                          value={value || ""}
                          onChange={(e) => handleEditFieldChange(fieldName, e.target.value)}
                          className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition"
                          style={{
                            borderColor: COLORS.line,
                            backgroundColor: COLORS.white,
                            color: COLORS.ink,
                          }}
                          onFocus={(e) => (e.currentTarget.style.borderColor = COLORS.emerald)}
                          onBlur={(e) => (e.currentTarget.style.borderColor = COLORS.line)}
                        >
                          <option value="">Select {fieldName}</option>
                          {getSelectOptions(fieldName).map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      ) : fieldType === "date" ? (
                        <input
                          type="date"
                          value={value || ""}
                          onChange={(e) => handleEditFieldChange(fieldName, e.target.value)}
                          className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition"
                          style={{
                            borderColor: COLORS.line,
                            backgroundColor: COLORS.white,
                            color: COLORS.ink,
                          }}
                          onFocus={(e) => (e.currentTarget.style.borderColor = COLORS.emerald)}
                          onBlur={(e) => (e.currentTarget.style.borderColor = COLORS.line)}
                        />
                      ) : fieldType === "textarea" ? (
                        <textarea
                          value={value || ""}
                          onChange={(e) => handleEditFieldChange(fieldName, e.target.value)}
                          rows={3}
                          className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition resize-none"
                          style={{
                            borderColor: COLORS.line,
                            backgroundColor: COLORS.white,
                            color: COLORS.ink,
                          }}
                          onFocus={(e) => (e.currentTarget.style.borderColor = COLORS.emerald)}
                          onBlur={(e) => (e.currentTarget.style.borderColor = COLORS.line)}
                        />
                      ) : (
                        <input
                          type="text"
                          value={value || ""}
                          onChange={(e) => handleEditFieldChange(fieldName, e.target.value)}
                          placeholder={`Enter ${fieldName}`}
                          className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition"
                          style={{
                            borderColor: COLORS.line,
                            backgroundColor: COLORS.white,
                            color: COLORS.ink,
                          }}
                          onFocus={(e) => (e.currentTarget.style.borderColor = COLORS.emerald)}
                          onBlur={(e) => (e.currentTarget.style.borderColor = COLORS.line)}
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-5">
                <label className="mb-1.5 block text-sm font-medium" style={{ color: COLORS.ink }}>
                  Message
                </label>
                <textarea
                  value={editMessage}
                  onChange={(e) => setEditMessage(e.target.value)}
                  rows={2}
                  placeholder="Add a message to your application..."
                  className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition resize-none"
                  style={{
                    borderColor: COLORS.line,
                    backgroundColor: COLORS.white,
                    color: COLORS.ink,
                  }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = COLORS.emerald)}
                  onBlur={(e) => (e.currentTarget.style.borderColor = COLORS.line)}
                />
              </div>

              <div className="mt-5">
                <label className="mb-1.5 block text-sm font-medium" style={{ color: COLORS.ink }}>
                  Upload New Documents (Optional)
                </label>
                <label
                  className="flex min-h-24 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-4 text-center transition hover:border-emerald-300"
                  style={{
                    borderColor: COLORS.line,
                    backgroundColor: COLORS.bg,
                  }}
                >
                  <FileUp size={24} style={{ color: COLORS.emerald }} />
                  <span className="mt-1 text-sm" style={{ color: COLORS.muted }}>
                    Click to upload new documents
                  </span>
                  <span className="text-xs" style={{ color: COLORS.faint }}>
                    Replaces existing documents
                  </span>
                  <input
                    type="file"
                    multiple
                    onChange={handleEditFileUpload}
                    className="sr-only"
                  />
                </label>

                {editFileNames.length > 0 && (
                  <ul className="mt-2 space-y-1.5">
                    {editFileNames.map((fileName, index) => (
                      <li
                        key={index}
                        className="flex items-center justify-between rounded-lg px-3 py-2"
                        style={{ backgroundColor: COLORS.bg }}
                      >
                        <span className="flex items-center gap-2 text-sm" style={{ color: COLORS.ink }}>
                          <File size={14} style={{ color: COLORS.muted }} />
                          {fileName}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeEditFile(index)}
                          className="text-xs"
                          style={{ color: COLORS.red }}
                        >
                          <X size={16} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                {selectedApp.documents && selectedApp.documents.length > 0 && editFiles.length === 0 && (
                  <div className="mt-2 rounded-lg px-3 py-2" style={{ backgroundColor: COLORS.bg }}>
                    <p className="text-xs" style={{ color: COLORS.muted }}>
                      Current documents: {selectedApp.documents.length} file(s) attached
                    </p>
                    <p className="text-xs" style={{ color: COLORS.faint }}>
                      Upload new files to replace existing ones
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 px-6 py-4" style={{ borderTop: `1px solid ${COLORS.line}` }}>
              <button
                onClick={() => setShowEditModal(false)}
                className="rounded-lg px-4 py-2.5 text-sm font-medium transition hover:bg-gray-50"
                style={{ border: `1px solid ${COLORS.line}`, color: COLORS.muted }}
              >
                Cancel
              </button>
              <button
                onClick={handleEditSubmit}
                disabled={isUpdating}
                className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-80"
                style={{ backgroundColor: COLORS.emerald }}
              >
                {isUpdating ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {showCancelConfirm && selectedApp && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(15,23,42,0.6)" }}
          onClick={() => setShowCancelConfirm(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center">
              <div
                className="mx-auto flex h-14 w-14 items-center justify-center rounded-full"
                style={{ backgroundColor: COLORS.redLight, color: COLORS.red }}
              >
                <Trash2 size={28} />
              </div>
              <h3 className="mt-4 text-lg font-bold" style={{ color: COLORS.ink }}>
                Cancel Application
              </h3>
              <p className="mt-2 text-sm" style={{ color: COLORS.muted }}>
                Are you sure you want to cancel this application? This action cannot be undone.
              </p>
              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setShowCancelConfirm(false)}
                  className="flex-1 rounded-lg px-4 py-2.5 text-sm font-medium transition hover:bg-gray-50"
                  style={{ border: `1px solid ${COLORS.line}`, color: COLORS.muted }}
                >
                  Keep Application
                </button>
                <button
                  onClick={confirmCancel}
                  disabled={isCancelling}
                  className="flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-80"
                  style={{ backgroundColor: COLORS.red }}
                >
                  {isCancelling ? (
                    <Loader2 size={16} className="animate-spin mx-auto" />
                  ) : (
                    "Yes, Cancel"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}