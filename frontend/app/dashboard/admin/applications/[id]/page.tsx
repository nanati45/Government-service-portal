"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Loader2,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  CreditCard,
  MessageSquare,
  Download,
  Printer,
  ChevronLeft,
  Home,
  Users,
  Briefcase,
  Heart,
} from "lucide-react";
import { useUserStore } from "@/services/user/store/user.store";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getApplicationById,
  updateApplicationStatus,
} from "@/services/application/api/admin-application.apis";
import {
  Application,
  ApplicationStatus,
  getDisplayFields,
  getStatusColor,
  getStatusLabel,
} from "@/services/application/types/application.types";

const COLORS = {
  ink: "#111827",
  muted: "#6B7280",
  line: "#E5E7EB",
  emerald: "#10B981",
  gold: "#D97706",
  bg: "#F8FAFC",
  white: "#FFFFFF",
  red: "#EF4444",
  blue: "#3B82F6",
  purple: "#8B5CF6",
};

const statusConfig = {
  PENDING: { color: "#D97706", bg: "#FEF3C7", icon: Clock },
  UNDER_REVIEW: { color: "#3B82F6", bg: "#DBEAFE", icon: Clock },
  APPROVED: { color: "#10B981", bg: "#D1FAE5", icon: CheckCircle },
  REJECTED: { color: "#EF4444", bg: "#FEE2E2", icon: XCircle },
  COMPLETED: { color: "#8B5CF6", bg: "#EDE9FE", icon: CheckCircle },
};

export default function AdminApplicationDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const user = useUserStore((state) => state.user);
  const [isUpdating, setIsUpdating] = useState(false);

  const query = useQuery({
    queryKey: ["admin-application", params.id],
    queryFn: () => getApplicationById(Number(params.id)),
    enabled: user?.role === "ADMIN",
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: ApplicationStatus }) =>
      updateApplicationStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-application", params.id] });
      queryClient.invalidateQueries({ queryKey: ["admin-applications"] });
    },
  });

  useEffect(() => {
    if (user && user.role !== "ADMIN") {
      router.replace("/login");
    }
  }, [router, user]);

  const handleStatusChange = async (newStatus: ApplicationStatus) => {
    if (!application) return;
    setIsUpdating(true);
    try {
      await updateStatusMutation.mutateAsync({
        id: application.id,
        status: newStatus,
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handlePrint = () => window.print();

  if (!user || user.role !== "ADMIN") return null;

  const application = query.data as Application | undefined;
  const displayData = application ? getDisplayFields(application.formData) : null;

  const documents = application
    ? [
        { name: "Passport Photo", file: application.formData["Passport Photo"] },
        { name: "Birth Certificate", file: application.formData["Birth Certificate"] },
        { name: "Additional Document", file: application.formData["Additional Document"] },
      ].filter((doc) => doc.file && doc.file !== "")
    : [];

  const StatusIcon = application ? statusConfig[application.status].icon : Clock;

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
        <p className="font-medium">Failed to load application</p>
        <p className="mt-1 text-sm text-red-600/80">{query.error.message}</p>
      </div>
    );
  }

  if (!application || !displayData) {
    return (
      <div className="mt-12 text-center" style={{ color: COLORS.muted }}>
        <p>Application not found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: COLORS.gold }}>
            Application Review
          </p>
          <div className="mt-1.5 flex items-center gap-3">
            <h1 className="text-2xl font-bold" style={{ color: COLORS.ink }}>
              {application.referenceNumber}
            </h1>
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold"
              style={{
                backgroundColor: statusConfig[application.status].bg,
                color: statusConfig[application.status].color,
              }}
            >
              <StatusIcon size={12} />
              {getStatusLabel(application.status)}
            </span>
          </div>
          <p className="mt-0.5 text-xs" style={{ color: COLORS.muted }}>
            {application.serviceName} • Submitted {new Date(application.submittedAt).toLocaleDateString()}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition hover:bg-gray-50"
            style={{ border: `1px solid ${COLORS.line}`, color: COLORS.muted }}
          >
            <Printer size={14} />
            Print
          </button>
          <Link
            href="/dashboard/admin/applications"
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition hover:bg-gray-50"
            style={{ border: `1px solid ${COLORS.line}`, color: COLORS.muted }}
          >
            <ChevronLeft size={14} />
            Back
          </Link>
        </div>
      </div>

      {/* Status Actions */}
      <div
        className="rounded-xl bg-white p-4 shadow-sm"
        style={{ border: `1px solid ${COLORS.line}` }}
      >
        <p className="mb-3 text-xs font-medium uppercase tracking-wider" style={{ color: COLORS.muted }}>
          Update Status
        </p>
        <div className="flex flex-wrap gap-2">
          {(["PENDING", "UNDER_REVIEW", "APPROVED", "REJECTED", "COMPLETED"] as ApplicationStatus[]).map(
            (status) => (
              <button
                key={status}
                onClick={() => handleStatusChange(status)}
                disabled={isUpdating || application.status === status}
                className="rounded-lg px-3 py-1.5 text-xs font-medium transition-all disabled:opacity-40"
                style={{
                  backgroundColor:
                    application.status === status ? statusConfig[status].bg : COLORS.bg,
                  color: statusConfig[status].color,
                  border: `1px solid ${
                    application.status === status ? statusConfig[status].color : COLORS.line
                  }`,
                }}
              >
                {isUpdating && application.status === status && (
                  <Loader2 className="mr-1 inline h-3 w-3 animate-spin" />
                )}
                {getStatusLabel(status)}
              </button>
            )
          )}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Left Column - Personal Info */}
        <div className="lg:col-span-2">
          <Section title="Personal Information" icon={User}>
            <InfoGrid cols={2}>
              <InfoItem label="Full Name" value={displayData.fullName} icon={User} />
              <InfoItem label="Email" value={application.applicantEmail || "—"} icon={Mail} />
              <InfoItem label="Phone" value={displayData.phone || "—"} icon={Phone} />
              <InfoItem label="Date of Birth" value={displayData.dateOfBirth || "—"} icon={Calendar} />
              <InfoItem label="Gender" value={displayData.gender || "—"} icon={User} />
              <InfoItem label="Nationality" value={displayData.nationality || "—"} icon={CreditCard} />
              <InfoItem label="Marital Status" value={displayData.maritalStatus || "—"} icon={Heart} />
              <InfoItem label="Occupation" value={displayData.occupation || "—"} icon={Briefcase} />
              <InfoItem label="Previous ID" value={displayData.previousId || "—"} icon={CreditCard} />
            </InfoGrid>
          </Section>

          <Section title="Address Details" icon={MapPin}>
            <InfoGrid cols={2}>
              <InfoItem label="Region" value={application.formData.Region || "—"} />
              <InfoItem label="Sub-City" value={application.formData["Sub-City"] || "—"} />
              <InfoItem label="Woreda" value={application.formData.Woreda || "—"} />
              <InfoItem label="Kebele" value={application.formData.Kebele || "—"} />
              <InfoItem label="House" value={application.formData["House Number"] || "—"} />
              <InfoItem label="City" value={application.formData.City || "—"} />
            </InfoGrid>
          </Section>

          <Section title="Family Information" icon={Users}>
            <InfoGrid cols={2}>
              <InfoItem label="Father" value={application.formData["Father's Full Name"] || "—"} />
              <InfoItem label="Mother" value={application.formData["Mother's Full Name"] || "—"} />
            </InfoGrid>
          </Section>
        </div>

        {/* Right Column - Documents & Meta */}
        <div className="space-y-5">
          {documents.length > 0 && (
            <Section title="Documents" icon={FileText}>
              <div className="space-y-2">
                {documents.map((doc, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-lg px-3 py-2"
                    style={{ backgroundColor: COLORS.bg }}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText size={14} style={{ color: COLORS.muted }} />
                      <span className="truncate text-sm font-medium" style={{ color: COLORS.ink }}>
                        {doc.name}
                      </span>
                    </div>
                    <a
                      href={doc.file}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded p-1 transition hover:bg-white"
                      style={{ color: COLORS.emerald }}
                    >
                      <Download size={14} />
                    </a>
                  </div>
                ))}
              </div>
            </Section>
          )}

          <Section title="Message" icon={MessageSquare}>
            <div className="text-sm leading-relaxed" style={{ color: COLORS.ink }}>
              {application.message || "No message provided."}
            </div>
          </Section>

          <Section title="Submission Info" icon={Clock}>
            <div className="space-y-1.5 text-sm">
              <DetailRow label="Reason" value={application.formData["Reason for Application"] || "—"} />
              <DetailRow label="Submitted" value={new Date(application.submittedAt).toLocaleString()} />
              <DetailRow label="Updated" value={new Date(application.updatedAt).toLocaleString()} />
              <DetailRow label="ID" value={`#${application.id}`} />
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
}

