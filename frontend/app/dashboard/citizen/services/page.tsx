"use client";

import Link from "next/link";
import { 
  ArrowRight, 
  CloudOff, 
  Loader2, 
  RefreshCw, 
  WifiOff,
  FileText,
  CheckCircle2,
  Clock,
  MapPin,
  User,
  Calendar,
  Phone,
  Mail,
  Building,
  Briefcase,
  FileCheck,
  Eye
} from "lucide-react";
import { useEffect, useState } from "react";
import { useGetActiveGovernmentServices, useGovernmentServiceSync } from "@/services/government-service/hooks/useGovernmentServices";
import type { OfflineAwareService } from "@/services/government-service/api/government-service.api";
import type { ServiceFieldResponse } from "@/services/government-service/types/government-service.types";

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

const getFieldIcon = (fieldType: string) => {
  switch (fieldType) {
    case "TEXT":
      return <FileText size={12} />;
    case "TEXTAREA":
      return <FileText size={12} />;
    case "NUMBER":
      return <FileText size={12} />;
    case "DATE":
      return <Calendar size={12} />;
    case "PHONE":
      return <Phone size={12} />;
    case "EMAIL":
      return <Mail size={12} />;
    case "SELECT":
      return <CheckCircle2 size={12} />;
    case "RADIO":
      return <CheckCircle2 size={12} />;
    case "CHECKBOX":
      return <CheckCircle2 size={12} />;
    case "FILE":
      return <FileCheck size={12} />;
    default:
      return <FileText size={12} />;
  }
};

const getFieldColor = (fieldType: string) => {
  switch (fieldType) {
    case "TEXT":
    case "TEXTAREA":
      return { bg: "#EEF2FF", color: "#4F46E5" };
    case "NUMBER":
      return { bg: "#F0FDF4", color: "#16A34A" };
    case "DATE":
      return { bg: "#FEF3C7", color: "#D97706" };
    case "PHONE":
      return { bg: "#FCE7F3", color: "#DB2777" };
    case "EMAIL":
      return { bg: "#E0F2FE", color: "#0284C7" };
    case "SELECT":
    case "RADIO":
    case "CHECKBOX":
      return { bg: "#F3E8FF", color: "#9333EA" };
    case "FILE":
      return { bg: "#FEF2F2", color: "#DC2626" };
    default:
      return { bg: "#F3F4F6", color: "#6B7280" };
  }
};

