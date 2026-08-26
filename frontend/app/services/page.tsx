"use client";
import Link from "next/link";
import { ArrowRight, CloudOff, Loader2, RefreshCw, WifiOff } from "lucide-react";
import { useEffect, useState } from "react";
import { useGetActiveGovernmentServices, useGovernmentServiceSync } from "@/services/government-service/hooks/useGovernmentServices";
import type { OfflineAwareService } from "@/services/government-service/api/government-service.api";
import DashboardSidebar from "@/components/DashboardSidebar";

export default function ServicesPage() {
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
    <main className="min-h-screen bg-[#FAF9F6] px-4 py-10 sm:px-8">
      <section className="mx-auto flex max-w-7xl gap-0">
        <DashboardSidebar role="CITIZEN" active="/services" />
        <div className="min-w-0 flex-1 px-4 sm:px-8">
          <Link href="/dashboard/citizen" className="text-sm font-medium text-[#0F6B4C] hover:underline">
            Back to dashboard
          </Link>

          <div className="mt-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#B08D57]">
              Government services
            </p>

            <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h1 className="font-serif text-3xl font-semibold text-[#14231C]">
                  Choose a service
                </h1>
                <p className="mt-2 max-w-2xl text-sm text-[#6B7A72]">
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
                        : "bg-[#0F6B4C] shadow-[0_0_0_4px_rgba(15,107,76,0.12)]"
                    }`}
                  />

                  {pendingCount > 0 && (
                    <button
                      type="button"
                      onClick={() => syncNow()}
                      disabled={isOffline || isSyncing}
                      className="inline-flex items-center gap-2 rounded-full border border-[#B08D57]/40 bg-[#B08D57]/10 px-3 py-2 text-xs font-medium text-[#8A6A34] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <RefreshCw size={14} className={isSyncing ? "animate-spin" : ""} />
                      {isSyncing
                        ? "Syncing..."
                        : `${pendingCount} change${pendingCount === 1 ? "" : "s"} waiting to sync`}
                    </button>
                  )}
                </div>

                {!isLoading && (
                  <p className="text-xs text-[#8A948E]">
                    {isOffline
                      ? "Showing services saved on this device"
                      : lastUpdatedLabel
                        ? `Updated ${lastUpdatedLabel}`
                        : null}
                  </p>
                )}
              </div>
            </div>
          </div>

          {isOffline && (
            <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-4">
              <div className="flex items-start gap-3">
                <WifiOff size={18} className="mt-0.5 shrink-0 text-red-600" />
                <div>
                  <p className="text-sm font-semibold text-red-800">
                    You are currently offline
                  </p>
                  <p className="mt-1 text-sm leading-6 text-red-700">
                    You can still browse services saved on this device. Your application drafts are saved locally and can be submitted when you are connected again.
                  </p>
                </div>
              </div>
            </div>
          )}

          {isLoading && (
            <div className="mt-10 flex items-center gap-3 text-sm text-[#6B7A72]">
              <Loader2 size={20} className="animate-spin text-[#0F6B4C]" />
              <span>Loading government services...</span>
            </div>
          )}

          {isError && services.length === 0 && (
            <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-5">
              <p className="text-sm font-semibold text-red-800">
                Unable to load services
              </p>
              <p className="mt-1 text-sm text-red-700">
                No cached government services are available. Please connect to the internet and try again.
              </p>
            </div>
          )}

          {!isLoading && !isError && services.length === 0 && (
            <div className="mt-10 rounded-xl border border-[#E7E4DC] bg-white p-8 text-center shadow-sm">
              <p className="font-serif text-xl font-semibold text-[#14231C]">
                No services available
              </p>
              <p className="mt-2 text-sm text-[#6B7A72]">
                There are currently no active government services available.
              </p>
            </div>
          )}

          {services.length > 0 && (
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {(services as OfflineAwareService[]).map((service) => {
                const isPendingSync = Boolean(service._pendingSync);

                return (
                  <article
                    key={service.id}
                    className="group rounded-xl border border-[#E7E4DC] bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="font-serif text-xl font-semibold text-[#14231C]">
                        {service.name}
                      </h2>

                      {isPendingSync && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#B08D57]/10 px-2.5 py-1 text-xs font-medium text-[#8A6A34]">
                          <CloudOff size={12} />
                          Pending sync
                        </span>
                      )}
                    </div>

                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#6B7A72]">
                      {service.description}
                    </p>

                    <div className="mt-4">
                      <p className="text-xs font-medium uppercase tracking-wide text-[#8A948E]">
                        Processing time
                      </p>
                      <p className="mt-1 text-sm text-[#6B7A72]">
                        {service.processingTime}
                      </p>
                    </div>

                    {isOffline && !isPendingSync && (
                      <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700">
                        <WifiOff size={13} />
                        Available offline
                      </div>
                    )}

                    {isPendingSync ? (
                      <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#8A948E]">
                        Waiting to sync before you can apply
                      </span>
                    ) : (
                      <Link
                        href={`/service/${service.id}/apply`}
                        className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#0F6B4C] hover:underline"
                      >
                        Start application
                        <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}