"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Loader2,
  Trash2,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { useUserStore } from "@/services/user/store/user.store";
import { useAdminUserStore } from "@/services/user/store/admin-user.store";
import {
  useAdminUsers,
  useDeleteAdminUser,
  useUpdateUserRole,
  useSearchAdminUser,
  useAdminUsersByRole,
  useAdminUserExists,
} from "@/services/user/hooks/useAdminUsers";
import type { UserRole } from "@/services/user/types/user.types";

interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  userName: string;
  isDeleting: boolean;
}

const C = {
  ink: "#111827",
  muted: "#6B7280",
  line: "#F3F4F6",
  emerald: "#16A34A",
  emeraldDark: "#15803D",
  emeraldLight: "#F0FDF4",
  gold: "#D97706",
  bg: "#F9FAFB",
  red: "#DC2626",
  redLight: "#FEF2F2",
};

function DeleteConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  userName,
  isDeleting,
}: DeleteModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full" style={{ backgroundColor: C.redLight }}>
            <Trash2 className="h-6 w-6" style={{ color: C.red }} />
          </div>

          <div>
            <h3 className="text-lg font-semibold" style={{ color: C.ink }}>
              Delete User
            </h3>
            <p className="text-sm" style={{ color: C.muted }}>
              Are you sure you want to delete <strong>{userName}</strong>?
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-lg p-3" style={{ backgroundColor: C.redLight }}>
          <p className="text-sm" style={{ color: C.red }}>
            ⚠️ This action cannot be undone. All user data will be permanently
            removed.
          </p>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="rounded-lg border px-4 py-2 text-sm font-semibold transition disabled:opacity-50"
            style={{
              borderColor: "#E5E7EB",
              color: C.muted,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = C.bg;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
            }}
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white transition disabled:opacity-50"
            style={{ backgroundColor: C.red }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#B91C1C";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = C.red;
            }}
          >
            {isDeleting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 size={16} />
                Delete User
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

interface ErrorDisplayProps {
  error: Error | null;
  onRetry?: () => void;
  message?: string;
}

function ErrorDisplay({ error, onRetry, message }: ErrorDisplayProps) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center p-6">
      <div className="flex h-16 w-16 items-center justify-center rounded-full" style={{ backgroundColor: C.redLight }}>
        <AlertCircle className="h-8 w-8" style={{ color: C.red }} />
      </div>

      <h3 className="mt-4 text-lg font-semibold" style={{ color: C.ink }}>
        Something went wrong
      </h3>

      <p className="mt-2 max-w-md text-center text-sm" style={{ color: C.muted }}>
        {message ||
          error?.message ||
          "An unexpected error occurred. Please try again."}
      </p>

      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white transition"
          style={{ backgroundColor: C.emerald }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = C.emeraldDark;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = C.emerald;
          }}
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      )}
    </div>
  );
}

