"use client";

import Link from "next/link";
import { ArrowRight, CloudOff, Loader2, RefreshCw, WifiOff } from "lucide-react";
import { useEffect, useState } from "react";
import { useGetActiveGovernmentServices, useGovernmentServiceSync } from "@/services/government-service/hooks/useGovernmentServices";
import type { OfflineAwareService } from "@/services/government-service/api/government-service.api";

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

export default function CitizenServicesPage() {
  const [isOffline, setIsOffline] = useState(false);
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

                <div className="mt-3.5">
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

                {isOffline && !isPendingSync && (
                  <div
                    className="mt-3 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium"
                    style={{
                      backgroundColor: "#FEF2F2",
                      color: C.red,
                    }}
                  >
                    <WifiOff size={11} />
                    Available offline
                  </div>
                )}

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
    </>
  );
}