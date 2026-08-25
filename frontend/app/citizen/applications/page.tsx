"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import DashboardSidebar from "@/components/DashboardSidebar";
import { useApplications } from "@/services/application/hooks/useApplications";
import { getStatusLabel } from "@/services/application/types/application.types";

export default function CitizenApplicationsPage() {
  const router = useRouter();
  const query = useApplications();

  return (
    <main className="min-h-screen bg-[#FAF9F6] px-4 py-8 sm:px-8">
      <section className="mx-auto flex max-w-7xl gap-0">
        <DashboardSidebar role="CITIZEN" active="/citizen/applications" />
        <div className="min-w-0 flex-1 px-4 sm:px-8">
          <Link href="/dashboard/citizen" className="text-sm text-[#0F6B4C]">
            Back to dashboard
          </Link>
          <p className="mt-8 text-xs font-semibold uppercase tracking-widest text-[#B08D57]">
            Citizen portal
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#14231C]">
            My applications
          </h1>
          <p className="mt-1 text-sm text-[#6B7A72]">
            Review your submitted applications.
          </p>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-[#E7E4DC] bg-white shadow-sm">
            {query.isLoading ? (
              <div className="flex min-h-48 items-center justify-center">
                <Loader2 className="animate-spin text-[#0F6B4C]" />
              </div>
            ) : query.error ? (
              <p className="p-6 text-sm text-red-600">{query.error.message}</p>
            ) : query.applications.length === 0 ? (
              <p className="p-8 text-sm text-[#6B7A72]">
                You have not submitted an application yet.
              </p>
            ) : (
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-[#E7E4DC] bg-[#FAF9F6] text-xs uppercase tracking-wider text-[#6B7A72]">
                  <tr>
                    <th className="px-5 py-4">Service</th>
                    <th className="px-5 py-4">Reference</th>
                    <th className="px-5 py-4">Submitted</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEDE6]">
                  {query.applications.map((application) => (
                    <tr key={application.id}>
                      <td className="px-5 py-4 font-semibold text-[#14231C]">
                        {application.serviceName}
                      </td>
                      <td className="px-5 py-4 font-mono text-xs text-[#0F6B4C]">
                        {application.referenceNumber}
                      </td>
                      <td className="px-5 py-4 text-[#6B7A72]">
                        {new Date(application.submittedAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-4 text-[#4B5A52]">
                        {getStatusLabel(application.status)}
                      </td>
                      <td className="px-5 py-4">
                        <button
                          onClick={() =>
                            router.push(
                              `/citizen/applications/${application.id}`,
                            )
                          }
                          className="font-semibold text-[#0F6B4C]"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
