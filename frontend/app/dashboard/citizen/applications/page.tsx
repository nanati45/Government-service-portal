"use client";

import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useApplications } from "@/services/application/hooks/useApplications";
import { getStatusLabel } from "@/services/application/types/application.types";

const C = {
  ink: "#111827",
  muted: "#6B7280",
  faint: "#9CA3AF",
  line: "#F3F4F6",
  emerald: "#16A34A",
  emeraldDark: "#15803D",
  emeraldLight: "#F0FDF4",
  gold: "#D97706",
  red: "#DC2626",
  bg: "#F9FAFB",
};

export default function CitizenApplicationsPage() {
  const router = useRouter();
  const query = useApplications();

  return (
    <>
      {/* Page Header */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <p
            className="text-xs font-semibold uppercase tracking-widest"
            style={{ color: C.gold }}
          >
            Citizen portal
          </p>
          <h1 className="mt-2 text-3xl font-bold" style={{ color: C.ink }}>
            My applications
          </h1>
          <p className="mt-1 text-sm" style={{ color: C.muted }}>
            Review your submitted applications.
          </p>
        </div>
        <span
          className="rounded-full px-3 py-1 text-sm font-semibold"
          style={{
            backgroundColor: C.emeraldLight,
            color: C.emerald,
          }}
        >
          {query.applications.length} total
        </span>
      </div>

      {/* Applications Table */}
      <div
        className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-sm"
        style={{ border: `1px solid ${C.line}` }}
      >
        {query.isLoading ? (
          <div className="flex min-h-48 items-center justify-center">
            <Loader2
              className="animate-spin"
              size={28}
              style={{ color: C.emerald }}
            />
          </div>
        ) : query.error ? (
          <p className="p-6 text-sm" style={{ color: C.red }}>
            {query.error.message}
          </p>
        ) : query.applications.length === 0 ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center px-6 text-center">
            <div
              className="flex h-16 w-16 items-center justify-center rounded-full"
              style={{ backgroundColor: C.emeraldLight, color: C.emerald }}
            >
              <svg
                className="h-8 w-8"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <h3 className="mt-4 text-lg font-semibold" style={{ color: C.ink }}>
              No applications yet
            </h3>
            <p className="mt-1 text-sm" style={{ color: C.muted }}>
              You have not submitted an application yet.
            </p>
            <button
              onClick={() => router.push("/dashboard/citizen/services")}
              className="mt-4 rounded-lg px-4 py-2 text-sm font-semibold text-white transition"
              style={{ backgroundColor: C.emerald }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = C.emeraldDark;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = C.emerald;
              }}
            >
              Browse Services
            </button>
          </div>
        ) : (
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead
              className="border-b text-xs uppercase tracking-wider"
              style={{
                borderColor: C.line,
                backgroundColor: C.bg,
                color: C.muted,
              }}
            >
              <tr>
                <th className="px-5 py-4">Service</th>
                <th className="px-5 py-4">Reference</th>
                <th className="px-5 py-4">Submitted</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: C.line }}>
              {query.applications.map((application) => (
                <tr
                  key={application.id}
                  className="transition hover:bg-[#F9FAFB]"
                >
                  <td
                    className="px-5 py-4 font-semibold"
                    style={{ color: C.ink }}
                  >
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
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
                      style={{
                        backgroundColor: C.emeraldLight,
                        color: C.emerald,
                      }}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: C.emerald }}
                      />
                      {getStatusLabel(application.status)}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() =>
                        router.push(
                          `/dashboard/citizen/applications/${application.id}`,
                        )
                      }
                      className="rounded-lg px-4 py-2 text-sm font-semibold transition"
                      style={{
                        backgroundColor: C.emeraldLight,
                        color: C.emerald,
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = C.emerald;
                        e.currentTarget.style.color = "white";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = C.emeraldLight;
                        e.currentTarget.style.color = C.emerald;
                      }}
                    >
                      View Details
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