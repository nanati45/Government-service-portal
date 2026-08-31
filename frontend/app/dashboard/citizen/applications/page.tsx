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
  Copy,
  Check,
  BadgeCheck,
  FileCheck,
  MessageSquare,
  Users,
  Briefcase,
  Heart,
  Download,
  ExternalLink,
} from "lucide-react";
import { useApplications, useCancelMyApplication, useUpdateMyApplication } from "@/services/application/hooks/useApplications";
import ApplicationFormDataView from "@/components/application/ApplicationFormDataView";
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
  PENDING: { bg: "#FEF3C7", color: "#D97706", icon: Clock, label: "Pending", description: "Your application is being reviewed" },
  UNDER_REVIEW: { bg: "#DBEAFE", color: "#3B82F6", icon: AlertCircle, label: "Under Review", description: "Your application is currently being processed" },
  APPROVED: { bg: "#D1FAE5", color: "#059669", icon: CheckCircle2, label: "Approved", description: "Your application has been approved" },
  REJECTED: { bg: "#FEE2E2", color: "#DC2626", icon: XCircle, label: "Rejected", description: "Your application was not approved" },
  COMPLETED: { bg: "#EDE9FE", color: "#7C3AED", icon: CheckCircle2, label: "Completed", description: "Your application has been completed" },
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
      { label: "Submitted", completed: true, icon: FileText, isRejected: false },
      { label: "Under Review", completed: status !== "PENDING", icon: AlertCircle, isRejected: false },
      { 
        label: status === "REJECTED" ? "Rejected" : "Approved", 
        completed: status === "APPROVED" || status === "COMPLETED" || status === "REJECTED", 
        icon: status === "REJECTED" ? XCircle : CheckCircle2, 
        isRejected: status === "REJECTED" 
      },
      { label: "Completed", completed: status === "COMPLETED", icon: CheckCircle2, isRejected: false },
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
    <div className="space-y-5">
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
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: COLORS.muted }} />
          <input
            type="text"
            placeholder="Search by service or reference..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border px-3 py-2 pl-9 text-sm outline-none transition"
            style={{ borderColor: COLORS.line, backgroundColor: COLORS.bg, color: COLORS.ink }}
            onFocus={(e) => (e.currentTarget.style.borderColor = COLORS.emerald)}
            onBlur={(e) => (e.currentTarget.style.borderColor = COLORS.line)}
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(["ALL", "PENDING", "UNDER_REVIEW", "APPROVED", "REJECTED", "COMPLETED"] as FilterStatus[]).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className="rounded-lg px-3 py-1.5 text-xs font-medium transition"
              style={{
                backgroundColor: statusFilter === status ? COLORS.emerald : COLORS.bg,
                color: statusFilter === status ? "white" : COLORS.muted,
                border: `1px solid ${statusFilter === status ? COLORS.emerald : COLORS.line}`,
              }}
            >
              {status === "ALL" ? "All" : getStatusLabel(status)}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl bg-white shadow-sm" style={{ border: `1px solid ${COLORS.line}` }}>
        {filteredApps.length === 0 ? (
          <div className="flex min-h-[280px] flex-col items-center justify-center px-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full" style={{ backgroundColor: COLORS.emeraldLight, color: COLORS.emerald }}>
              <FileText className="h-7 w-7" />
            </div>
            <h3 className="mt-3 text-base font-semibold" style={{ color: COLORS.ink }}>
              {query.applications.length === 0 ? "No applications yet" : "No matches found"}
            </h3>
            <p className="mt-0.5 text-sm" style={{ color: COLORS.muted }}>
              {query.applications.length === 0 ? "Browse available services to get started" : "Try adjusting your filters or search"}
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
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-b text-xs uppercase tracking-wider" style={{ borderColor: COLORS.line, backgroundColor: COLORS.bg, color: COLORS.muted }}>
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
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold" style={{ backgroundColor: COLORS.emeraldLight, color: COLORS.emeraldDark }}>
                          {app.serviceName?.[0]?.toUpperCase() || "S"}
                        </span>
                        <span className="font-medium" style={{ color: COLORS.ink }}>{app.serviceName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs" style={{ color: COLORS.emeraldDark }}>{app.referenceNumber}</span>
                    </td>
                    <td className="px-5 py-3.5" style={{ color: COLORS.ink }}>
                      <div className="truncate max-w-[140px]">{display.fullName}</div>
                    </td>
                    <td className="px-5 py-3.5 text-xs" style={{ color: COLORS.muted }}>
                      {new Date(app.submittedAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold" style={{ backgroundColor: status.bg, color: status.color }}>
                        <StatusIcon size={11} />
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm" style={{ backgroundColor: "rgba(20,35,28,0.5)" }} onClick={closeModal}>
          <div className="w-full max-w-4xl max-h-[92vh] overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in duration-200" onClick={(e) => e.stopPropagation()}>
            <div className="relative overflow-hidden px-6 py-5" style={{ background: `linear-gradient(135deg, ${COLORS.emerald}15 0%, ${COLORS.blue}15 100%)`, borderBottom: `1px solid ${COLORS.line}` }}>
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-sm" style={{ backgroundColor: COLORS.emerald, color: "white" }}>
                    <FileText size={20} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-bold" style={{ color: COLORS.ink }}>{selectedApp.serviceName}</h2>
                      <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold" style={{ backgroundColor: statusConfig[selectedApp.status]?.bg || statusConfig.PENDING.bg, color: statusConfig[selectedApp.status]?.color || statusConfig.PENDING.color }}>
                        {getStatusLabel(selectedApp.status)}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-3 text-sm" style={{ color: COLORS.muted }}>
                      <span className="font-mono text-xs" style={{ color: COLORS.emeraldDark }}>{selectedApp.referenceNumber}</span>
                      <button onClick={() => copyReference(selectedApp.referenceNumber)} className="rounded p-0.5 transition hover:bg-white/50">
                        {copied ? <Check size={12} style={{ color: COLORS.emerald }} /> : <Copy size={12} />}
                      </button>
                      <span>•</span>
                      <span className="text-xs">
                        {new Date(selectedApp.submittedAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                      </span>
                    </div>
                  </div>
                </div>
                <button onClick={closeModal} className="rounded-lg p-1.5 transition hover:bg-white/50" style={{ color: COLORS.muted }}>
                  <X size={20} />
                </button>
              </div>

              <div className="mt-4">
                <div className="flex items-center gap-2">
                  {getTimeline(selectedApp.status).map((step, idx, arr) => (
                    <div key={idx} className="flex items-center flex-1">
                      <div className="flex items-center gap-1.5">
                        <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${step.completed ? "text-white" : "text-gray-400"}`} style={{ backgroundColor: step.completed ? (step.isRejected ? COLORS.red : COLORS.emerald) : COLORS.bg, border: !step.completed ? `2px solid ${COLORS.line}` : "none" }}>
                          {step.completed ? (step.isRejected ? <XCircle size={12} /> : <CheckCircle2 size={12} />) : <Clock size={12} />}
                        </div>
                        <span className={`text-[10px] font-medium ${step.completed ? "text-gray-700" : "text-gray-400"}`}>{step.label}</span>
                      </div>
                      {idx < arr.length - 1 && (
                        <div className="h-0.5 flex-1 mx-1" style={{ backgroundColor: step.completed ? COLORS.emerald : COLORS.line }} />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="max-h-[60vh] overflow-y-auto px-6 py-5">
              <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { icon: User, label: "Applicant", value: getAppDisplay(selectedApp).fullName },
                  { icon: Calendar, label: "Submitted", value: new Date(selectedApp.submittedAt).toLocaleDateString() },
                  { icon: BadgeCheck, label: "Status", value: getStatusLabel(selectedApp.status) },
                  { icon: FileCheck, label: "Reason", value: selectedApp.formData["Reason for Application"] || "—" },
                ].map((item, idx) => (
                  <div key={idx} className="rounded-lg px-3 py-2.5" style={{ backgroundColor: COLORS.bg }}>
                    <div className="flex items-center gap-1.5">
                      <item.icon size={12} style={{ color: COLORS.muted }} />
                      <span className="text-[10px] font-medium uppercase tracking-wider" style={{ color: COLORS.muted }}>{item.label}</span>
                    </div>
                    <p className="mt-0.5 truncate text-sm font-medium" style={{ color: COLORS.ink }}>{item.value}</p>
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

              <div className="mb-5">
                <ApplicationFormDataView formData={selectedApp.formData || {}} />
              </div>

              {selectedApp.message && (
                <div className="mt-5">
                  <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider" style={{ color: COLORS.faint }}>
                    <MessageSquare size={13} className="inline mr-1.5" style={{ color: COLORS.muted }} />
                    Applicant Message
                  </h3>
                  <div className="rounded-lg px-4 py-3 text-sm leading-relaxed" style={{ backgroundColor: COLORS.bg, borderLeft: `3px solid ${COLORS.gold}` }}>
                    {selectedApp.message}
                  </div>
                </div>
              )}

              {selectedApp.documents && selectedApp.documents.length > 0 && (
                <div className="mt-4">
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider" style={{ color: COLORS.faint }}>
                    <FileText size={12} className="inline mr-1.5" />
                    Attached Documents
                  </h3>
                  <div className="space-y-2">
                    {selectedApp.documents.map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between rounded-lg px-4 py-3" style={{ backgroundColor: COLORS.bg, border: `1px solid ${COLORS.line}` }}>
                        <div className="flex items-center gap-3">
                          <span className="flex h-8 w-8 items-center justify-center rounded-full" style={{ backgroundColor: COLORS.emeraldLight, color: COLORS.emerald }}>
                            <FileText size={14} />
                          </span>
                          <div>
                            <p className="text-sm font-medium" style={{ color: COLORS.ink }}>{doc.fileName}</p>
                            <p className="text-xs" style={{ color: COLORS.muted }}>{doc.contentType}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <a
                            href={doc.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition hover:opacity-80"
                            style={{ backgroundColor: COLORS.blueLight, color: COLORS.blue }}
                          >
                            <ExternalLink size={13} />
                            Preview
                          </a>
                          <a
                            href={doc.fileUrl}
                            download
                            className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition hover:opacity-80"
                            style={{ backgroundColor: COLORS.emeraldLight, color: COLORS.emeraldDark }}
                          >
                            <Download size={13} />
                            Download
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 px-6 py-4" style={{ borderTop: `1px solid ${COLORS.line}` }}>
              <button onClick={closeModal} className="rounded-lg px-4 py-2 text-xs font-medium transition hover:bg-gray-50" style={{ border: `1px solid ${COLORS.line}`, color: COLORS.muted }}>
                Close
              </button>
              <button onClick={() => router.push("/dashboard/citizen/services")} className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90" style={{ backgroundColor: COLORS.emerald }}>
                New Application
                <ChevronRight size={14} />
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