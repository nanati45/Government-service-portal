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
  Filter,
  X,
  Download,
  ExternalLink,
  Copy,
  Check,
  Building2,
  Home,
  CalendarDays,
  BadgeCheck,
  FileCheck,
  MessageSquare,
  Users,
  Briefcase,
  Heart,
  Award,
} from "lucide-react";
import { useApplications } from "@/services/application/hooks/useApplications";
import {
  getStatusLabel,
  getFullNameFromFormData,
  type Application,
} from "@/services/application/types/application.types";

const COLORS = {
  ink: "#111827",
  muted: "#6B7280",
  faint: "#9CA3AF",
  line: "#E5E7EB",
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
  bg: "#F8FAFC",
  white: "#FFFFFF",
  orange: "#F59E0B",
  orangeLight: "#FEF3C7",
  rose: "#F43F5E",
  roseLight: "#FFE4E6",
  teal: "#14B8A6",
  tealLight: "#CCFBF1",
};

const statusConfig = {
  PENDING: { 
    bg: "#FEF3C7", 
    color: "#D97706", 
    icon: Clock, 
    label: "Pending",
    description: "Your application is being reviewed"
  },
  UNDER_REVIEW: { 
    bg: "#DBEAFE", 
    color: "#3B82F6", 
    icon: AlertCircle, 
    label: "Under Review",
    description: "Your application is currently being processed"
  },
  APPROVED: { 
    bg: "#D1FAE5", 
    color: "#059669", 
    icon: CheckCircle2, 
    label: "Approved",
    description: "Your application has been approved"
  },
  REJECTED: { 
    bg: "#FEE2E2", 
    color: "#DC2626", 
    icon: XCircle, 
    label: "Rejected",
    description: "Your application was not approved"
  },
  COMPLETED: { 
    bg: "#EDE9FE", 
    color: "#7C3AED", 
    icon: CheckCircle2, 
    label: "Completed",
    description: "Your application has been completed"
  },
};

