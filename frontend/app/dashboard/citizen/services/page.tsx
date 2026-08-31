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
  Calendar,
  Phone,
  Mail,
  Building2,
  Eye,
  X,
  Check,
  AlertCircle,
  Shield,
  Sparkles,
  ListChecks,
  Upload,
  Search,
  FileWarning,
  HelpCircle,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useGetActiveGovernmentServices, useGovernmentServiceSync } from "@/services/government-service/hooks/useGovernmentServices";
import type { OfflineAwareService } from "@/services/government-service/api/government-service.api";

export type ServiceFieldType =
  | "TEXT"
  | "TEXTAREA"
  | "NUMBER"
  | "DATE"
  | "PHONE"
  | "EMAIL"
  | "SELECT"
  | "RADIO"
  | "CHECKBOX"
  | "FILE";

export interface ServiceFieldRequest {
  fieldName: string;
  fieldType: ServiceFieldType;
  required: boolean;
  options: string | null;
  displayOrder: number;
}

export interface ServiceFieldResponse {
  id: number;
  fieldName: string;
  fieldType: ServiceFieldType;
  required: boolean;
  options: string | null;
  displayOrder: number;
}

export interface GovernmentServiceRequest {
  name: string;
  description: string;
  requiredDocuments: string;
  processingTime: string;
  applicationFields: ServiceFieldRequest[];
}

export type ServiceStatus = "ACTIVE" | "INACTIVE" | "DRAFT" | "ARCHIVED";

export interface GovernmentServiceResponse {
  id: number;
  name: string;
  description: string;
  requiredDocuments: string;
  processingTime: string;
  status: ServiceStatus;
  applicationFields: ServiceFieldResponse[];
}

const C = {
  bg: "#F8FAF9",
  surface: "#FFFFFF",
  ink: "#0F172A",
  muted: "#64748B",
  faint: "#94A3B8",
  line: "#E7ECEA",
  emerald: "#16A34A",
  emeraldDark: "#15803D",
  emeraldSoft: "#DCFCE7",
  emeraldText: "#15803D",
  gold: "#B08D57",
  goldSoft: "#F6EFE3",
  red: "#DC2626",
  redSoft: "#FDF0F0",
  blue: "#2563EB",
  blueSoft: "#EFF4FE",
  purple: "#7C3AED",
  purpleSoft: "#F3EEFC",
  slateSoft: "#F1F5F4",
};

// Plain-language names + icons for each question type, written for the
// person filling out the form rather than the system storing the answer.
const FIELD_META: Record<ServiceFieldType, { label: string; hint: string; icon: JSX.Element; bg: string; color: string }> = {
  TEXT: { label: "Short answer", hint: "A word or short line of text", icon: <FileText size={12} />, bg: "#EEF2FF", color: "#4F46E5" },
  TEXTAREA: { label: "Written answer", hint: "A few sentences or more", icon: <FileText size={12} />, bg: "#EEF2FF", color: "#4F46E5" },
  NUMBER: { label: "Number", hint: "Digits only", icon: <FileText size={12} />, bg: C.emeraldSoft, color: C.emeraldText },
  DATE: { label: "Date", hint: "Pick a date", icon: <Calendar size={12} />, bg: C.goldSoft, color: "#92660F" },
  PHONE: { label: "Phone number", hint: "e.g. 09xx xxx xxx", icon: <Phone size={12} />, bg: "#FCE7F3", color: "#DB2777" },
  EMAIL: { label: "Email address", hint: "e.g. name@example.com", icon: <Mail size={12} />, bg: C.blueSoft, color: C.blue },
  SELECT: { label: "Choose one", hint: "Pick from a list", icon: <CheckCircle2 size={12} />, bg: C.purpleSoft, color: C.purple },
  RADIO: { label: "Choose one", hint: "Pick a single option", icon: <CheckCircle2 size={12} />, bg: C.purpleSoft, color: C.purple },
  CHECKBOX: { label: "Select all that apply", hint: "You can pick more than one", icon: <CheckCircle2 size={12} />, bg: C.purpleSoft, color: C.purple },
  FILE: { label: "Document to upload", hint: "A photo or scan of a document", icon: <Upload size={12} />, bg: C.redSoft, color: C.red },
};

