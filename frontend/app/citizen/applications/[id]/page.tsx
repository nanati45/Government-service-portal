"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import DashboardSidebar from "@/components/DashboardSidebar";
import { useMyApplication } from "@/services/application/hooks/useApplications";

export default function CitizenApplicationDetailPage() {
  const params = useParams<{ id: string }>();
  const query = useMyApplication(Number(params.id));
  const application = query.data;

  return (
    <main className="min-h-screen bg-[#FAF9F6] px-4 py-8 sm:px-8">
      <section className="mx-auto flex max-w-7xl gap-0">
        <DashboardSidebar role="CITIZEN" active="/citizen/applications" />
        <div className="min-w-0 flex-1 px-4 sm:px-8">
          <Link href="/citizen/applications" className="text-sm text-[#0F6B4C]">
            Back to applications
          </Link>
          {query.isLoading ? (
            <Loader2 className="mt-10 animate-spin text-[#0F6B4C]" />
          ) : query.error ? (
            <p className="mt-8 text-sm text-red-600">{query.error.message}</p>
          ) : application ? (
            <>
              <h1 className="mt-8 font-serif text-3xl font-semibold text-[#14231C]">
                Application details
              </h1>
              <p className="mt-1 font-mono text-sm text-[#0F6B4C]">
                {application.referenceNumber}
              </p>
              <div className="mt-6 grid gap-3 rounded-2xl border border-[#E7E4DC] bg-white p-6 text-sm sm:grid-cols-2">
                {Object.entries({
                  Service: application.serviceName,
                  Status: application.status,
                  "Full name": application.fullName,
                  "Date of birth": application.dateOfBirth,
                  Gender: application.gender,
                  "National ID": application.nationalId,
                  Phone: application.phone,
                  Address: application.address,
                  Documents: application.documentUrls,
                  Message: application.message || "Not provided",
                }).map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-lg bg-[#FAF9F6] px-4 py-3"
                  >
                    <p className="text-xs text-[#6B7A72]">{label}</p>
                    <p className="mt-1 font-semibold text-[#14231C]">{value}</p>
                  </div>
                ))}
              </div>
            </>
          ) : null}
        </div>
      </section>
    </main>
  );
}
