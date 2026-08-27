"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Loader2,
  RefreshCw,
  WifiOff,
} from "lucide-react";
import {
  useGetActiveGovernmentServices,
} from "@/services/government-service/hooks/useGovernmentServices";
import DashboardSidebar from "@/components/DashboardSidebar";

export default function ServicesPage() {
  const {
    data: services = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetActiveGovernmentServices();

  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsOnline(navigator.onLine);

    const handleOnline = () => {
      setIsOnline(true);
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    if (!isOnline) {
      return;
    }

    refetch();
  }, [isOnline, refetch]);

  const showInitialLoading =
    isOnline &&
    isLoading &&
    services.length === 0;

  const showOfflineEmpty =
    !isOnline &&
    services.length === 0;

  return (
    <main className="min-h-screen bg-[#FAF9F6] px-4 py-10 sm:px-8">
      <section className="mx-auto flex max-w-7xl gap-0">
        <DashboardSidebar
          role="CITIZEN"
          active="/services"
        />

        <div className="min-w-0 flex-1 px-4 sm:px-8">
          <Link
            href="/dashboard/citizen"
            className="inline-flex items-center text-sm text-[#0F6B4C] hover:underline"
          >
            Back to dashboard
          </Link>

          <div className="mt-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#B08D57]">
              Government services
            </p>

            <h1 className="mt-2 font-serif text-3xl font-semibold text-[#14231C]">
              Choose a service
            </h1>

            <p className="mt-2 max-w-2xl text-sm text-[#6B7A72]">
              Browse available government services and
              start your application.
            </p>
          </div>

          {!isOnline ? (
            <div className="mt-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-700">
                <WifiOff size={17} />
              </div>

              <div>
                <p className="text-sm font-semibold text-red-900">
                  You are offline
                </p>

                <p className="text-xs text-red-800">
                  Showing government services saved on
                  this device.
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-6 flex items-center gap-2">
              <span
                title="Connected"
                aria-label="Connected"
                className="h-3 w-3 rounded-full bg-[#0F6B4C] shadow-[0_0_0_4px_rgba(15,107,76,0.12)]"
              />

              {isFetching && !isLoading && (
                <Loader2
                  size={14}
                  className="animate-spin text-[#0F6B4C]"
                />
              )}
            </div>
          )}

          {showInitialLoading && (
            <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-[#E7E4DC] bg-white px-6 py-14 text-center">
              <Loader2
                size={30}
                className="animate-spin text-[#0F6B4C]"
              />

              <p className="mt-4 text-sm font-medium text-[#14231C]">
                Loading government services...
              </p>

              <p className="mt-1 text-xs text-[#6B7A72]">
                Please wait while we load the available
                services.
              </p>
            </div>
          )}

          {showOfflineEmpty && (
            <div className="mt-10 rounded-2xl border border-red-200 bg-white p-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-700">
                <WifiOff size={22} />
              </div>

              <h2 className="mt-4 font-serif text-xl font-semibold text-[#14231C]">
                No services available offline
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#6B7A72]">
                You have not loaded any government services
                on this device yet. Connect to the internet
                once to download the service catalog.
              </p>

              <button
                type="button"
                onClick={() => {
                  if (navigator.onLine) {
                    refetch();
                  }
                }}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#0F6B4C] px-4 py-2.5 text-sm font-semibold text-white"
              >
                <RefreshCw size={16} />
                Try again
              </button>
            </div>
          )}

          {isError &&
            isOnline &&
            services.length === 0 && (
              <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-4">
                <p className="text-sm font-semibold text-red-800">
                  Unable to load services.
                </p>

                <p className="mt-1 text-xs text-red-700">
                  Please check your connection and try
                  again.
                </p>

                <button
                  type="button"
                  onClick={() => refetch()}
                  className="mt-3 inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700"
                >
                  <RefreshCw size={14} />
                  Try again
                </button>
              </div>
            )}

          {services.length > 0 && (
            <>
              {!isOnline && (
                <div className="mt-6 flex items-center gap-2 text-xs text-[#6B7A72]">
                  <span className="h-2 w-2 rounded-full bg-red-500" />

                  <span>
                    {services.length} service
                    {services.length === 1 ? "" : "s"}{" "}
                    available offline
                  </span>
                </div>
              )}

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {services.map((service) => (
                  <article
                    key={service.id}
                    className="group rounded-2xl border border-[#E7E4DC] bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h2 className="font-serif text-xl font-semibold text-[#14231C]">
                          {service.name}
                        </h2>

                        <div className="mt-2 h-0.5 w-10 rounded-full bg-[#B08D57]" />
                      </div>

                      {!isOnline && (
                        <span className="shrink-0 rounded-full bg-red-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-red-700">
                          Offline
                        </span>
                      )}
                    </div>

                    <p className="mt-4 line-clamp-3 text-sm leading-6 text-[#6B7A72]">
                      {service.description}
                    </p>

                    <div className="mt-5 border-t border-[#E7E4DC] pt-4">
                      <p className="text-xs text-[#6B7A72]">
                        Processing time
                      </p>

                      <p className="mt-1 text-sm font-medium text-[#14231C]">
                        {service.processingTime}
                      </p>
                    </div>

                    <Link
                      href={`/service/${service.id}/apply`}
                      className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#0F6B4C] hover:gap-3"
                    >
                      Start application
                      <ArrowRight size={16} />
                    </Link>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}