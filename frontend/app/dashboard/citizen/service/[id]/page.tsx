"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  FileText,
  Loader2,
  WifiOff,
} from "lucide-react";
import { useGetActiveGovernmentServices } from "@/services/government-service/hooks/useGovernmentServices";

const C = {
  line: "#F3F4F6",
  ink: "#111827",
  muted: "#6B7280",
  emerald: "#16A34A",
  emeraldDark: "#15803D",
  emeraldLight: "#F0FDF4",
  red: "#DC2626",
};

export default function ServiceDetailPage() {
  const params = useParams<{ id: string }>();
  const serviceId = Number(params.id);

  const {
    data: services = [],
    isLoading,
    isError,
  } = useGetActiveGovernmentServices();

  const service = services.find((item) => item.id === serviceId);
  const documents =
    service?.requiredDocuments
      ?.split(",")
      .map((item) => item.trim())
      .filter(Boolean) || [];

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 text-[13px]" style={{ color: C.muted }}>
          <Loader2 size={18} className="animate-spin" style={{ color: C.emerald }} />
          <span>Loading service details...</span>
        </div>
      </div>
    );
  }

  if (isError || !service || Number.isNaN(serviceId)) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
          <WifiOff size={24} />
        </div>
        <h1 className="mt-5 text-xl font-semibold" style={{ color: C.ink }}>
          Service unavailable
        </h1>
        <p className="mt-2 text-sm" style={{ color: C.muted }}>
          This government service could not be found or is no longer accepting
          applications.
        </p>
        <Link
          href="/dashboard/citizen/services"
          className="mt-6 inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white"
          style={{ backgroundColor: C.emerald }}
        >
          <ArrowLeft size={14} />
          Back to services
        </Link>
      </div>
    );
  }

  return (
    <>
      <Link
        href="/dashboard/citizen/services"
        className="inline-flex items-center gap-1.5 text-[12px] font-semibold"
        style={{ color: C.emerald }}
      >
        <ArrowLeft size={14} />
        Back to services
      </Link>

      <div
        className="mt-5 overflow-hidden rounded-2xl bg-white shadow-sm"
        style={{ border: `1px solid ${C.line}` }}
      >
        <div className="p-6 sm:p-8">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#D97706]">
            Government service
          </p>
          <h1 className="mt-2 text-2xl font-bold" style={{ color: C.ink }}>
            {service.name}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-6" style={{ color: C.muted }}>
            {service.description}
          </p>

          <div className="mt-6 flex flex-wrap gap-4 text-sm">
            <div
              className="inline-flex items-center gap-2 rounded-full px-3 py-1.5"
              style={{ backgroundColor: C.emeraldLight, color: C.emerald }}
            >
              <Clock size={14} />
              {service.processingTime}
            </div>
            <div
              className="inline-flex items-center gap-2 rounded-full px-3 py-1.5"
              style={{ backgroundColor: "#F9FAFB", color: C.muted }}
            >
              <FileText size={14} />
              {service.steps.reduce(
                (count, step) => count + step.fields.length,
                service.applicationFields.length,
              )}{" "}
              form fields
            </div>
          </div>

          {documents.length > 0 && (
            <div className="mt-8">
              <h2 className="text-sm font-semibold" style={{ color: C.ink }}>
                Required documents
              </h2>
              <ul className="mt-3 space-y-2">
                {documents.map((document) => (
                  <li
                    key={document}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm"
                    style={{ backgroundColor: "#F9FAFB", color: C.muted }}
                  >
                    <FileText size={14} style={{ color: C.emerald }} />
                    {document}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={`/dashboard/citizen/service/${service.id}/apply`}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition"
              style={{ backgroundColor: C.emerald }}
              onMouseEnter={(event) => {
                event.currentTarget.style.backgroundColor = C.emeraldDark;
              }}
              onMouseLeave={(event) => {
                event.currentTarget.style.backgroundColor = C.emerald;
              }}
            >
              Start application
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
