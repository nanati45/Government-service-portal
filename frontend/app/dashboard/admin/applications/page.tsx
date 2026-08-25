"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Eye, Loader2 } from "lucide-react";

import { useUserStore } from "@/services/user/store/user.store";
import DashboardSidebar from "@/components/DashboardSidebar";

import {
  getAllApplications,
  updateApplicationStatus,
} from "@/services/application/api/admin-application.apis";

import {
  getStatusLabel,
} from "@/services/application/types/application.types";

import type {
  ApplicationStatus,
} from "@/services/application/types/application.types";

const statuses: ApplicationStatus[] = [
  "UNDER_REVIEW",
  "APPROVED",
  "REJECTED",
  "COMPLETED",
];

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
    <main className="min-h-screen bg-[#FAF9F6] px-4 py-8 sm:px-8">
      <section className="mx-auto max-w-7xl">
        {/* Back */}
        <Link
          href="/dashboard/admin"
          className="inline-flex items-center gap-2 text-sm text-[#0F6B4C] hover:underline"
        >
          <ArrowLeft size={16} />
          Admin dashboard
        </Link>

        <div className="mx-auto flex max-w-7xl gap-0">
          {/* Sidebar */}
          <DashboardSidebar
            role="ADMIN"
            active="/dashboard/admin/applications"
          />

          {/* Content */}
          <div className="min-w-0 flex-1 px-4">
            {/* Header */}
            <div className="mt-6 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#B08D57]">
                  Administration
                </p>

                <h1 className="mt-2 font-serif text-3xl font-semibold text-[#14231C]">
                  Applicants
                </h1>

                <p className="mt-1 text-sm text-[#6B7A72]">
                  Review resident ID applications and update their status.
                </p>
              </div>

              <span className="rounded-full bg-[#0F6B4C]/10 px-3 py-1 text-sm font-semibold text-[#0F6B4C]">
                {applications.data?.length ?? 0} total
              </span>
            </div>

            {/* Table */}
            <div className="mt-6 overflow-x-auto rounded-2xl border border-[#E7E4DC] bg-white shadow-sm">
              {/* Loading */}
              {applications.isLoading ? (
                <div className="flex min-h-48 items-center justify-center">
                  <Loader2
                    className="animate-spin text-[#0F6B4C]"
                    size={28}
                  />
                </div>
              ) : applications.isError ? (
                /* Error */
                <p className="p-6 text-sm text-red-600">
                  {applications.error.message}
                </p>
              ) : applications.data?.length === 0 ? (
                /* Empty */
                <p className="p-8 text-sm text-[#6B7A72]">
                  No applications have been submitted.
                </p>
              ) : (
                /* Applications */
                <table className="w-full min-w-[950px] text-left text-sm">
                  <thead className="border-b border-[#E7E4DC] bg-[#FAF9F6] text-xs uppercase tracking-wider text-[#6B7A72]">
                    <tr>
                      <th className="px-5 py-4">
                        Applicant
                      </th>

                      <th className="px-5 py-4">
                        Service
                      </th>

                      <th className="px-5 py-4">
                        Reference
                      </th>

                      <th className="px-5 py-4">
                        Submitted
                      </th>

                      <th className="px-5 py-4">
                        Status
                      </th>

                      <th className="px-5 py-4 text-right">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#EFEDE6]">
                    {applications.data?.map((application) => (
                      <tr
                        key={application.id}
                        className="hover:bg-[#FAF9F6]"
                      >
                        {/* Applicant */}
                        <td className="px-5 py-4">
                          <p className="font-semibold text-[#14231C]">
                            {application.fullName}
                          </p>

                          <p className="text-xs text-[#6B7A72]">
                            {application.applicantEmail}
                          </p>
                        </td>

                        {/* Service */}
                        <td className="px-5 py-4 text-[#4B5A52]">
                          {application.serviceName}
                        </td>

                        {/* Reference */}
                        <td className="px-5 py-4 font-mono text-xs text-[#0F6B4C]">
                          {application.referenceNumber}
                        </td>

                        {/* Submitted */}
                        <td className="px-5 py-4 text-[#6B7A72]">
                          {new Date(
                            application.submittedAt
                          ).toLocaleDateString()}
                        </td>

                        {/* Status */}
                        <td className="px-5 py-4">
                          <select
                            value={application.status}
                            disabled={statusMutation.isPending}
                            onClick={(event) => {
                              // Prevent row/button click propagation
                              event.stopPropagation();
                            }}
                            onChange={(event) => {
                              event.stopPropagation();

                              statusMutation.mutate({
                                id: application.id,
                                status:
                                  event.target.value as ApplicationStatus,
                              });
                            }}
                            className="rounded-lg border border-[#D9D5CA] bg-white px-3 py-2 text-xs font-semibold text-[#14231C] outline-none focus:border-[#0F6B4C] focus:ring-2 focus:ring-[#0F6B4C]/10"
                          >
                            {statuses.map((status) => (
                              <option
                                key={status}
                                value={status}
                              >
                                {getStatusLabel(status)}
                              </option>
                            ))}
                          </select>
                        </td>

                        {/* Review button */}
                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              router.push(
                                `/dashboard/admin/applications/${application.id}`
                              )
                            }
                            className="inline-flex items-center gap-2 rounded-lg bg-[#0F6B4C] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#0B563D]"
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
          </div>
        </div>
      </section>
    </main>
  );
}