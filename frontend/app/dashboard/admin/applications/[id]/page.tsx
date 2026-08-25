"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import DashboardSidebar from "@/components/DashboardSidebar";
import { useUserStore } from "@/services/user/store/user.store";
import { useQuery } from "@tanstack/react-query";
import { getApplicationById } from "@/services/application/api/admin-application.apis";

export default function AdminApplicationDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const user = useUserStore((state) => state.user);
  const query = useQuery({
    queryKey: ["admin-application", params.id],
    queryFn: () => getApplicationById(Number(params.id)),
    enabled: user?.role === "ADMIN",
  });

  useEffect(() => {
    if (user && user.role !== "ADMIN") router.replace("/login");
  }, [router, user]);

  if (!user || user.role !== "ADMIN") return null;
  const application = query.data;
  const details = application
    ? {
        Applicant: application.fullName,
        Email: application.applicantEmail || "Not provided",
        Service: application.serviceName,
        "Reference number": application.referenceNumber,
        Status: application.status,
        "Date of birth": application.dateOfBirth,
        Gender: application.gender,
        "National ID": application.nationalId,
        Phone: application.phone,
        Address: application.address,
        Documents: application.documentUrls || "No documents listed",
        Message: application.message || "No message",
        Submitted: new Date(application.submittedAt).toLocaleString(),
      }
    : null;

  return (
    <main className="min-h-screen bg-[#FAF9F6] px-4 py-8 sm:px-8">
      <section className="mx-auto flex max-w-7xl gap-0">
        <DashboardSidebar role="ADMIN" active="/dashboard/admin/applications" />
        <div className="min-w-0 flex-1 px-4 sm:px-8">
          <Link
            href="/dashboard/admin/applications"
            className="text-sm text-[#0F6B4C]"
          >
            Back to applicants
          </Link>
          {query.isLoading ? (
            <Loader2 className="mt-10 animate-spin text-[#0F6B4C]" />
          ) : query.error ? (
            <p className="mt-8 text-sm text-red-600">{query.error.message}</p>
          ) : details ? (
            <>
              <p className="mt-8 text-xs font-semibold uppercase tracking-widest text-[#B08D57]">
                Application review
              </p>
              <h1 className="mt-2 font-serif text-3xl font-semibold text-[#14231C]">
                {application?.referenceNumber}
              </h1>
              <p className="mt-1 text-sm text-[#6B7A72]">
                Complete information submitted by the applicant.
              </p>
              <div className="mt-6 grid gap-3 rounded-2xl border border-[#E7E4DC] bg-white p-6 text-sm sm:grid-cols-2">
                {Object.entries(details).map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-lg bg-[#FAF9F6] px-4 py-3"
                  >
                    <p className="text-xs text-[#6B7A72]">{label}</p>
                    <p className="mt-1 break-words font-semibold text-[#14231C]">
                      {value}
                    </p>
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
