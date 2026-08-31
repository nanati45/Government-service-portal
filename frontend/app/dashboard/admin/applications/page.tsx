"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, Loader2, FileText, Download, Search, X } from "lucide-react";

import { useUserStore } from "@/services/user/store/user.store";
import {
  getAllApplications,
  updateApplicationStatus,
} from "@/services/application/api/admin-application.apis";
import {
  getStatusLabel,
  hasDocuments,
  getDocumentCount,
  openDocument,
  type ApplicationStatus,
  type Application,
  type Document,
} from "@/services/application/types/application.types";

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
  blue: "#3B82F6",
  blueLight: "#EFF6FF",
  red: "#EF4444",
  redLight: "#FEF2F2",
};

export default function AdminApplicationsPage() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [showDocumentModal, setShowDocumentModal] = useState(false);

  const applications = useQuery({
    queryKey: ["admin-applications"],
    queryFn: getAllApplications,
    enabled: user?.role === "ADMIN",
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: ApplicationStatus }) =>
      updateApplicationStatus(id, status),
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

  const filteredApplications = applications.data?.filter((app: Application) => {
    const matchesSearch =
      app.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.applicantEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.referenceNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.serviceName?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = selectedStatus === "ALL" || app.status === selectedStatus;

    return matchesSearch && matchesStatus;
  }) || [];

  const uniqueStatuses = [
    ...new Set(applications.data?.map((app: Application) => app.status) || []),
  ];

  const getStatusBadgeColor = (status: ApplicationStatus): string => {
    const colors: Record<ApplicationStatus, string> = {
      PENDING: "bg-yellow-100 text-yellow-800",
      UNDER_REVIEW: "bg-blue-100 text-blue-800",
      APPROVED: "bg-green-100 text-green-800",
      REJECTED: "bg-red-100 text-red-800",
      COMPLETED: "bg-purple-100 text-purple-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const handleViewDocuments = (application: Application) => {
    setSelectedApplication(application);
    setShowDocumentModal(true);
  };

  return (
    <>
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: C.gold }}>
            Administration
          </p>
          <h1 className="mt-2 text-3xl font-bold" style={{ color: C.ink }}>
            Applications
          </h1>
          <p className="mt-1 text-sm" style={{ color: C.muted }}>
            Review and manage all applications
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span
            className="rounded-full px-3 py-1 text-sm font-semibold"
            style={{
              backgroundColor: C.emeraldLight,
              color: C.emerald,
            }}
          >
            {applications.data?.length ?? 0} total
          </span>
          <span
            className="rounded-full px-3 py-1 text-sm font-semibold"
            style={{
              backgroundColor: C.blueLight,
              color: C.blue,
            }}
          >
            📄 {applications.data?.filter((app: Application) => hasDocuments(app)).length ?? 0} with docs
          </span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search by name, email, reference..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            style={{ borderColor: C.line }}
          />
        </div>
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="px-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          style={{ borderColor: C.line }}
        >
          <option value="ALL">All Statuses</option>
          {uniqueStatuses.map((status) => (
            <option key={status} value={status}>
              {getStatusLabel(status as ApplicationStatus)}
            </option>
          ))}
        </select>
        {(searchTerm || selectedStatus !== "ALL") && (
          <button
            onClick={() => {
              setSearchTerm("");
              setSelectedStatus("ALL");
            }}
            className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1"
          >
            <X size={16} /> Clear filters
          </button>
        )}
      </div>

      <div
        className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-sm"
        style={{ border: `1px solid ${C.line}` }}
      >
        {applications.isLoading ? (
          <div className="flex min-h-48 items-center justify-center">
            <Loader2 className="animate-spin" size={28} style={{ color: C.emerald }} />
          </div>
        ) : applications.isError ? (
          <p className="p-6 text-sm text-red-600">{applications.error.message}</p>
        ) : filteredApplications.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm" style={{ color: C.muted }}>
              {searchTerm || selectedStatus !== "ALL"
                ? "No applications match your filters."
                : "No applications have been submitted."}
            </p>
          </div>
        ) : (
          <table className="w-full min-w-[1100px] text-left text-sm">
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
                <th className="px-5 py-4">Documents</th>
                <th className="px-5 py-4">Submitted</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: C.line }}>
              {filteredApplications.map((application: Application) => (
                <tr key={application.id} className="hover:bg-[#F9FAFB]">
                  <td className="px-5 py-4">
                    <p className="font-semibold" style={{ color: C.ink }}>
                      {application.fullName || "N/A"}
                    </p>
                    <p className="text-xs" style={{ color: C.muted }}>
                      {application.applicantEmail}
                    </p>
                  </td>
                  <td className="px-5 py-4" style={{ color: "#374151" }}>
                    {application.serviceName}
                  </td>
                  <td className="px-5 py-4 font-mono text-xs" style={{ color: C.emerald }}>
                    {application.referenceNumber}
                  </td>
                  <td className="px-5 py-4">
                    {hasDocuments(application) ? (
                      <button
                        onClick={() => handleViewDocuments(application)}
                        className="flex items-center gap-1 text-xs font-medium hover:underline"
                        style={{ color: C.blue }}
                      >
                        <FileText size={14} />
                        {getDocumentCount(application)} file(s)
                      </button>
                    ) : (
                      <span className="text-xs" style={{ color: C.muted }}>
                        No documents
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4" style={{ color: C.muted }}>
                    {new Date(application.submittedAt).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadgeColor(
                        application.status
                      )}`}
                    >
                      {getStatusLabel(application.status)}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {hasDocuments(application) && (
                        <button
                          type="button"
                          onClick={() => handleViewDocuments(application)}
                          className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold transition"
                          style={{ backgroundColor: C.blueLight, color: C.blue }}
                        >
                          <FileText size={14} />
                          Docs
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          router.push(`/dashboard/admin/applications/${application.id}`)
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
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showDocumentModal && selectedApplication && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          onClick={() => setShowDocumentModal(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[80vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-6 border-b" style={{ borderColor: C.line }}>
              <div>
                <h3 className="text-lg font-bold" style={{ color: C.ink }}>
                  Documents
                </h3>
                <p className="text-sm" style={{ color: C.muted }}>
                  {selectedApplication.referenceNumber} - {selectedApplication.fullName}
                </p>
              </div>
              <button
                onClick={() => setShowDocumentModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              {selectedApplication.documents && selectedApplication.documents.length > 0 ? (
                <div className="space-y-3">
                  {selectedApplication.documents.map((doc: Document) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between p-4 rounded-lg border"
                      style={{ borderColor: C.line }}
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg" style={{ backgroundColor: C.emeraldLight }}>
                          <FileText size={20} style={{ color: C.emerald }} />
                        </div>
                        <div>
                          <p className="font-medium text-sm" style={{ color: C.ink }}>
                            {doc.fileName}
                          </p>
                          <p className="text-xs" style={{ color: C.muted }}>
                            {doc.contentType}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => openDocument(doc)}
                        className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition"
                        style={{ backgroundColor: C.blueLight, color: C.blue }}
                      >
                        <Download size={16} />
                        View
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center py-8" style={{ color: C.muted }}>
                  No documents available
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}