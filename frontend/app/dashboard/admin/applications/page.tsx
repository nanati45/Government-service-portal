"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, Loader2 } from "lucide-react";

import { useUserStore } from "@/services/user/store/user.store";
import {
  getAllApplications,
  updateApplicationStatus,
} from "@/services/application/api/admin-application.apis";
import { getStatusLabel } from "@/services/application/types/application.types";
import type { ApplicationStatus } from "@/services/application/types/application.types";

const statuses: ApplicationStatus[] = [
  "UNDER_REVIEW",
  "APPROVED",
  "REJECTED",
  "COMPLETED",
];

const C = {
  ink: "#111827",
  muted: "#6B7280",
  line: "#F3F4F6",
  emerald: "#16A34A",
  emeraldDark: "#15803D",
  emeraldLight: "#F0FDF4",
  gold: "#D97706",
};

export default function AdminApplicationsPage() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);
  const queryClient = useQueryClient();

  const applications = useQuery({
    queryKey: ["admin-applications"],
    queryFn: getAllApplications,
    enabled: user?.role === "ADMIN",
  });

  const statusMutation = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: number;
      status: ApplicationStatus;
    }) => updateApplicationStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["admin-applications"],
      });
    },
  });

  useEffect(() => {
    if (user && user.role !== "ADMIN") {
      router.replace("/login");
    }
  }, [router, user]);

  if (!user || user.role !== "ADMIN") {
    return null;
  }

  return (
    <>
      {/* Page Header */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <p
            className="text-xs font-semibold uppercase tracking-widest"
            style={{ color: C.gold }}
          >
            Administration
          </p>
          <h1 className="mt-2 text-3xl font-bold" style={{ color: C.ink }}>
            Applicants
          </h1>
          <p className="mt-1 text-sm" style={{ color: C.muted }}>
            Review resident ID applications and update their status.
          </p>
        </div>
        <span
          className="rounded-full px-3 py-1 text-sm font-semibold"
          style={{
            backgroundColor: C.emeraldLight,
            color: C.emerald,
          }}
        >
          {applications.data?.length ?? 0} total
        </span>
      </div>

      {/* Applications Table */}
      <div
        className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-sm"
        style={{ border: `1px solid ${C.line}` }}
      >
        {applications.isLoading ? (
          <div className="flex min-h-48 items-center justify-center">
            <Loader2
              className="animate-spin"
              size={28}
              style={{ color: C.emerald }}
            />
          </div>
        ) : applications.isError ? (
          <p className="p-6 text-sm text-red-600">
            {applications.error.message}
          </p>
        ) : applications.data?.length === 0 ? (
          <p className="p-8 text-sm" style={{ color: C.muted }}>
            No applications have been submitted.
          </p>
        ) : (
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead
              className="border-b text-xs uppercase tracking-wider"
              style={{
                borderColor: C.line,
                backgroundColor: C.line,
                color: C.muted,
              }}
            >
              <tr>
                <th className="px-5 py-4">Applicant</th>
                <th className="px-5 py-4">Service</th>
                <th className="px-5 py-4">Reference</th>
                <th className="px-5 py-4">Submitted</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: C.line }}>
              {applications.data?.map((application) => (
                <tr key={application.id} className="hover:bg-[#F9FAFB]">
                  <td className="px-5 py-4">
                    <p className="font-semibold" style={{ color: C.ink }}>
                      {application.fullName}
                    </p>
                    <p className="text-xs" style={{ color: C.muted }}>
                      {application.applicantEmail}
                    </p>
                  </td>
                  <td className="px-5 py-4" style={{ color: "#374151" }}>
                    {application.serviceName}
                  </td>
                  <td
                    className="px-5 py-4 font-mono text-xs"
                    style={{ color: C.emerald }}
                  >
                    {application.referenceNumber}
                  </td>
                  <td className="px-5 py-4" style={{ color: C.muted }}>
                    {new Date(application.submittedAt).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-4">
                    <select
                      value={application.status}
                      disabled={statusMutation.isPending}
                      onClick={(event) => event.stopPropagation()}
                      onChange={(event) => {
                        event.stopPropagation();
                        statusMutation.mutate({
                          id: application.id,
                          status: event.target.value as ApplicationStatus,
                        });
                      }}
                      className="rounded-lg border px-3 py-2 text-xs font-semibold outline-none"
                      style={{
                        borderColor: "#E5E7EB",
                        backgroundColor: "white",
                        color: C.ink,
                      }}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = C.emerald;
                        e.currentTarget.style.boxShadow = `0 0 0 2px ${C.emeraldLight}`;
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = "#E5E7EB";
                        e.currentTarget.style.boxShadow = "none";
                      }}
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {getStatusLabel(status)}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        router.push(
                          `/dashboard/admin/applications/${application.id}`
                        )
                      }
                      className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-white transition"
                      style={{ backgroundColor: C.emerald }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.backgroundColor = C.emeraldDark)
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.backgroundColor = C.emerald)
                      }
                    >
                      <Eye size={15} />
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}