export default function AdminUsersPage() {
  const router = useRouter();

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<{
    id: number;
    name: string;
  } | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const user = useUserStore((state) => state.user);

  const {
    searchEmail,
    setSearchEmail,
    selectedRole,
    setSelectedRole,
    resetFilters,
  } = useAdminUserStore();

  const usersQuery = useAdminUsers();
  const deleteUserMutation = useDeleteAdminUser();
  const roleMutation = useUpdateUserRole();
  const searchQuery = useSearchAdminUser(searchEmail);
  const usersByRoleQuery = useAdminUsersByRole(
    selectedRole === "ALL" ? undefined : selectedRole
  );
  const userExistsQuery = useAdminUserExists("");

  useEffect(() => {
    if (user && user.role !== "ADMIN") {
      toast.error("Access denied. Admin privileges required.", {
        duration: 4000,
        position: "top-center",
      });
      router.replace("/login");
    }
  }, [router, user]);

  useEffect(() => {
    const handleQueryError = (error: unknown, context: string) => {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "An unexpected error occurred.";

      toast.error(`${context}: ${errorMessage}`, {
        duration: 5000,
        position: "top-center",
      });

      console.error(`[${context}] Error:`, error);
    };

    if (usersQuery.isError) {
      handleQueryError(usersQuery.error, "Failed to load users");
    }

    if (usersByRoleQuery.isError && selectedRole !== "ALL") {
      handleQueryError(
        usersByRoleQuery.error,
        "Failed to filter users by role"
      );
    }

    if (userExistsQuery.isError) {
      handleQueryError(userExistsQuery.error, "User validation failed");
    }
  }, [
    usersQuery.isError,
    usersQuery.error,
    usersByRoleQuery.isError,
    usersByRoleQuery.error,
    userExistsQuery.isError,
    userExistsQuery.error,
    selectedRole,
  ]);

  useEffect(() => {
    if (searchEmail.trim().length > 0) {
      if (searchQuery.isError) {
        const errorMessage =
          searchQuery.error instanceof Error
            ? searchQuery.error.message
            : "User not found or an error occurred.";

        toast.error(errorMessage, {
          duration: 4000,
          position: "top-center",
        });
      } else if (searchQuery.isSuccess && !searchQuery.data) {
        toast.warning(`No user found with email: ${searchEmail}`, {
          duration: 4000,
          position: "top-center",
        });
      }
    }
  }, [
    searchEmail,
    searchQuery.isError,
    searchQuery.isSuccess,
    searchQuery.data,
    searchQuery.error,
  ]);

  useEffect(() => {
    if (roleMutation.isError) {
      const errorMessage =
        roleMutation.error instanceof Error
          ? roleMutation.error.message
          : "Failed to update user role. Please try again.";

      toast.error(errorMessage, {
        duration: 4000,
        position: "top-center",
      });
    }
  }, [roleMutation.isError, roleMutation.error]);

  useEffect(() => {
    if (deleteUserMutation.isError) {
      const errorMessage =
        deleteUserMutation.error instanceof Error
          ? deleteUserMutation.error.message
          : "Failed to delete user. Please try again.";

      toast.error(errorMessage, {
        duration: 4000,
        position: "top-center",
      });
    }
  }, [deleteUserMutation.isError, deleteUserMutation.error]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentPage(1);
  }, [searchEmail, selectedRole]);

  if (!user || user.role !== "ADMIN") {
    return null;
  }

  const allUsers =
    selectedRole === "ALL"
      ? usersQuery.data || []
      : usersByRoleQuery.data || [];

  const isLoading =
    selectedRole === "ALL"
      ? usersQuery.isLoading
      : usersByRoleQuery.isLoading;

  const isError =
    selectedRole === "ALL" ? usersQuery.isError : usersByRoleQuery.isError;

  const error =
    selectedRole === "ALL" ? usersQuery.error : usersByRoleQuery.error;

  const searchResult =
    searchEmail.trim().length > 0 ? searchQuery.data : null;

  const totalUsers = searchEmail
    ? searchResult
      ? 1
      : 0
    : allUsers.length;

  const totalPages = Math.max(1, Math.ceil(totalUsers / itemsPerPage));

  const getPaginatedData = () => {
    if (searchEmail) {
      return searchResult ? [searchResult] : [];
    }

    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;

    return allUsers.slice(startIndex, endIndex);
  };

  const displayedUsers = getPaginatedData();

  const handleRetry = () => {
    setRetryCount((prev) => prev + 1);

    usersQuery.refetch();

    if (selectedRole !== "ALL") {
      usersByRoleQuery.refetch();
    }

    toast.info("Retrying...", {
      duration: 2000,
      position: "top-center",
    });
  };

  const handleRoleChange = (id: number, role: UserRole) => {
    if (id === user.id) {
      toast.error("You cannot change your own role.", {
        duration: 3000,
        position: "top-center",
      });
      return;
    }

    roleMutation.mutate(
      { id, role },
      {
        onSuccess: () => {
          toast.success("User role updated successfully!", {
            duration: 3000,
            position: "top-center",
            icon: "✅",
          });
        },
        onError: (error) => {
          console.error("Role update error:", error);
        },
      }
    );
  };

  const handleDeleteClick = (id: number, name: string) => {
    if (id === user.id) {
      toast.error("You cannot delete your own account here.", {
        duration: 3000,
        position: "top-center",
      });
      return;
    }

    setUserToDelete({ id, name });
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!userToDelete) return;

    deleteUserMutation.mutate(userToDelete.id, {
      onSuccess: () => {
        toast.success("User deleted successfully!", {
          duration: 3000,
          position: "top-center",
          icon: "🗑️",
        });

        setDeleteModalOpen(false);
        setUserToDelete(null);

        usersQuery.refetch();

        if (selectedRole !== "ALL") {
          usersByRoleQuery.refetch();
        }
      },
      onError: (error) => {
        console.error("Delete error:", error);
        setDeleteModalOpen(false);
        setUserToDelete(null);
      },
    });
  };

  const handleCloseDeleteModal = () => {
    setDeleteModalOpen(false);
    setUserToDelete(null);
  };

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = event.currentTarget;

    const input = form.elements.namedItem("email") as HTMLInputElement | null;

    const email = input?.value.trim() ?? "";

    if (!email) {
      toast.warning("Please enter an email address.", {
        duration: 3000,
        position: "top-center",
      });
      return;
    }

    setSearchEmail(email);

    if (selectedRole !== "ALL") {
      setSelectedRole("ALL");
    }

    toast.info("Searching for user...", {
      duration: 2000,
      position: "top-center",
    });
  };

  const handleReset = () => {
    resetFilters();
    setCurrentPage(1);

    toast.success("Filters cleared.", {
      duration: 2000,
      position: "top-center",
    });
  };

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push("...");

        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push("...");

        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }

        pages.push("...");
        pages.push(totalPages);
      }
    }

    return pages;
  };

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
            Users
          </h1>
          <p className="mt-1 text-sm" style={{ color: C.muted }}>
            View registered citizens and manage access roles.
          </p>
        </div>
        <span
          className="rounded-full px-3 py-1 text-sm font-semibold"
          style={{
            backgroundColor: C.emeraldLight,
            color: C.emerald,
          }}
        >
          {totalUsers} total
        </span>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedRole}
            onChange={(e) => {
              setSelectedRole(e.target.value);
              if (searchEmail) setSearchEmail("");
            }}
            className="rounded-lg border px-4 py-2 text-sm outline-none transition-shadow"
            style={{
              borderColor: "#E5E7EB",
              backgroundColor: "white",
              color: C.ink,
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = C.emerald;
              e.currentTarget.style.boxShadow = `0 0 0 3px ${C.emeraldLight}`;
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = "#E5E7EB";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <option value="ALL">All Roles</option>
            <option value="CITIZEN">Citizens</option>
            <option value="ADMIN">Admins</option>
          </select>

          <form onSubmit={handleSearch} className="flex items-center gap-2">
            <div className="relative">
              <input
                type="email"
                name="email"
                placeholder="Search by email..."
                defaultValue={searchEmail}
                className="w-64 rounded-lg border px-4 py-2 pl-10 text-sm outline-none transition-shadow"
                style={{
                  borderColor: "#E5E7EB",
                  backgroundColor: "white",
                  color: C.ink,
                  placeholderColor: C.muted,
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = C.emerald;
                  e.currentTarget.style.boxShadow = `0 0 0 3px ${C.emeraldLight}`;
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "#E5E7EB";
                  e.currentTarget.style.boxShadow = "none";
                }}
              />

              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2"
                style={{ color: C.muted }}
              />
            </div>

            <button
              type="submit"
              className="rounded-lg px-4 py-2 text-sm font-semibold text-white transition"
              style={{ backgroundColor: C.emerald }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = C.emeraldDark;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = C.emerald;
              }}
            >
              Search
            </button>
          </form>
        </div>

        {(searchEmail || selectedRole !== "ALL") && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition"
            style={{
              borderColor: "#E5E7EB",
              backgroundColor: "white",
              color: C.muted,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = C.bg;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "white";
            }}
          >
            <X size={16} />
            Clear Filters
          </button>
        )}
      </div>

      {searchEmail && searchResult && (
        <div
          className="mt-4 rounded-lg px-4 py-2 text-sm"
          style={{ backgroundColor: C.emeraldLight, color: C.emerald }}
        >
          Showing search result for: <strong>{searchEmail}</strong>
        </div>
      )}

      {/* Users Table */}
      <div
        className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-sm"
        style={{ border: `1px solid ${C.line}` }}
      >
        {isLoading || (searchEmail && searchQuery.isLoading) ? (
          <div className="flex min-h-48 items-center justify-center">
            <Loader2
              className="h-8 w-8 animate-spin"
              style={{ color: C.emerald }}
            />
            <span className="ml-3 text-sm" style={{ color: C.muted }}>
              Loading users...
            </span>
          </div>
        ) : isError ? (
          <ErrorDisplay
            error={error as Error}
            onRetry={handleRetry}
            message="Failed to load users. Please check your connection and try again."
          />
        ) : searchEmail && searchQuery.isError ? (
          <ErrorDisplay
            error={searchQuery.error as Error}
            onRetry={() => {
              searchQuery.refetch();
              toast.info("Retrying search...", { duration: 2000 });
            }}
            message={`Failed to search for user with email: ${searchEmail}`}
          />
        ) : displayedUsers.length === 0 ? (
          <div className="p-12 text-center">
            <div
              className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full"
              style={{ backgroundColor: C.bg }}
            >
              <Search size={24} style={{ color: C.muted }} />
            </div>

            <p className="text-sm font-medium" style={{ color: C.ink }}>
              No users found
            </p>

            <p className="mt-1 text-sm" style={{ color: C.muted }}>
              {searchEmail
                ? "Try a different email address"
                : "No users match your filters"}
            </p>
          </div>
        ) : (
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead
              className="border-b text-xs uppercase tracking-wider"
              style={{
                borderColor: C.line,
                backgroundColor: C.bg,
                color: C.muted,
              }}
            >
              <tr>
                <th className="px-5 py-4">Name</th>
                <th className="px-5 py-4">Email</th>
                <th className="px-5 py-4">Phone</th>
                <th className="px-5 py-4">Role</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y" style={{ borderColor: C.line }}>
              {displayedUsers.map((account) => (
                <tr
                  key={account.id}
                  className="transition hover:bg-[#F9FAFB]"
                >
                  <td className="px-5 py-4 font-semibold" style={{ color: C.ink }}>
                    {account.fullName}
                  </td>

                  <td className="px-5 py-4" style={{ color: "#374151" }}>
                    {account.email}
                  </td>

                  <td className="px-5 py-4" style={{ color: C.muted }}>
                    {account.phone || "Not provided"}
                  </td>

                  <td className="px-5 py-4">
                    <select
                      value={account.role}
                      disabled={
                        roleMutation.isPending ||
                        account.id === user.id
                      }
                      onChange={(event) =>
                        handleRoleChange(
                          account.id,
                          event.target.value as UserRole
                        )
                      }
                      className="rounded-lg border px-2 py-2 text-xs font-semibold outline-none transition-shadow disabled:opacity-50"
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
                      <option value="CITIZEN">Citizen</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  </td>

                  <td className="px-5 py-4">
                    <button
                      type="button"
                      disabled={
                        deleteUserMutation.isPending ||
                        account.id === user.id
                      }
                      onClick={() =>
                        handleDeleteClick(
                          account.id,
                          account.fullName
                        )
                      }
                      className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition disabled:opacity-50"
                      style={{
                        borderColor: "#FECACA",
                        color: C.red,
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = C.redLight;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "transparent";
                      }}
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {!searchEmail && totalUsers > 0 && (
        <div className="mt-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="text-sm" style={{ color: C.muted }}>
            Showing {(currentPage - 1) * itemsPerPage + 1} -{" "}
            {Math.min(currentPage * itemsPerPage, totalUsers)} of{" "}
            {totalUsers} users
            {selectedRole !== "ALL" &&
              ` with role: ${selectedRole}`}
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="rounded-lg border px-3 py-2 text-sm transition disabled:opacity-50"
              style={{
                borderColor: "#E5E7EB",
                color: C.muted,
              }}
              onMouseEnter={(e) => {
                if (currentPage !== 1) {
                  e.currentTarget.style.backgroundColor = C.bg;
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
              }}
            >
              <ChevronLeft size={16} />
            </button>

            {getPageNumbers().map((page, index) =>
              page === "..." ? (
                <span
                  key={`dots-${index}`}
                  className="px-2 text-sm"
                  style={{ color: C.muted }}
                >
                  ...
                </span>
              ) : (
                <button
                  key={page}
                  onClick={() => goToPage(page as number)}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                    currentPage === page
                      ? "text-white"
                      : ""
                  }`}
                  style={
                    currentPage === page
                      ? { backgroundColor: C.emerald }
                      : { color: C.muted }
                  }
                  onMouseEnter={(e) => {
                    if (currentPage !== page) {
                      e.currentTarget.style.backgroundColor = C.bg;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (currentPage !== page) {
                      e.currentTarget.style.backgroundColor = "transparent";
                    }
                  }}
                >
                  {page}
                </button>
              )
            )}

            <button
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="rounded-lg border px-3 py-2 text-sm transition disabled:opacity-50"
              style={{
                borderColor: "#E5E7EB",
                color: C.muted,
              }}
              onMouseEnter={(e) => {
                if (currentPage !== totalPages) {
                  e.currentTarget.style.backgroundColor = C.bg;
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
              }}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={deleteModalOpen}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
        userName={userToDelete?.name || "this user"}
        isDeleting={deleteUserMutation.isPending}
      />
    </>
  );
}