const fieldIcons: Record<string, any> = {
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

type FilterStatus = "ALL" | "PENDING" | "UNDER_REVIEW" | "APPROVED" | "REJECTED" | "COMPLETED";

export default function CitizenApplicationsPage() {
  const router = useRouter();
  const query = useApplications();
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("ALL");
  const [copied, setCopied] = useState(false);

  const handleViewDetails = (app: Application) => {
    setSelectedApp(app);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedApp(null);
  };

  const copyReference = (ref: string) => {
    navigator.clipboard.writeText(ref);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const filteredApps = query.applications.filter((app) => {
    const matchesSearch =
      app.serviceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.referenceNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getAppDisplay = (app: Application) => {
    const fullName = getFullNameFromFormData(app.formData);
    const phone = app.formData["Phone Number"] || "—";
    const email = app.formData["Email Address"] || app.applicantEmail || "—";
    const dob = app.formData["Date of Birth"] || "—";
    const address = app.formData["Sub-City"] || "—";
    return { fullName, phone, email, dob, address };
  };

  // Get timeline steps based on status
  const getTimeline = (status: string) => {
    const steps = [
      { label: "Submitted", completed: true, icon: FileText },
      { label: "Under Review", completed: status !== "PENDING", icon: AlertCircle },
      { label: status === "REJECTED" ? "Rejected" : "Approved", 
        completed: status === "APPROVED" || status === "COMPLETED" || status === "REJECTED", 
        icon: status === "REJECTED" ? XCircle : CheckCircle2,
        isRejected: status === "REJECTED" },
      { label: "Completed", completed: status === "COMPLETED", icon: CheckCircle2 },
    ];
    return steps;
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
      {/* Header */}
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
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-white transition hover:opacity-90"
            style={{ backgroundColor: COLORS.emerald }}
          >
            New Application
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-xs">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: COLORS.muted }}
          />
          <input
            type="text"
            placeholder="Search by service or reference..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border px-3 py-2 pl-9 text-sm outline-none transition"
            style={{
              borderColor: COLORS.line,
              backgroundColor: COLORS.bg,
              color: COLORS.ink,
            }}
            onFocus={(e) => (e.currentTarget.style.borderColor = COLORS.emerald)}
            onBlur={(e) => (e.currentTarget.style.borderColor = COLORS.line)}
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(["ALL", "PENDING", "UNDER_REVIEW", "APPROVED", "REJECTED", "COMPLETED"] as FilterStatus[]).map(
            (status) => (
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
            )
          )}
        </div>
      </div>

      {/* Table */}
      <div
        className="overflow-x-auto rounded-xl bg-white shadow-sm"
        style={{ border: `1px solid ${COLORS.line}` }}
      >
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
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead
              className="border-b text-xs uppercase tracking-wider"
              style={{ borderColor: COLORS.line, backgroundColor: COLORS.bg, color: COLORS.muted }}
            >
              <tr>
                <th className="px-4 py-3 font-medium">Service</th>
                <th className="px-4 py-3 font-medium">Reference</th>
                <th className="px-4 py-3 font-medium">Applicant</th>
                <th className="px-4 py-3 font-medium">Submitted</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: COLORS.line }}>
              {filteredApps.map((app) => {
                const StatusIcon = statusConfig[app.status]?.icon || Clock;
                const status = statusConfig[app.status] || statusConfig.PENDING;
                const display = getAppDisplay(app);

                return (
                  <tr key={app.id} className="transition hover:bg-gray-50/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                          style={{ backgroundColor: COLORS.emeraldLight, color: COLORS.emeraldDark }}
                        >
                          {app.serviceName?.[0]?.toUpperCase() || "S"}
                        </span>
                        <span className="font-medium" style={{ color: COLORS.ink }}>
                          {app.serviceName}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs" style={{ color: COLORS.emeraldDark }}>
                        {app.referenceNumber}
                      </span>
                    </td>
                    <td className="px-4 py-3" style={{ color: COLORS.ink }}>
                      <div className="truncate max-w-[140px]">{display.fullName}</div>
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: COLORS.muted }}>
                      {new Date(app.submittedAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold"
                        style={{ backgroundColor: status.bg, color: status.color }}
                      >
                        <StatusIcon size={11} />
                        {getStatusLabel(app.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleViewDetails(app)}
                        className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition hover:opacity-80"
                        style={{ backgroundColor: COLORS.emeraldLight, color: COLORS.emeraldDark }}
                      >
                        <Eye size={13} />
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

      {/* Enhanced Details Modal */}
      {showModal && selectedApp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
          style={{ backgroundColor: "rgba(20,35,28,0.5)" }}
          onClick={closeModal}
        >
          <div
            className="w-full max-w-4xl max-h-[92vh] overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header with Gradient */}
            <div
              className="relative overflow-hidden px-6 py-5"
              style={{
                background: `linear-gradient(135deg, ${COLORS.emerald}15 0%, ${COLORS.blue}15 100%)`,
                borderBottom: `1px solid ${COLORS.line}`,
              }}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-sm"
                    style={{ backgroundColor: COLORS.emerald, color: "white" }}
                  >
                    <FileText size={20} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-bold" style={{ color: COLORS.ink }}>
                        {selectedApp.serviceName}
                      </h2>
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold"
                        style={{
                          backgroundColor: statusConfig[selectedApp.status]?.bg || statusConfig.PENDING.bg,
                          color: statusConfig[selectedApp.status]?.color || statusConfig.PENDING.color,
                        }}
                      >
                        {getStatusLabel(selectedApp.status)}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-3 text-sm" style={{ color: COLORS.muted }}>
                      <span className="font-mono text-xs" style={{ color: COLORS.emeraldDark }}>
                        {selectedApp.referenceNumber}
                      </span>
                      <button
                        onClick={() => copyReference(selectedApp.referenceNumber)}
                        className="rounded p-0.5 transition hover:bg-white/50"
                      >
                        {copied ? (
                          <Check size={12} style={{ color: COLORS.emerald }} />
                        ) : (
                          <Copy size={12} />
                        )}
                      </button>
                      <span>•</span>
                      <span className="text-xs">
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
                  className="rounded-lg p-1.5 transition hover:bg-white/50"
                  style={{ color: COLORS.muted }}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Status Progress Bar */}
              <div className="mt-4">
                <div className="flex items-center gap-2">
                  {getTimeline(selectedApp.status).map((step, idx, arr) => (
                    <div key={idx} className="flex items-center flex-1">
                      <div className="flex items-center gap-1.5">
                        <div
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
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
                              <XCircle size={12} />
                            ) : (
                              <CheckCircle2 size={12} />
                            )
                          ) : (
                            <Clock size={12} />
                          )}
                        </div>
                        <span
                          className={`text-[10px] font-medium ${
                            step.completed ? "text-gray-700" : "text-gray-400"
                          }`}
                        >
                          {step.label}
                        </span>
                      </div>
                      {idx < arr.length - 1 && (
                        <div
                          className="h-0.5 flex-1 mx-1"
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

            {/* Modal Body */}
            <div className="max-h-[60vh] overflow-y-auto px-6 py-5">
              {/* Quick Stats */}
              <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { icon: User, label: "Applicant", value: getAppDisplay(selectedApp).fullName },
                  { icon: Calendar, label: "Submitted", value: new Date(selectedApp.submittedAt).toLocaleDateString() },
                  { icon: BadgeCheck, label: "Status", value: getStatusLabel(selectedApp.status) },
                  { icon: FileCheck, label: "Reason", value: selectedApp.formData["Reason for Application"] || "—" },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg px-3 py-2.5"
                    style={{ backgroundColor: COLORS.bg }}
                  >
                    <div className="flex items-center gap-1.5">
                      <item.icon size={12} style={{ color: COLORS.muted }} />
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

              {/* Two Column Layout */}
              <div className="grid gap-5 lg:grid-cols-2">
                {/* Left Column - Personal Info */}
                <div>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider" style={{ color: COLORS.faint }}>
                    <User size={12} className="inline mr-1.5" />
                    Personal Information
                  </h3>
                  <div className="space-y-1.5">
                    {["First Name", "Middle Name", "Last Name", "Date of Birth", "Gender", "Nationality", "Marital Status", "Occupation"].map((field) => {
                      const value = selectedApp.formData[field];
                      if (!value) return null;
                      const Icon = fieldIcons[field] || User;
                      return (
                        <div
                          key={field}
                          className="flex items-center justify-between rounded-lg px-3 py-2"
                          style={{ backgroundColor: COLORS.bg }}
                        >
                          <span className="flex items-center gap-2 text-xs" style={{ color: COLORS.muted }}>
                            <Icon size={12} />
                            {field}
                          </span>
                          <span className="text-xs font-medium" style={{ color: COLORS.ink }}>
                            {value}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Contact */}
                  <h3 className="mb-2 mt-4 text-xs font-semibold uppercase tracking-wider" style={{ color: COLORS.faint }}>
                    <Phone size={12} className="inline mr-1.5" />
                    Contact Details
                  </h3>
                  <div className="space-y-1.5">
                    {["Phone Number", "Email Address"].map((field) => {
                      const value = selectedApp.formData[field];
                      if (!value) return null;
                      const Icon = fieldIcons[field] || Mail;
                      return (
                        <div
                          key={field}
                          className="flex items-center justify-between rounded-lg px-3 py-2"
                          style={{ backgroundColor: COLORS.bg }}
                        >
                          <span className="flex items-center gap-2 text-xs" style={{ color: COLORS.muted }}>
                            <Icon size={12} />
                            {field}
                          </span>
                          <span className="text-xs font-medium" style={{ color: COLORS.ink }}>
                            {value}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right Column - Address & Family */}
                <div>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider" style={{ color: COLORS.faint }}>
                    <MapPin size={12} className="inline mr-1.5" />
                    Address Details
                  </h3>
                  <div className="space-y-1.5">
                    {["Region", "Sub-City", "Woreda", "Kebele", "House Number", "City"].map((field) => {
                      const value = selectedApp.formData[field];
                      if (!value) return null;
                      const Icon = fieldIcons[field] || MapPin;
                      return (
                        <div
                          key={field}
                          className="flex items-center justify-between rounded-lg px-3 py-2"
                          style={{ backgroundColor: COLORS.bg }}
                        >
                          <span className="flex items-center gap-2 text-xs" style={{ color: COLORS.muted }}>
                            <Icon size={12} />
                            {field}
                          </span>
                          <span className="text-xs font-medium" style={{ color: COLORS.ink }}>
                            {value}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Family */}
                  <h3 className="mb-2 mt-4 text-xs font-semibold uppercase tracking-wider" style={{ color: COLORS.faint }}>
                    <Users size={12} className="inline mr-1.5" />
                    Family Information
                  </h3>
                  <div className="space-y-1.5">
                    {["Father's Full Name", "Mother's Full Name"].map((field) => {
                      const value = selectedApp.formData[field];
                      if (!value) return null;
                      const Icon = fieldIcons[field] || Users;
                      return (
                        <div
                          key={field}
                          className="flex items-center justify-between rounded-lg px-3 py-2"
                          style={{ backgroundColor: COLORS.bg }}
                        >
                          <span className="flex items-center gap-2 text-xs" style={{ color: COLORS.muted }}>
                            <Icon size={12} />
                            {field.replace("'s Full Name", "")}
                          </span>
                          <span className="text-xs font-medium" style={{ color: COLORS.ink }}>
                            {value}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Documents Section */}
              <div className="mt-5">
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider" style={{ color: COLORS.faint }}>
                  <FileText size={12} className="inline mr-1.5" />
                  Uploaded Documents
                </h3>
                <div className="grid gap-1.5 sm:grid-cols-3">
                  {["Passport Photo", "Birth Certificate", "Additional Document"].map((field) => {
                    const value = selectedApp.formData[field];
                    if (!value || value === "") return null;
                    const isFile = value.startsWith("http") || value.includes(".");
                    return (
                      <div
                        key={field}
                        className="flex items-center justify-between rounded-lg px-3 py-2"
                        style={{ backgroundColor: COLORS.bg }}
                      >
                        <span className="text-xs" style={{ color: COLORS.muted }}>
                          {field}
                        </span>
                        {isFile ? (
                          <a
                            href={value}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium transition hover:opacity-80"
                            style={{ backgroundColor: COLORS.emeraldLight, color: COLORS.emeraldDark }}
                          >
                            <Download size={11} />
                            View
                          </a>
                        ) : (
                          <span className="text-xs" style={{ color: COLORS.muted }}>
                            {value}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Message */}
              {selectedApp.message && (
                <div className="mt-4">
                  <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider" style={{ color: COLORS.faint }}>
                    <MessageSquare size={12} className="inline mr-1.5" />
                    Applicant Message
                  </h3>
                  <div
                    className="rounded-lg px-4 py-3 text-sm leading-relaxed"
                    style={{ backgroundColor: COLORS.bg, borderLeft: `3px solid ${COLORS.gold}` }}
                  >
                    {selectedApp.message}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div
              className="flex items-center justify-end gap-2 px-6 py-4"
              style={{ borderTop: `1px solid ${COLORS.line}` }}
            >
              <button
                onClick={closeModal}
                className="rounded-lg px-4 py-2 text-xs font-medium transition hover:bg-gray-50"
                style={{ border: `1px solid ${COLORS.line}`, color: COLORS.muted }}
              >
                Close
              </button>
              <button
                onClick={() => router.push("/dashboard/citizen/services")}
                className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
                style={{ backgroundColor: COLORS.emerald }}
              >
                New Application
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}