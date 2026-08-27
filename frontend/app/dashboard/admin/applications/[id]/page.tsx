"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { useUserStore } from "@/services/user/store/user.store";
import { useQuery } from "@tanstack/react-query";
import { getApplicationById } from "@/services/application/api/admin-application.apis";

const C = {
  ink: "#111827",
  muted: "#6B7280",
  line: "#F3F4F6",
  emerald: "#16A34A",
  emeraldDark: "#15803D",
  emeraldLight: "#F0FDF4",
  gold: "#D97706",
  bg: "#F9FAFB",
};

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
    if (user && user.role !== "ADMIN") {
      router.replace("/login");
    }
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
        "Date of birth": application.dateOfBirth || "Not provided",
        Gender: application.gender || "Not provided",
        "National ID": application.nationalId || "Not provided",
        Phone: application.phone || "Not provided",
        Address: application.address || "Not provided",
        Documents: application.documentUrls || "No documents listed",
        Message: application.message || "No message",
        Submitted: new Date(application.submittedAt).toLocaleString(),
      }
    : null;

  return (
    <>
      {/* Page Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <p
            className="text-xs font-semibold uppercase tracking-widest"
            style={{ color: C.gold }}
          >
            Application review
          </p>
          <h1 className="mt-2 text-3xl font-bold" style={{ color: C.ink }}>
            {application?.referenceNumber || "Loading..."}
          </h1>
          <p className="mt-1 text-sm" style={{ color: C.muted }}>
            Complete information submitted by the applicant.
          </p>
        </div>
        <Link
          href="/dashboard/admin/applications"
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-[#F9FAFB]"
          style={{
            border: `1px solid ${C.line}`,
            color: "#4B5A52",
          }}
        >
          ← Back to applicants
        </Link>
      </div>

      {/* Content */}
      {query.isLoading ? (
        <div className="mt-10 flex items-center justify-center">
          <Loader2
            className="animate-spin"
            size={32}
            style={{ color: C.emerald }}
          />
        </div>
      ) : query.error ? (
        <div className="mt-8 rounded-xl border border-red-100 bg-red-50 p-5 text-red-700">
          <p className="text-sm font-medium">Failed to load application</p>
          <p className="mt-1 text-xs text-red-600/80">{query.error.message}</p>
        </div>
      ) : details ? (
        <div
          className="mt-6 grid gap-4 rounded-2xl bg-white p-6 shadow-sm sm:grid-cols-2"
          style={{ border: `1px solid ${C.line}` }}
        >
          {Object.entries(details).map(([label, value]) => (
            <div
              key={label}
              className="rounded-xl px-4 py-3"
              style={{ backgroundColor: C.bg }}
            >
              <p className="text-xs font-medium uppercase tracking-wider" style={{ color: C.muted }}>
                {label}
              </p>
              <p
                className="mt-1 break-words font-semibold"
                style={{ color: C.ink }}
              >
                {typeof value === "string" || typeof value === "number" ? value : "N/A"}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-8 text-center" style={{ color: C.muted }}>
          <p>Application not found.</p>
        </div>
      )}
    </>
  );
}