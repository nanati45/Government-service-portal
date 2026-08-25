"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useUserStore } from "@/services/user/store/user.store";
import DashboardSidebar from "@/components/DashboardSidebar";
import {
  getAllUsers,
  updateUserRole,
} from "@/services/user/api/admin-user.api";
import type { UserRole } from "@/services/user/types/user.types";

export default function AdminUsersPage() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);
  const queryClient = useQueryClient();
  const users = useQuery({
    queryKey: ["admin-users"],
    queryFn: getAllUsers,
    enabled: user?.role === "ADMIN",
  });
  const roleMutation = useMutation({
    mutationFn: ({ id, role }: { id: number; role: UserRole }) =>
      updateUserRole(id, role),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["admin-users"] }),
  });

  useEffect(() => {
    if (user && user.role !== "ADMIN") router.replace("/login");
  }, [router, user]);

  if (!user || user.role !== "ADMIN") {
    return null;
  }

  return (
    <main className="min-h-screen bg-[#FAF9F6] px-4 py-8 sm:px-8">
      <section className="mx-auto max-w-7xl">
        <Link
          href="/dashboard/admin"
          className="inline-flex items-center gap-2 text-sm text-[#0F6B4C]"
        >
          <ArrowLeft size={16} /> Admin dashboard
        </Link>
        <div className="mx-auto flex max-w-7xl gap-0">
          <DashboardSidebar role="ADMIN" active="/dashboard/admin/users" />
          <div className="min-w-0 flex-1 px-4">
            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#B08D57]">
                Administration
              </p>
              <h1 className="mt-2 font-serif text-3xl font-semibold text-[#14231C]">
                Users
              </h1>
              <p className="mt-1 text-sm text-[#6B7A72]">
                View registered citizens and manage access roles.
              </p>
            </div>
            <div className="mt-6 overflow-x-auto rounded-2xl border border-[#E7E4DC] bg-white shadow-sm">
              {users.isLoading ? (
                <div className="flex min-h-48 items-center justify-center">
                  <Loader2 className="animate-spin text-[#0F6B4C]" />
                </div>
              ) : users.isError ? (
                <p className="p-6 text-sm text-red-600">
                  {users.error.message}
                </p>
              ) : (
                <table className="w-full min-w-[650px] text-left text-sm">
                  <thead className="border-b border-[#E7E4DC] bg-[#FAF9F6] text-xs uppercase tracking-wider text-[#6B7A72]">
                    <tr>
                      <th className="px-5 py-4">Name</th>
                      <th className="px-5 py-4">Email</th>
                      <th className="px-5 py-4">Phone</th>
                      <th className="px-5 py-4">Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFEDE6]">
                    {users.data?.map((account) => (
                      <tr key={account.id}>
                        <td className="px-5 py-4 font-semibold text-[#14231C]">
                          {account.fullName}
                        </td>
                        <td className="px-5 py-4 text-[#4B5A52]">
                          {account.email}
                        </td>
                        <td className="px-5 py-4 text-[#6B7A72]">
                          {account.phone || "Not provided"}
                        </td>
                        <td className="px-5 py-4">
                          <select
                            value={account.role}
                            disabled={
                              roleMutation.isPending || account.id === user.id
                            }
                            onChange={(event) =>
                              roleMutation.mutate({
                                id: account.id,
                                role: event.target.value as UserRole,
                              })
                            }
                            className="rounded-lg border border-[#D9D5CA] bg-white px-2 py-2 text-xs font-semibold text-[#14231C]"
                          >
                            <option value="CITIZEN">Citizen</option>
                            <option value="ADMIN">Admin</option>
                          </select>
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