// ===== Reusable Components =====

function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon?: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <div
      className="rounded-xl bg-white p-4 shadow-sm"
      style={{ border: `1px solid ${COLORS.line}` }}
    >
      <div className="mb-3 flex items-center gap-2">
        {Icon && <Icon size={15} style={{ color: COLORS.gold }} />}
        <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: COLORS.muted }}>
          {title}
        </h3>
      </div>
      {children}
    </div>
  );
}

function InfoGrid({
  cols = 2,
  children,
}: {
  cols?: 2 | 3;
  children: React.ReactNode;
}) {
  return (
    <div className={`grid gap-2 sm:grid-cols-${cols}`}>
      {children}
    </div>
  );
}

function InfoItem({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon?: React.ElementType;
}) {
  return (
    <div className="rounded-lg px-3 py-2" style={{ backgroundColor: COLORS.bg }}>
      <div className="flex items-center gap-1.5">
        {Icon && <Icon size={12} style={{ color: COLORS.muted }} />}
        <p className="text-[10px] font-medium uppercase tracking-wider" style={{ color: COLORS.muted }}>
          {label}
        </p>
      </div>
      <p className="mt-0.5 truncate text-sm font-medium" style={{ color: COLORS.ink }}>
        {value}
      </p>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-xs font-medium uppercase tracking-wider" style={{ color: COLORS.muted }}>
        {label}
      </span>
      <span className="font-medium" style={{ color: COLORS.ink }}>
        {value}
      </span>
    </div>
  );
}