export default function CitizenServicesPage() {
  const [isOffline, setIsOffline] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(null);
  const [showFieldsModal, setShowFieldsModal] = useState(false);
  
  const { data: services = [], isLoading, isError, dataUpdatedAt } = useGetActiveGovernmentServices();
  const { isSyncing, pendingCount, syncNow } = useGovernmentServiceSync();

  useEffect(() => {
    const updateConnectionStatus = () => setIsOffline(!navigator.onLine);
    updateConnectionStatus();
    window.addEventListener("online", updateConnectionStatus);
    window.addEventListener("offline", updateConnectionStatus);
    return () => {
      window.removeEventListener("online", updateConnectionStatus);
      window.removeEventListener("offline", updateConnectionStatus);
    };
  }, []);

  const lastUpdatedLabel = dataUpdatedAt
    ? new Date(dataUpdatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : null;

  const selectedService = services.find(s => s.id === selectedServiceId);

  const handleViewFields = (serviceId: number) => {
    setSelectedServiceId(serviceId);
    setShowFieldsModal(true);
  };

  const closeFieldsModal = () => {
    setShowFieldsModal(false);
    setSelectedServiceId(null);
  };

  return (
    <>
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p
            className="text-[11px] font-semibold uppercase tracking-widest"
            style={{ color: C.gold }}
          >
            Government services
          </p>
          <h1 className="mt-1.5 text-2xl font-bold" style={{ color: C.ink }}>
            Choose a service
          </h1>
          <p className="mt-0.5 text-[13px]" style={{ color: C.muted }}>
            Browse available government services and start your application.
          </p>
        </div>

        <div className="flex flex-col items-start gap-2 sm:items-end">
          <div className="flex items-center gap-3">
            <span
              title={isOffline ? "Offline" : "Connected"}
              aria-label={isOffline ? "Offline" : "Connected"}
              className={`h-3 w-3 rounded-full ${
                isOffline
                  ? "bg-red-500 shadow-[0_0_0_4px_rgba(239,68,68,0.12)]"
                  : "bg-[#16A34A] shadow-[0_0_0_4px_rgba(22,163,74,0.12)]"
              }`}
            />

            {pendingCount > 0 && (
              <button
                type="button"
                onClick={() => syncNow()}
                disabled={isOffline || isSyncing}
                className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60"
                style={{
                  borderColor: `${C.gold}/40`,
                  backgroundColor: `${C.gold}/10`,
                  color: "#B45309",
                }}
                onMouseEnter={(e) => {
                  if (!isOffline && !isSyncing) {
                    e.currentTarget.style.backgroundColor = `${C.gold}/20`;
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = `${C.gold}/10`;
                }}
              >
                <RefreshCw size={13} className={isSyncing ? "animate-spin" : ""} />
                {isSyncing
                  ? "Syncing..."
                  : `${pendingCount} change${pendingCount === 1 ? "" : "s"} waiting`}
              </button>
            )}
          </div>

          {!isLoading && (
            <p className="text-[10px]" style={{ color: C.faint }}>
              {isOffline
                ? "Showing services saved on this device"
                : lastUpdatedLabel
                  ? `Updated ${lastUpdatedLabel}`
                  : null}
            </p>
          )}
        </div>
      </div>

      {/* Offline Warning */}
      {isOffline && (
        <div
          className="mt-5 rounded-lg border p-3.5"
          style={{ borderColor: "#FECACA", backgroundColor: "#FEF2F2" }}
        >
          <div className="flex items-start gap-2.5">
            <WifiOff size={16} className="mt-0.5 shrink-0" style={{ color: C.red }} />
            <div>
              <p className="text-[12px] font-semibold" style={{ color: "#991B1B" }}>
                You are currently offline
              </p>
              <p className="mt-0.5 text-[11px] leading-5" style={{ color: "#B91C1C" }}>
                You can still browse services saved on this device. Your application drafts are saved locally and can be submitted when you are connected again.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="mt-8 flex items-center gap-3 text-[13px]" style={{ color: C.muted }}>
          <Loader2 size={18} className="animate-spin" style={{ color: C.emerald }} />
          <span>Loading government services...</span>
        </div>
      )}

      {/* Error State */}
      {isError && services.length === 0 && (
        <div
          className="mt-6 rounded-lg border p-4"
          style={{ borderColor: "#FECACA", backgroundColor: "#FEF2F2" }}
        >
          <p className="text-[13px] font-semibold" style={{ color: "#991B1B" }}>
            Unable to load services
          </p>
          <p className="mt-0.5 text-[12px]" style={{ color: "#B91C1C" }}>
            No cached government services are available. Please connect to the internet and try again.
          </p>
        </div>
      )}

      {/* No Services */}
      {!isLoading && !isError && services.length === 0 && (
        <div
          className="mt-8 rounded-xl border bg-white p-8 text-center shadow-sm"
          style={{ borderColor: C.line }}
        >
          <div
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-full"
            style={{ backgroundColor: C.emeraldLight, color: C.emerald }}
          >
            <ArrowRight size={22} />
          </div>
          <p className="mt-3 text-lg font-semibold" style={{ color: C.ink }}>
            No services available
          </p>
          <p className="mt-1 text-[13px]" style={{ color: C.muted }}>
            There are currently no active government services available.
          </p>
        </div>
      )}

      {/* Services Grid */}
      {services.length > 0 && (
        <div className="mt-6 grid gap-3.5 sm:grid-cols-2">
          {(services as OfflineAwareService[]).map((service) => {
            const isPendingSync = Boolean(service._pendingSync);
            const fieldCount = service.applicationFields?.length || 0;

            return (
              <article
                key={service.id}
                className="group rounded-xl border bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
                style={{ borderColor: C.line }}
              >
                <div className="flex items-start justify-between gap-3">
                  <h2
                    className="text-lg font-semibold"
                    style={{ color: C.ink }}
                  >
                    {service.name}
                  </h2>

                  {isPendingSync && (
                    <span
                      className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium"
                      style={{
                        backgroundColor: `${C.gold}/10`,
                        color: "#B45309",
                      }}
                    >
                      <CloudOff size={11} />
                      Pending
                    </span>
                  )}
                </div>

                <p
                  className="mt-1.5 line-clamp-3 text-[12px] leading-5"
                  style={{ color: C.muted }}
                >
                  {service.description}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <div>
                    <p
                      className="text-[9px] font-medium uppercase tracking-wide"
                      style={{ color: C.faint }}
                    >
                      Processing time
                    </p>
                    <p className="mt-0.5 text-[13px]" style={{ color: C.muted }}>
                      {service.processingTime}
                    </p>
                  </div>

                  {fieldCount > 0 && (
                    <div>
                      <p
                        className="text-[9px] font-medium uppercase tracking-wide"
                        style={{ color: C.faint }}
                      >
                        Fields
                      </p>
                      <p className="mt-0.5 text-[13px]" style={{ color: C.muted }}>
                        {fieldCount} field{fieldCount > 1 ? "s" : ""}
                      </p>
                    </div>
                  )}
                </div>

                {/* Field Types Preview */}
                {fieldCount > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {service.applicationFields?.slice(0, 5).map((field: ServiceFieldResponse) => {
                      const colors = getFieldColor(field.fieldType);
                      return (
                        <span
                          key={field.id}
                          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-medium"
                          style={{
                            backgroundColor: colors.bg,
                            color: colors.color,
                          }}
                        >
                          {getFieldIcon(field.fieldType)}
                          {field.fieldType}
                        </span>
                      );
                    })}
                    {fieldCount > 5 && (
                      <span
                        className="inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-medium"
                        style={{
                          backgroundColor: C.line,
                          color: C.muted,
                        }}
                      >
                        +{fieldCount - 5} more
                      </span>
                    )}
                  </div>
                )}

                <div className="mt-3.5 flex items-center gap-3">
                  <button
                    onClick={() => handleViewFields(service.id)}
                    className="inline-flex items-center gap-1.5 text-[12px] font-medium transition-colors hover:underline"
                    style={{ color: C.muted }}
                  >
                    <Eye size={14} />
                    View fields
                  </button>

                  {isOffline && !isPendingSync && (
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium"
                      style={{
                        backgroundColor: "#FEF2F2",
                        color: C.red,
                      }}
                    >
                      <WifiOff size={11} />
                      Available offline
                    </span>
                  )}
                </div>

                {isPendingSync ? (
                  <span
                    className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-semibold"
                    style={{ color: C.faint }}
                  >
                    Waiting to sync before you can apply
                  </span>
                ) : (
                  <Link
                     href={`/dashboard/citizen/service/${service.id}/apply`} 
                    className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold transition-colors hover:underline"
                    style={{ color: C.emerald }}
                  >
                    Start application
                    <ArrowRight
                      size={14}
                      className="transition-transform group-hover:translate-x-0.5"
                    />
                  </Link>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* View Fields Modal */}
      {showFieldsModal && selectedService && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
          style={{ backgroundColor: "rgba(20,35,28,0.4)" }}
        >
          <div className="w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div
              className="flex items-center justify-between px-7 py-6"
              style={{ borderBottom: `1px solid ${C.line}` }}
            >
              <div className="flex items-center gap-3.5">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-2xl"
                  style={{ backgroundColor: C.emeraldLight, color: C.emerald }}
                >
                  <FileText size={18} />
                </span>
                <div>
                  <h2 className="text-lg font-bold" style={{ color: C.ink }}>
                    {selectedService.name}
                  </h2>
                  <p className="mt-0.5 text-[13px]" style={{ color: C.muted }}>
                    Application Fields ({selectedService.applicationFields?.length || 0})
                  </p>
                </div>
              </div>
              <button
                onClick={closeFieldsModal}
                aria-label="Close"
                className="rounded-lg p-2 transition-colors hover:bg-[#FAF9F6]"
                style={{ color: C.faint }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto px-7 py-6">
              {/* Service Info */}
              <div className="mb-6 rounded-xl p-4" style={{ backgroundColor: C.bg }}>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-wider" style={{ color: C.faint }}>
                      Description
                    </p>
                    <p className="mt-0.5 text-sm" style={{ color: C.ink }}>
                      {selectedService.description}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-wider" style={{ color: C.faint }}>
                      Processing Time
                    </p>
                    <p className="mt-0.5 text-sm" style={{ color: C.ink }}>
                      {selectedService.processingTime}
                    </p>
                  </div>
                </div>
                <div className="mt-3">
                  <p className="text-[10px] font-medium uppercase tracking-wider" style={{ color: C.faint }}>
                    Required Documents
                  </p>
                  <p className="mt-0.5 text-sm" style={{ color: C.ink }}>
                    {selectedService.requiredDocuments}
                  </p>
                </div>
              </div>

              {/* Fields List */}
              {selectedService.applicationFields && selectedService.applicationFields.length > 0 ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-12 gap-2 px-3 py-2 text-[10px] font-medium uppercase tracking-wider" style={{ color: C.faint }}>
                    <span className="col-span-5">Field Name</span>
                    <span className="col-span-3">Type</span>
                    <span className="col-span-2">Required</span>
                    <span className="col-span-2">Order</span>
                  </div>
                  {selectedService.applicationFields.map((field) => {
                    const colors = getFieldColor(field.fieldType);
                    return (
                      <div
                        key={field.id}
                        className="grid grid-cols-12 items-center gap-2 rounded-lg px-3 py-2.5 transition-colors hover:bg-[#FAF9F6]"
                        style={{ border: `1px solid ${C.line}` }}
                      >
                        <span className="col-span-5 text-sm font-medium" style={{ color: C.ink }}>
                          {field.fieldName}
                        </span>
                        <span className="col-span-3">
                          <span
                            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium"
                            style={{
                              backgroundColor: colors.bg,
                              color: colors.color,
                            }}
                          >
                            {getFieldIcon(field.fieldType)}
                            {field.fieldType}
                          </span>
                        </span>
                        <span className="col-span-2">
                          {field.required ? (
                            <span className="text-[11px] font-medium" style={{ color: C.red }}>
                              Yes
                            </span>
                          ) : (
                            <span className="text-[11px]" style={{ color: C.muted }}>
                              No
                            </span>
                          )}
                        </span>
                        <span className="col-span-2 text-[11px]" style={{ color: C.muted }}>
                          #{field.displayOrder}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-8 text-center">
                  <div
                    className="mx-auto flex h-12 w-12 items-center justify-center rounded-full"
                    style={{ backgroundColor: C.emeraldLight, color: C.emerald }}
                  >
                    <FileText size={20} />
                  </div>
                  <p className="mt-3 text-sm" style={{ color: C.muted }}>
                    No fields defined for this service.
                  </p>
                </div>
              )}
            </div>

            <div
              className="flex items-center justify-between px-7 py-5"
              style={{ borderTop: `1px solid ${C.line}` }}
            >
              <span className="text-xs" style={{ color: C.muted }}>
                {selectedService.applicationFields?.length || 0} fields total
              </span>
              <div className="flex gap-3">
                <button
                  onClick={closeFieldsModal}
                  className="rounded-xl px-5 py-2.5 text-sm font-medium transition-colors hover:bg-[#FAF9F6]"
                  style={{ border: `1px solid ${C.line}`, color: "#4B5A52" }}
                >
                  Close
                </button>
                {!isOffline && (
                  <Link
                    href={`/dashboard/citizen/service/${selectedService.id}/apply`}
                    onClick={closeFieldsModal}
                    className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors"
                    style={{ backgroundColor: C.emerald }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor = C.emeraldDark)
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = C.emerald)
                    }
                  >
                    Apply Now
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// X icon component (since we removed the import)
function X({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}