const fieldMeta = (type: ServiceFieldType) =>
  FIELD_META[type] ?? { label: "Answer", hint: "", icon: <FileText size={12} />, bg: C.slateSoft, color: C.muted };

const STATUS_META: Record<ServiceStatus, { label: string; bg: string; color: string }> = {
  ACTIVE: { label: "Open for applications", bg: C.emeraldSoft, color: C.emeraldText },
  INACTIVE: { label: "Currently closed", bg: C.slateSoft, color: C.muted },
  DRAFT: { label: "Coming soon", bg: C.goldSoft, color: "#8A6A34" },
  ARCHIVED: { label: "No longer offered", bg: "#F1F5F9", color: "#64748B" },
};

const statusMeta = (status?: string) => STATUS_META[(status as ServiceStatus) ?? "ACTIVE"] ?? STATUS_META.ACTIVE;

const countByType = (fields: ServiceFieldResponse[] | undefined, type: ServiceFieldType) =>
  fields?.filter((f) => f.fieldType === type).length || 0;

const sortByDisplayOrder = (fields: ServiceFieldResponse[] | undefined) =>
  [...(fields || [])].sort((a, b) => a.displayOrder - b.displayOrder);

export default function CitizenServicesPage() {
  const [isOffline, setIsOffline] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(null);
  const [showFieldsModal, setShowFieldsModal] = useState(false);
  const [query, setQuery] = useState("");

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

  const filteredServices = useMemo(() => {
    const list = services as OfflineAwareService[];
    if (!query.trim()) return list;
    const q = query.trim().toLowerCase();
    return list.filter(
      (s) => s.name?.toLowerCase().includes(q) || s.description?.toLowerCase().includes(q)
    );
  }, [services, query]);

  const selectedService = services.find((s) => s.id === selectedServiceId);
  const selectedFields = sortByDisplayOrder(selectedService?.applicationFields);

  const handleViewDetails = (serviceId: number) => {
    setSelectedServiceId(serviceId);
    setShowFieldsModal(true);
  };

  const closeFieldsModal = () => {
    setShowFieldsModal(false);
    setSelectedServiceId(null);
  };

  return (
    <div style={{ backgroundColor: C.bg }} className="min-h-full">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider"
                style={{ backgroundColor: C.emeraldSoft, color: C.emeraldText }}
              >
                <Shield size={11} />
                Citizen Portal
              </span>
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-medium uppercase tracking-wider"
                style={{ backgroundColor: C.goldSoft, color: "#8A6A34" }}
              >
                <Sparkles size={10} />
                Services
              </span>
            </div>
            <h1
              className="mt-3 text-3xl font-semibold tracking-tight"
              style={{ color: C.ink, fontFamily: "var(--font-fraunces, serif)" }}
            >
              Available Services
            </h1>
            <p className="mt-1.5 text-sm" style={{ color: C.muted }}>
              Here's the list of services available to you. Pick one to see what's needed and
              start your application.
            </p>
          </div>

          <div className="flex flex-col items-start gap-2.5 sm:items-end">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1"
                title={isOffline ? "No internet connection" : "Connected to the internet"}
              >
                <span
                  aria-hidden
                  className={`h-2 w-2 rounded-full ${
                    isOffline
                      ? "bg-red-500 shadow-[0_0_0_4px_rgba(220,38,38,0.12)]"
                      : "bg-emerald-500 shadow-[0_0_0_4px_rgba(22,163,74,0.14)]"
                  }`}
                />
                <span className="text-[11px] font-medium" style={{ color: C.muted }}>
                  {isOffline ? "No internet" : "Connected"}
                </span>
              </span>

              {pendingCount > 0 && (
                <button
                  type="button"
                  onClick={() => syncNow()}
                  disabled={isOffline || isSyncing}
                  className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60"
                  style={{ backgroundColor: C.goldSoft, color: "#8A6A34" }}
                >
                  <RefreshCw size={12} className={isSyncing ? "animate-spin" : ""} />
                  {isSyncing
                    ? "Sending…"
                    : `${pendingCount} update${pendingCount === 1 ? "" : "s"} waiting to send`}
                </button>
              )}

              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium"
                style={{ backgroundColor: C.emeraldSoft, color: C.emeraldText }}
              >
                <Check size={11} />
                {services.length} available now
              </span>
            </div>

            {!isLoading && (
              <p className="text-[11px]" style={{ color: C.faint }}>
                {isOffline
                  ? "Showing services already saved on this device"
                  : lastUpdatedLabel
                    ? `Last checked ${lastUpdatedLabel}`
                    : null}
              </p>
            )}
          </div>
        </div>

        {/* Search */}
        {services.length > 0 && (
          <div className="mt-6">
            <div
              className="flex items-center gap-2.5 rounded-xl px-4 py-2.5"
              style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
            >
              <Search size={16} style={{ color: C.faint }} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by service name, e.g. birth certificate, business license…"
                className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                style={{ color: C.ink }}
                aria-label="Search services"
              />
            </div>
          </div>
        )}

        {/* Offline banner */}
        {isOffline && (
          <div
            className="mt-6 flex items-start gap-3.5 rounded-2xl p-4"
            style={{ backgroundColor: C.redSoft, border: "1px solid #F5D0D0" }}
          >
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
              style={{ backgroundColor: "#FBDCDC", color: C.red }}
            >
              <WifiOff size={16} />
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: "#8A1F1F" }}>
                You're not connected to the internet
              </p>
              <p className="mt-0.5 text-xs leading-5" style={{ color: "#A13333" }}>
                You can still look through the services saved on this device. If you start an
                application now, it will be sent automatically as soon as you're back online.
              </p>
            </div>
          </div>
        )}

        {/* Loading */}
        {isLoading && (
          <div className="mt-16 flex flex-col items-center justify-center gap-3 py-12">
            <Loader2 size={22} className="animate-spin" style={{ color: C.emerald }} />
            <span className="text-sm" style={{ color: C.muted }}>Getting the list of services ready…</span>
          </div>
        )}

        {/* Error */}
        {isError && services.length === 0 && (
          <div
            className="mt-8 flex items-start gap-3.5 rounded-2xl p-5"
            style={{ backgroundColor: C.redSoft, border: "1px solid #F5D0D0" }}
          >
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
              style={{ backgroundColor: "#FBDCDC", color: C.red }}
            >
              <AlertCircle size={16} />
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: "#8A1F1F" }}>
                We couldn't load the list of services
              </p>
              <p className="mt-0.5 text-xs leading-5" style={{ color: "#A13333" }}>
                Nothing is saved on this device yet, so we need an internet connection to show
                you services. Please check your connection and try again.
              </p>
            </div>
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !isError && services.length === 0 && (
          <div
            className="mt-10 rounded-3xl px-8 py-16 text-center"
            style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
          >
            <div
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl"
              style={{ backgroundColor: C.emeraldSoft, color: C.emerald }}
            >
              <Building2 size={26} />
            </div>
            <h3 className="mt-5 text-lg font-semibold" style={{ color: C.ink }}>
              No services are available right now
            </h3>
            <p className="mx-auto mt-1.5 max-w-sm text-sm leading-6" style={{ color: C.muted }}>
              This is likely temporary. Please check back later, or contact your local office if
              you were expecting to see something here.
            </p>
          </div>
        )}

        {/* No search results */}
        {!isLoading && services.length > 0 && filteredServices.length === 0 && (
          <div
            className="mt-10 rounded-3xl px-8 py-14 text-center"
            style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
          >
            <p className="text-sm" style={{ color: C.muted }}>
              We couldn't find a service matching "{query}". Try a different word, or clear the
              search to see everything available.
            </p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mt-3 text-xs font-semibold"
              style={{ color: C.emerald }}
            >
              Clear search
            </button>
          </div>
        )}

        {/* Service grid */}
        {filteredServices.length > 0 && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredServices.map((service) => {
              const isPendingSync = Boolean(service._pendingSync);
              const fields = service.applicationFields;
              const fieldCount = fields?.length || 0;
              const fileFieldsCount = countByType(fields, "FILE");
              const requiredCount = fields?.filter((f) => f.required).length || 0;
              const optionalCount = fieldCount - requiredCount;

              return (
                <article
                  key={service.id}
                  className="group flex flex-col rounded-2xl p-6 transition-all duration-200 hover:-translate-y-0.5"
                  style={{
                    backgroundColor: C.surface,
                    border: `1px solid ${C.line}`,
                    boxShadow: "0 1px 2px rgba(15,23,42,0.04)",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.boxShadow = "0 12px 24px -8px rgba(15,23,42,0.10)")}
                  onMouseLeave={(e) => (e.currentTarget.style.boxShadow = "0 1px 2px rgba(15,23,42,0.04)")}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                        style={{ backgroundColor: C.emeraldSoft, color: C.emerald }}
                      >
                        <Building2 size={19} />
                      </div>
                      <div>
                        <h3 className="text-[15px] font-semibold leading-snug" style={{ color: C.ink }}>
                          {service.name}
                        </h3>
                        {isPendingSync && (
                          <span
                            className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-medium"
                            style={{ color: "#8A6A34" }}
                          >
                            <CloudOff size={10} />
                            Waiting to send
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 line-clamp-2 text-sm leading-relaxed" style={{ color: C.muted }}>
                    {service.description}
                  </p>

                  {service.requiredDocuments && (
                    <div className="mt-3 flex items-start gap-1.5">
                      <FileWarning size={13} className="mt-0.5 shrink-0" style={{ color: C.faint }} />
                      <p className="line-clamp-1 text-xs leading-relaxed" style={{ color: C.muted }}>
                        You'll need: {service.requiredDocuments}
                      </p>
                    </div>
                  )}

                  <div className="mt-4 grid grid-cols-3 gap-3 border-t pt-4" style={{ borderColor: C.line }}>
                    <div>
                      <p className="text-[9px] font-medium uppercase tracking-wider" style={{ color: C.faint }}>
                        Typical wait
                      </p>
                      <div className="mt-1 flex items-center gap-1.5">
                        <Clock size={13} style={{ color: C.gold }} />
                        <span className="truncate text-xs font-medium" style={{ color: C.ink }}>
                          {service.processingTime}
                        </span>
                      </div>
                    </div>

                    <div>
                      <p className="text-[9px] font-medium uppercase tracking-wider" style={{ color: C.faint }}>
                        Questions
                      </p>
                      <div className="mt-1 flex items-center gap-1.5">
                        <ListChecks size={13} style={{ color: C.blue }} />
                        <span className="text-xs font-medium" style={{ color: C.ink }}>
                          {fieldCount}
                        </span>
                      </div>
                    </div>

                    <div>
                      <p className="text-[9px] font-medium uppercase tracking-wider" style={{ color: C.faint }}>
                        Must answer
                      </p>
                      <div className="mt-1 flex items-center gap-1.5">
                        <CheckCircle2 size={13} style={{ color: C.emerald }} />
                        <span className="text-xs font-medium" style={{ color: C.ink }}>
                          {requiredCount} of {fieldCount}
                        </span>
                      </div>
                    </div>
                  </div>

                  {(fileFieldsCount > 0 || optionalCount > 0) && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      {fileFieldsCount > 0 && (
                        <span
                          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium"
                          style={{ backgroundColor: C.redSoft, color: C.red }}
                        >
                          <Upload size={10} />
                          {fileFieldsCount} document{fileFieldsCount === 1 ? "" : "s"} to upload
                        </span>
                      )}
                      {optionalCount > 0 && (
                        <span
                          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium"
                          style={{ backgroundColor: C.slateSoft, color: C.muted }}
                        >
                          {optionalCount} optional
                        </span>
                      )}
                    </div>
                  )}

                  <div className="mt-5 flex items-center justify-between gap-3 border-t pt-4" style={{ borderColor: C.line }}>
                    <button
                      onClick={() => handleViewDetails(service.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium transition-colors hover:text-slate-700"
                      style={{ color: C.muted }}
                    >
                      <Eye size={14} />
                      What you'll need
                    </button>

                    {isPendingSync ? (
                      <span
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-medium"
                        style={{ backgroundColor: C.slateSoft, color: C.faint }}
                      >
                        <CloudOff size={12} />
                        Sending soon
                      </span>
                    ) : (
                      <Link
                        href={`/dashboard/citizen/service/${service.id}/apply`}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-colors"
                        style={{ backgroundColor: C.emerald }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = C.emeraldDark)}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = C.emerald)}
                      >
                        Start application
                        <ArrowRight size={13} />
                      </Link>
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

      {/* Details modal */}
      {showFieldsModal && selectedService && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(15,23,42,0.55)", backdropFilter: "blur(2px)" }}
          onClick={closeFieldsModal}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl"
            style={{ maxHeight: "88vh" }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-details-title"
          >
            <div className="flex items-start justify-between px-7 py-6" style={{ borderBottom: `1px solid ${C.line}` }}>
              <div className="flex items-center gap-4">
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: C.emeraldSoft, color: C.emerald }}
                >
                  <FileText size={19} />
                </div>
                <div>
                  <h2 id="service-details-title" className="text-lg font-semibold" style={{ color: C.ink }}>
                    {selectedService.name}
                  </h2>
                  <p className="mt-0.5 text-xs" style={{ color: C.muted }}>
                    Here's everything you'll need before you start
                  </p>
                </div>
              </div>
              <button
                onClick={closeFieldsModal}
                aria-label="Close"
                className="rounded-full p-2 transition-colors hover:bg-slate-100"
                style={{ color: C.faint }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="overflow-y-auto px-7 py-6" style={{ maxHeight: "58vh" }}>
              <div className="grid gap-4 rounded-2xl p-5 sm:grid-cols-2" style={{ backgroundColor: C.bg }}>
                <div className="sm:col-span-2">
                  <p className="text-[9px] font-medium uppercase tracking-wider" style={{ color: C.faint }}>
                    About this service
                  </p>
                  <p className="mt-1 text-sm leading-relaxed" style={{ color: C.ink }}>
                    {selectedService.description}
                  </p>
                </div>
                <div>
                  <p className="text-[9px] font-medium uppercase tracking-wider" style={{ color: C.faint }}>
                    How long it usually takes
                  </p>
                  <div className="mt-1 flex items-center gap-1.5">
                    <Clock size={14} style={{ color: C.gold }} />
                    <p className="text-sm font-medium" style={{ color: C.ink }}>
                      {selectedService.processingTime}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-[9px] font-medium uppercase tracking-wider" style={{ color: C.faint }}>
                    Number of questions
                  </p>
                  <div className="mt-1 flex items-center gap-1.5">
                    <ListChecks size={14} style={{ color: C.blue }} />
                    <p className="text-sm font-medium" style={{ color: C.ink }}>
                      {selectedFields.length} total, {selectedFields.filter((f) => f.required).length} required
                    </p>
                  </div>
                </div>
                {selectedService.requiredDocuments && (
                  <div className="sm:col-span-2">
                    <p className="text-[9px] font-medium uppercase tracking-wider" style={{ color: C.faint }}>
                      Documents to bring or upload
                    </p>
                    <p className="mt-1 text-sm leading-relaxed" style={{ color: C.ink }}>
                      {selectedService.requiredDocuments}
                    </p>
                  </div>
                )}
              </div>

              {selectedFields.some((f) => f.fieldType === "FILE") && (
                <div className="mt-5 flex items-start gap-3.5 rounded-2xl p-4" style={{ backgroundColor: C.redSoft, border: "1px solid #F5D0D0" }}>
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                    style={{ backgroundColor: "#FBDCDC", color: C.red }}
                  >
                    <Upload size={15} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold" style={{ color: "#8A1F1F" }}>
                      Have these ready to upload
                    </p>
                    <p className="mt-0.5 text-xs" style={{ color: "#A13333" }}>
                      A clear photo or scan works fine for each of these:
                    </p>
                    <ul className="mt-1.5 space-y-1">
                      {selectedFields
                        .filter((f) => f.fieldType === "FILE")
                        .map((field) => (
                          <li key={field.id} className="flex items-center gap-1.5 text-sm" style={{ color: "#A13333" }}>
                            <span className="h-1 w-1 rounded-full" style={{ backgroundColor: C.red }} />
                            {field.fieldName} {field.required && <span className="font-semibold">(required)</span>}
                          </li>
                        ))}
                    </ul>
                  </div>
                </div>
              )}

              {selectedFields.length > 0 ? (
                <div className="mt-5">
                  <p className="px-1 text-[9px] font-medium uppercase tracking-wider" style={{ color: C.faint }}>
                    Questions on the application
                  </p>
                  <div className="mt-2 space-y-1.5">
                    {selectedFields.map((field) => {
                      const meta = fieldMeta(field.fieldType as ServiceFieldType);
                      const isFile = field.fieldType === "FILE";
                      return (
                        <div
                          key={field.id}
                          className="flex items-start gap-3 rounded-xl px-4 py-3"
                          style={{
                            border: `1px solid ${isFile ? "#F5D0D0" : C.line}`,
                            backgroundColor: isFile ? C.redSoft : C.surface,
                          }}
                        >
                          <div
                            className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                            style={{ backgroundColor: meta.bg, color: meta.color }}
                          >
                            {meta.icon}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                              <span className="text-sm font-medium" style={{ color: C.ink }}>
                                {field.fieldName}
                              </span>
                              {field.required ? (
                                <span className="text-[10px] font-semibold uppercase tracking-wide" style={{ color: C.red }}>
                                  Required
                                </span>
                              ) : (
                                <span className="text-[10px] font-medium uppercase tracking-wide" style={{ color: C.faint }}>
                                  Optional
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-xs" style={{ color: C.muted }}>
                              {meta.label} — {meta.hint}
                            </p>
                            {field.options && (
                              <p className="mt-1 text-[11px]" style={{ color: C.faint }}>
                                Options: {field.options}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="mt-6 py-8 text-center">
                  <div
                    className="mx-auto flex h-12 w-12 items-center justify-center rounded-full"
                    style={{ backgroundColor: C.emeraldSoft, color: C.emerald }}
                  >
                    <FileText size={20} />
                  </div>
                  <p className="mt-3 text-sm" style={{ color: C.muted }}>
                    This application doesn't ask any questions yet.
                  </p>
                </div>
              )}

              <div className="mt-5 flex items-start gap-2.5 rounded-xl px-4 py-3" style={{ backgroundColor: C.blueSoft }}>
                <HelpCircle size={15} className="mt-0.5 shrink-0" style={{ color: C.blue }} />
                <p className="text-xs leading-5" style={{ color: "#1E40AF" }}>
                  You can save your progress and finish the application later if you don't have
                  everything ready right now.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between px-7 py-5" style={{ borderTop: `1px solid ${C.line}` }}>
              <span className="text-xs" style={{ color: C.muted }}>
                {selectedFields.length} question{selectedFields.length === 1 ? "" : "s"} total
                {selectedFields.some((f) => f.fieldType === "FILE") && (
                  <span className="ml-2 font-medium" style={{ color: C.red }}>
                    • {selectedFields.filter((f) => f.fieldType === "FILE").length} document{selectedFields.filter((f) => f.fieldType === "FILE").length === 1 ? "" : "s"} to upload
                  </span>
                )}
              </span>
              <div className="flex gap-2.5">
                <button
                  onClick={closeFieldsModal}
                  className="rounded-xl px-4 py-2.5 text-sm font-medium transition-colors hover:bg-slate-50"
                  style={{ border: `1px solid ${C.line}`, color: C.muted }}
                >
                  Close
                </button>
                {!isOffline && (
                  <Link
                    href={`/dashboard/citizen/service/${selectedService.id}/apply`}
                    onClick={closeFieldsModal}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white transition-colors"
                    style={{ backgroundColor: C.emerald }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = C.emeraldDark)}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = C.emerald)}
                  >
                    Start application
                    <ArrowRight size={13} />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}