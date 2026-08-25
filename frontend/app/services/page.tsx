"use client";

import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import { useGetActiveGovernmentServices } from "@/services/government-service/hooks/useGovernmentServices";
import DashboardSidebar from "@/components/DashboardSidebar";

export default function ServicesPage() {
  const {
    data: services = [],
    isLoading,
    isError,
  } = useGetActiveGovernmentServices();

  return (
    <main className="min-h-screen bg-[#FAF9F6] px-4 py-10 sm:px-8">
      <section className="mx-auto flex max-w-7xl gap-0">
        <DashboardSidebar role="CITIZEN" active="/services" />
        <div className="min-w-0 flex-1 px-4 sm:px-8">
          <Link href="/dashboard/citizen" className="text-sm text-[#0F6B4C]">
            Back to dashboard
          </Link>
          <p className="mt-8 text-xs font-semibold uppercase tracking-widest text-[#B08D57]">
            Government services
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#14231C]">
            Choose a service
          </h1>
          {isLoading && (
            <Loader2 className="mt-10 animate-spin text-[#0F6B4C]" />
          )}
          {isError && (
            <p className="mt-8 text-sm text-red-600">
              Unable to load services.
            </p>
          )}
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {services.map((service) => (
              <article
                key={service.id}
                className="rounded-xl border border-[#E7E4DC] bg-white p-6 shadow-sm"
              >
                <h2 className="font-serif text-xl font-semibold text-[#14231C]">
                  {service.name}
                </h2>
                <p className="mt-2 text-sm text-[#6B7A72]">
                  {service.description}
                </p>
                <p className="mt-4 text-xs text-[#6B7A72]">
                  Processing time: {service.processingTime}
                </p>
                <Link
                  href={`/service/${service.id}/apply`}
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#0F6B4C]"
                >
                  Start application <ArrowRight size={16} />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
