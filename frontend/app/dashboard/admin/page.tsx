"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import {
  LayoutDashboard,
  Users,
  FileText,
  Settings,
  LogOut,
  Plus,
  X,
  Loader2,
  CheckCircle,
  AlertCircle,
  Pencil,
  Trash2,
  RotateCcw,
  Eye,
  Search,
  Power,
  ShieldAlert,
  Clock,
} from "lucide-react";

import { useUserStore } from "@/services/user/store/user.store";

import {
  useGetAllGovernmentServices,
  useGetActiveGovernmentServices,
  useGetInactiveGovernmentServices,
  useCreateGovernmentService,
  useUpdateGovernmentService,
  useDeleteGovernmentService,
  usePermanentlyDeleteGovernmentService,
  useActivateGovernmentService,
} from "@/services/government-service/hooks/useGovernmentServices";

import type {
  GovernmentServiceRequest,
  GovernmentServiceResponse,
} from "@/services/government-service/types/government-service.types";

type ModalType =
  | "create"
  | "edit"
  | "view"
  | "delete"
  | "permanentDelete"
  | null;

type FilterType = "ALL" | "ACTIVE" | "INACTIVE";

/* =====================================================
   PALETTE (single source of truth for the refresh)
   bg      #FAF9F6  page background, warm paper
   panel   #FFFFFF  cards / surfaces
   ink     #14231C  primary text (deep forest, not pure black)
   muted   #6B7A72  secondary text
   line    #E7E4DC  hairline borders
   emerald #0F6B4C  primary brand / active state
   gold    #B08D57  eyebrow / ceremonial accent
   amber   #A16207  inactive-state accent
   red     #B3261E  destructive
===================================================== */

export default function AdminDashboard() {
  const router = useRouter();
  const pathname = usePathname();

  const user = useUserStore((state) => state.user);
  const clearUser = useUserStore((state) => state.clearUser);

  // Queries
  const {
    data: services = [],
    isLoading,
    isError,
    error,
    refetch: refetchAll,
  } = useGetAllGovernmentServices();

  const { refetch: refetchActive } = useGetActiveGovernmentServices();
  const { refetch: refetchInactive } = useGetInactiveGovernmentServices();

  // Mutations
  const createMutation = useCreateGovernmentService();
  const updateMutation = useUpdateGovernmentService();
  const deleteMutation = useDeleteGovernmentService();
  const activateMutation = useActivateGovernmentService();
  const permanentDeleteMutation = usePermanentlyDeleteGovernmentService();

  // State
  const [modal, setModal] = useState<ModalType>(null);
  const [selectedService, setSelectedService] =
    useState<GovernmentServiceResponse | null>(null);
  const [filter, setFilter] = useState<FilterType>("ALL");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [form, setForm] = useState<GovernmentServiceRequest>({
    name: "",
    description: "",
    requiredDocuments: "",
    processingTime: "",
  });

  /**
   * -------------------------
   * LOGOUT
   * -------------------------
   */
  const handleLogout = () => {
    clearUser();
    router.push("/login");
  };

  /**
   * -------------------------
   * FORM HANDLERS
   * -------------------------
   */
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  /**
   * -------------------------
   * MODAL OPENERS
   * -------------------------
   */
  const openCreateModal = () => {
    setForm({
      name: "",
      description: "",
      requiredDocuments: "",
      processingTime: "",
    });
    setSelectedService(null);
    setModal("create");
  };

  const openEditModal = (service: GovernmentServiceResponse) => {
    setSelectedService(service);
    setForm({
      name: service.name,
      description: service.description,
      requiredDocuments: service.requiredDocuments,
      processingTime: service.processingTime,
    });
    setModal("edit");
  };

  const openViewModal = (service: GovernmentServiceResponse) => {
    setSelectedService(service);
    setModal("view");
  };

  const openDeleteModal = (service: GovernmentServiceResponse) => {
    setSelectedService(service);
    setModal("delete");
  };

  const openPermanentDeleteModal = (service: GovernmentServiceResponse) => {
    setSelectedService(service);
    setModal("permanentDelete");
  };

  /**
   * -------------------------
   * CLOSE MODAL
   * -------------------------
   */
  const closeModal = () => {
    if (
      createMutation.isPending ||
      updateMutation.isPending ||
      deleteMutation.isPending ||
      activateMutation.isPending ||
      permanentDeleteMutation.isPending
    ) {
      return;
    }
    setModal(null);
    setSelectedService(null);
  };

  /**
   * -------------------------
   * CREATE
   * -------------------------
   */
  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();

    createMutation.mutate(form, {
      onSuccess: () => {
        setToast({
          type: "success",
          message: "Government service created successfully.",
        });
        closeModal();
        setForm({
          name: "",
          description: "",
          requiredDocuments: "",
          processingTime: "",
        });
        refetchAll();
      },
      onError: (err: any) => {
        setToast({
          type: "error",
          message: err?.message || "Failed to create service.",
        });
      },
    });
  };

  /**
   * -------------------------
   * UPDATE
   * -------------------------
   */
  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService) return;

    updateMutation.mutate(
      {
        id: selectedService.id,
        data: form,
      },
      {
        onSuccess: () => {
          setToast({
            type: "success",
            message: "Government service updated successfully.",
          });
          closeModal();
          refetchAll();
        },
        onError: (err: any) => {
          setToast({
            type: "error",
            message: err?.message || "Failed to update service.",
          });
        },
      }
    );
  };

  /**
   * -------------------------
   * ACTIVATE
   * -------------------------
   */
  const handleActivate = (service: GovernmentServiceResponse) => {
    activateMutation.mutate(service.id, {
      onSuccess: () => {
        setToast({
          type: "success",
          message: `"${service.name}" is now active.`,
        });
        refetchAll();
        refetchActive();
        refetchInactive();
      },
      onError: (err: any) => {
        setToast({
          type: "error",
          message: err?.message || "Failed to activate service.",
        });
      },
    });
  };

  /**
   * -------------------------
   * SOFT DELETE (DEACTIVATE)
   * -------------------------
   */
  const handleDeactivate = () => {
    if (!selectedService) return;

    deleteMutation.mutate(selectedService.id, {
      onSuccess: () => {
        setToast({
          type: "success",
          message: `"${selectedService.name}" has been deactivated.`,
        });
        closeModal();
        refetchAll();
        refetchActive();
        refetchInactive();
      },
      onError: (err: any) => {
        setToast({
          type: "error",
          message: err?.message || "Failed to deactivate service.",
        });
      },
    });
  };

  /**
   * -------------------------
   * PERMANENT DELETE
   * -------------------------
   */
  const handlePermanentDelete = () => {
    if (!selectedService) return;

    permanentDeleteMutation.mutate(selectedService.id, {
      onSuccess: () => {
        setToast({
          type: "success",
          message: `"${selectedService.name}" was permanently deleted.`,
        });
        closeModal();
        refetchAll();
        refetchActive();
        refetchInactive();
      },
      onError: (err: any) => {
        setToast({
          type: "error",
          message: err?.message || "Failed to permanently delete service.",
        });
      },
    });
  };

  /**
   * -------------------------
   * SEARCH + FILTER
   * -------------------------
   */
  const filteredServices = useMemo(() => {
    return services.filter((service) => {
      const matchesFilter = filter === "ALL" || service.status === filter;
      const searchValue = search.toLowerCase().trim();
      const matchesSearch =
        !searchValue ||
        service.name.toLowerCase().includes(searchValue) ||
        service.description.toLowerCase().includes(searchValue);

      return matchesFilter && matchesSearch;
    });
  }, [services, filter, search]);

  /**
   * -------------------------
   * STATS
   * -------------------------
   */
  const totalServices = services.length;
  const activeServices = services.filter((service) => service.status === "ACTIVE").length;
  const inactiveServices = services.filter((service) => service.status === "INACTIVE").length;

  /**
   * -------------------------
   * TOAST
   * -------------------------
   */
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  /**
   * -------------------------
   * NAVIGATION
   * -------------------------
   */
  const navItems = [
    { href: "/dashboard/admin", icon: LayoutDashboard, label: "Dashboard" },
    { href: "/dashboard/admin/applications", icon: FileText, label: "Applications" },
    { href: "/dashboard/admin/users", icon: Users, label: "Users" },
    { href: "/dashboard/admin/settings", icon: Settings, label: "Settings" },
  ];

  const initials = (user?.fullName || "Administrator")
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  /**
   * -------------------------
   * RENDER
   * -------------------------
   */
  return (
    <main className="min-h-screen bg-[#FAF9F6]">
      {/* HEADER */}
      <header className="sticky top-0 z-40 border-b border-[#E7E4DC] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 lg:px-10">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F6B4C] font-serif text-sm font-semibold text-white">
              G
            </span>
            <span className="font-serif text-lg font-semibold tracking-tight text-[#14231C]">
              Gov<span className="text-[#0F6B4C]">Portal</span>
            </span>
          </Link>
          <div className="flex items-center gap-4">
            <div className="hidden text-right leading-tight sm:block">
              <p className="text-sm font-medium text-[#14231C]">
                {user?.fullName || "Administrator"}
              </p>
              <p className="text-[11px] uppercase tracking-wider text-[#B08D57]">
                {user?.role || "ADMIN"}
              </p>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F6B4C]/10 text-xs font-semibold text-[#0F6B4C]">
              {initials}
            </span>
            <button
              onClick={handleLogout}
              title="Logout"
              className="rounded-lg border border-[#E7E4DC] p-2.5 text-[#6B7A72] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl">
        {/* SIDEBAR */}
        <aside className="sticky top-16 hidden h-[calc(100vh-64px)] w-56 shrink-0 border-r border-[#E7E4DC] bg-white/40 px-4 py-8 md:block">
          <p className="px-3 pb-3 text-[10px] font-semibold uppercase tracking-widest text-[#6B7A72]">
            Menu
          </p>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors ${
                    isActive
                      ? "bg-[#0F6B4C] text-white shadow-sm shadow-[#0F6B4C]/20"
                      : "text-[#4B5A52] hover:bg-[#0F6B4C]/[0.06] hover:text-[#14231C]"
                  }`}
                >
                  <item.icon size={16} strokeWidth={isActive ? 2.25 : 1.75} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* MAIN */}
        <section className="min-w-0 flex-1 px-6 py-10 lg:px-10">
          {/* WELCOME */}
          <div className="mb-9">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#B08D57]">
              Admin Portal
            </p>
            <h1 className="mt-1.5 font-serif text-[28px] font-semibold leading-tight text-[#14231C]">
              Dashboard
            </h1>
            <p className="mt-1.5 text-sm text-[#6B7A72]">
              Welcome back,{" "}
              <span className="font-medium text-[#14231C]">
                {user?.fullName || "Administrator"}
              </span>
              . Here's what's happening with your services.
            </p>
          </div>

          {/* STATISTICS */}
          <div className="mb-9 grid grid-cols-1 gap-5 sm:grid-cols-3">
            <StatCard
              title="Total Services"
              value={totalServices}
              icon={<FileText size={19} />}
              tint="neutral"
            />
            <StatCard
              title="Active Services"
              value={activeServices}
              icon={<CheckCircle size={19} />}
              tint="emerald"
            />
            <StatCard
              title="Inactive Services"
              value={inactiveServices}
              icon={<Power size={19} />}
              tint="amber"
            />
          </div>

          {/* SERVICES */}
          <div className="overflow-hidden rounded-2xl border border-[#E7E4DC] bg-white shadow-sm shadow-black/[0.02]">
            {/* HEADER */}
            <div className="flex flex-col gap-4 border-b border-[#E7E4DC] px-7 py-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-[16px] font-semibold text-[#14231C]">
                  Government Services
                </h2>
                <p className="mt-1 text-[13px] text-[#6B7A72]">
                  Create, update, activate and manage government services.
                </p>
              </div>
              <button
                onClick={openCreateModal}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-[#0F6B4C] px-4 py-2.5 text-[13px] font-medium text-white shadow-sm shadow-[#0F6B4C]/20 transition-colors hover:bg-[#0C5A3F]"
              >
                <Plus size={15} />
                Create Service
              </button>
            </div>

            {/* SEARCH */}
            <div className="flex flex-col gap-3 border-b border-[#E7E4DC] bg-[#FAF9F6]/60 px-7 py-5 md:flex-row md:items-center md:justify-between">
              <div className="relative w-full md:max-w-sm">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7A72]" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search services..."
                  className="w-full rounded-lg border border-[#E7E4DC] bg-white py-2.5 pl-10 pr-3 text-sm text-[#14231C] outline-none transition-shadow placeholder:text-[#9AA69E] focus:border-[#0F6B4C] focus:ring-4 focus:ring-[#0F6B4C]/10"
                />
              </div>
              <div className="flex rounded-lg border border-[#E7E4DC] bg-white p-1">
                {(["ALL", "ACTIVE", "INACTIVE"] as FilterType[]).map((item) => (
                  <button
                    key={item}
                    onClick={() => setFilter(item)}
                    className={`rounded-md px-3.5 py-1.5 text-[11px] font-semibold tracking-wide transition-colors ${
                      filter === item
                        ? "bg-[#0F6B4C] text-white"
                        : "text-[#6B7A72] hover:text-[#14231C]"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* LOADING */}
            {isLoading && (
              <div className="flex min-h-[320px] items-center justify-center">
                <div className="flex items-center gap-2.5 text-sm text-[#6B7A72]">
                  <Loader2 size={18} className="animate-spin text-[#0F6B4C]" />
                  Loading services...
                </div>
              </div>
            )}

            {/* ERROR */}
            {isError && (
              <div className="p-7">
                <div className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-5 text-red-700">
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-medium">Failed to load services</p>
                    <p className="mt-1 text-xs text-red-600/80">{error?.message || "Something went wrong."}</p>
                  </div>
                </div>
              </div>
            )}

            {/* EMPTY */}
            {!isLoading && !isError && filteredServices.length === 0 && (
              <div className="flex min-h-[320px] flex-col items-center justify-center px-6 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#0F6B4C]/[0.08] text-[#0F6B4C]">
                  <FileText size={22} />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-[#14231C]">No services found</h3>
                <p className="mt-1.5 text-[13px] text-[#6B7A72]">
                  Try changing your search or filter.
                </p>
              </div>
            )}

            {/* TABLE */}
            {!isLoading && !isError && filteredServices.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1050px] border-collapse">
                  <thead>
                    <tr className="border-b border-[#E7E4DC] bg-[#FAF9F6]">
                      {["ID", "Service", "Description", "Documents", "Processing", "Status", "Actions"].map(
                        (column) => (
                          <th
                            key={column}
                            className="px-5 py-3.5 text-left text-[10px] font-semibold uppercase tracking-widest text-[#6B7A72]"
                          >
                            {column}
                          </th>
                        )
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFEDE6]">
                    {filteredServices.map((service) => (
                      <tr key={service.id} className="group transition-colors hover:bg-[#0F6B4C]/[0.03]">
                        <td className="px-5 py-4 text-xs font-medium text-[#9AA69E]">#{service.id}</td>
                        <td className="max-w-[180px] px-5 py-4">
                          <p className="truncate text-[13px] font-semibold text-[#14231C]">{service.name}</p>
                        </td>
                        <td className="max-w-[220px] px-5 py-4">
                          <p className="truncate text-[13px] text-[#6B7A72]">{service.description}</p>
                        </td>
                        <td className="max-w-[220px] px-5 py-4">
                          <p className="truncate text-[13px] text-[#6B7A72]">{service.requiredDocuments}</p>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4">
                          <span className="inline-flex items-center gap-1.5 text-[13px] text-[#4B5A52]">
                            <Clock size={13} className="text-[#B08D57]" />
                            {service.processingTime}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                              service.status === "ACTIVE"
                                ? "bg-[#0F6B4C]/10 text-[#0F6B4C]"
                                : "bg-[#A16207]/10 text-[#A16207]"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                service.status === "ACTIVE" ? "bg-[#0F6B4C]" : "bg-[#A16207]"
                              }`}
                            />
                            {service.status}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1 opacity-70 transition-opacity group-hover:opacity-100">
                            <ActionButton title="View" onClick={() => openViewModal(service)}>
                              <Eye size={15} />
                            </ActionButton>
                            <ActionButton title="Edit" onClick={() => openEditModal(service)}>
                              <Pencil size={15} />
                            </ActionButton>
                            {service.status === "INACTIVE" ? (
                              <ActionButton
                                title="Activate"
                                onClick={() => handleActivate(service)}
                                disabled={activateMutation.isPending}
                              >
                                <RotateCcw size={15} />
                              </ActionButton>
                            ) : (
                              <ActionButton
                                title="Deactivate"
                                onClick={() => openDeleteModal(service)}
                                disabled={deleteMutation.isPending}
                              >
                                <Power size={15} />
                              </ActionButton>
                            )}
                            {service.status === "INACTIVE" && (
                              <ActionButton
                                title="Permanent delete"
                                danger
                                onClick={() => openPermanentDeleteModal(service)}
                                disabled={permanentDeleteMutation.isPending}
                              >
                                <Trash2 size={15} />
                              </ActionButton>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* CREATE / EDIT MODAL */}
      {(modal === "create" || modal === "edit") && (
        <ServiceFormModal
          title={modal === "create" ? "Create Government Service" : "Edit Government Service"}
          subtitle={modal === "create" ? "Add a new service for citizens." : "Update this government service."}
          form={form}
          isPending={createMutation.isPending || updateMutation.isPending}
          onChange={handleChange}
          onClose={closeModal}
          onSubmit={modal === "create" ? handleCreate : handleUpdate}
          submitText={modal === "create" ? "Create Service" : "Save Changes"}
        />
      )}

      {/* VIEW MODAL */}
      {modal === "view" && selectedService && (
        <ViewServiceModal service={selectedService} onClose={closeModal} />
      )}

      {/* SOFT DELETE MODAL */}
      {modal === "delete" && selectedService && (
        <ConfirmModal
          title="Deactivate service?"
          description={`"${selectedService.name}" will be moved to inactive services. You can activate it again later.`}
          confirmText="Deactivate"
          icon={<Power size={20} />}
          isPending={deleteMutation.isPending}
          onClose={closeModal}
          onConfirm={handleDeactivate}
        />
      )}

      {/* PERMANENT DELETE MODAL */}
      {modal === "permanentDelete" && selectedService && (
        <ConfirmModal
          title="Permanently delete service?"
          description={`"${selectedService.name}" will be permanently removed. This action cannot be undone.`}
          confirmText="Delete Permanently"
          danger
          icon={<ShieldAlert size={20} />}
          isPending={permanentDeleteMutation.isPending}
          onClose={closeModal}
          onConfirm={handlePermanentDelete}
        />
      )}

      {/* TOAST */}
      {toast && (
        <div className="fixed inset-x-0 top-6 z-[100] flex justify-center px-4 sm:justify-end sm:pr-6">
          <div
            className={`flex items-center gap-3 rounded-xl border px-5 py-4 shadow-xl backdrop-blur-md ${
              toast.type === "success"
                ? "border-[#E7E4DC] bg-white/95"
                : "border-red-100 bg-red-50/95"
            }`}
          >
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                toast.type === "success"
                  ? "bg-[#0F6B4C]/10 text-[#0F6B4C]"
                  : "bg-red-100 text-red-600"
              }`}
            >
              {toast.type === "success" ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
            </div>
            <div>
              <p className="text-sm font-semibold text-[#14231C]">
                {toast.type === "success" ? "Success" : "Something went wrong"}
              </p>
              <p className="text-xs text-[#6B7A72]">{toast.message}</p>
            </div>
            <button
              onClick={() => setToast(null)}
              className="ml-2 rounded-md p-1 text-[#9AA69E] hover:bg-black/5 hover:text-[#14231C]"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

/* =====================================================
   STAT CARD
===================================================== */
function StatCard({
  title,
  value,
  icon,
  tint,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  tint: "neutral" | "emerald" | "amber";
}) {
  const tints = {
    neutral: "bg-[#14231C]/[0.06] text-[#14231C]",
    emerald: "bg-[#0F6B4C]/10 text-[#0F6B4C]",
    amber: "bg-[#A16207]/10 text-[#A16207]",
  } as const;

  return (
    <div className="rounded-2xl border border-[#E7E4DC] bg-white p-6 shadow-sm shadow-black/[0.02] transition-shadow hover:shadow-md hover:shadow-black/[0.04]">
      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${tints[tint]}`}>
        {icon}
      </div>
      <p className="mt-5 text-[13px] text-[#6B7A72]">{title}</p>
      <p className="mt-1 font-serif text-3xl font-semibold text-[#14231C]">{value}</p>
    </div>
  );
}

/* =====================================================
   ACTION BUTTON
===================================================== */
function ActionButton({
  children,
  onClick,
  title,
  danger = false,
  disabled = false,
}: {
  children: React.ReactNode;
  onClick: () => void;
  title: string;
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      disabled={disabled}
      className={`rounded-lg p-2 transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        danger
          ? "text-[#9AA69E] hover:bg-red-50 hover:text-red-600"
          : "text-[#9AA69E] hover:bg-[#0F6B4C]/10 hover:text-[#0F6B4C]"
      }`}
    >
      {children}
    </button>
  );
}

/* =====================================================
   SERVICE FORM
===================================================== */
function ServiceFormModal({
  title,
  subtitle,
  form,
  isPending,
  onChange,
  onClose,
  onSubmit,
  submitText,
}: {
  title: string;
  subtitle: string;
  form: GovernmentServiceRequest;
  isPending: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  submitText: string;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14231C]/40 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-[#E7E4DC] px-7 py-6">
          <div className="flex items-center gap-3.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F6B4C]/10 text-[#0F6B4C]">
              <FileText size={18} />
            </span>
            <div>
              <h2 className="font-serif text-lg font-semibold text-[#14231C]">{title}</h2>
              <p className="mt-0.5 text-[13px] text-[#6B7A72]">{subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="rounded-lg p-2 text-[#9AA69E] hover:bg-[#FAF9F6] hover:text-[#14231C] disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>
        <form onSubmit={onSubmit} className="space-y-5 overflow-y-auto px-7 py-7">
          <FormField
            label="Service Name"
            name="name"
            value={form.name}
            onChange={onChange}
            placeholder="Enter service name"
            disabled={isPending}
          />
          <FormTextarea
            label="Description"
            name="description"
            value={form.description}
            onChange={onChange}
            placeholder="Describe the government service..."
            disabled={isPending}
          />
          <FormTextarea
            label="Required Documents"
            name="requiredDocuments"
            value={form.requiredDocuments}
            onChange={onChange}
            placeholder="Birth certificate, passport photo, proof of address"
            disabled={isPending}
          />
          <FormField
            label="Processing Time"
            name="processingTime"
            value={form.processingTime}
            onChange={onChange}
            placeholder="e.g., 5-10 working days"
            disabled={isPending}
          />
          <div className="flex justify-end gap-3 border-t border-[#E7E4DC] pt-6">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="rounded-lg border border-[#E7E4DC] px-4 py-2.5 text-[13px] font-medium text-[#4B5A52] hover:bg-[#FAF9F6] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="flex min-w-[140px] items-center justify-center gap-2 rounded-lg bg-[#0F6B4C] px-4 py-2.5 text-[13px] font-medium text-white shadow-sm shadow-[#0F6B4C]/20 hover:bg-[#0C5A3F] disabled:opacity-60"
            >
              {isPending ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <CheckCircle size={15} />
                  {submitText}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* =====================================================
   FORM FIELD
===================================================== */
function FormField({
  label,
  name,
  value,
  onChange,
  placeholder,
  disabled,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  disabled: boolean;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-[13px] font-medium text-[#4B5A52]">
        {label}
      </label>
      <input
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required
        disabled={disabled}
        className="w-full rounded-lg border border-[#E7E4DC] bg-white px-3.5 py-2.5 text-sm text-[#14231C] outline-none transition-shadow placeholder:text-[#9AA69E] focus:border-[#0F6B4C] focus:ring-4 focus:ring-[#0F6B4C]/10 disabled:bg-[#FAF9F6] disabled:text-[#9AA69E]"
      />
    </div>
  );
}

/* =====================================================
   FORM TEXTAREA
===================================================== */
function FormTextarea({
  label,
  name,
  value,
  onChange,
  placeholder,
  disabled,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder: string;
  disabled: boolean;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-[13px] font-medium text-[#4B5A52]">
        {label}
      </label>
      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={3}
        required
        disabled={disabled}
        className="w-full resize-none rounded-lg border border-[#E7E4DC] bg-white px-3.5 py-2.5 text-sm text-[#14231C] outline-none transition-shadow placeholder:text-[#9AA69E] focus:border-[#0F6B4C] focus:ring-4 focus:ring-[#0F6B4C]/10 disabled:bg-[#FAF9F6] disabled:text-[#9AA69E]"
      />
    </div>
  );
}

/* =====================================================
   VIEW SERVICE
===================================================== */
function ViewServiceModal({
  service,
  onClose,
}: {
  service: GovernmentServiceResponse;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14231C]/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E7E4DC] px-7 py-6">
          <div className="flex items-center gap-3.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F6B4C]/10 text-[#0F6B4C]">
              <Eye size={18} />
            </span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[#B08D57]">
                Government Service
              </p>
              <h2 className="mt-0.5 font-serif text-lg font-semibold text-[#14231C]">Service Details</h2>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-[#9AA69E] hover:bg-[#FAF9F6] hover:text-[#14231C]">
            <X size={18} />
          </button>
        </div>
        <div className="space-y-5 px-7 py-7">
          <Detail label="Service Name" value={service.name} />
          <Detail label="Description" value={service.description} />
          <Detail label="Required Documents" value={service.requiredDocuments} />
          <Detail label="Processing Time" value={service.processingTime} />
          <div>
            <p className="mb-2 text-xs font-medium text-[#9AA69E]">Status</p>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                service.status === "ACTIVE"
                  ? "bg-[#0F6B4C]/10 text-[#0F6B4C]"
                  : "bg-[#A16207]/10 text-[#A16207]"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  service.status === "ACTIVE" ? "bg-[#0F6B4C]" : "bg-[#A16207]"
                }`}
              />
              {service.status}
            </span>
          </div>
        </div>
        <div className="border-t border-[#E7E4DC] px-7 py-5 text-right">
          <button
            onClick={onClose}
            className="rounded-lg bg-[#0F6B4C] px-5 py-2.5 text-sm font-medium text-white shadow-sm shadow-[#0F6B4C]/20 hover:bg-[#0C5A3F]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* =====================================================
   DETAIL
===================================================== */
function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="mb-1 text-xs font-medium text-[#9AA69E]">{label}</p>
      <p className="text-sm leading-6 text-[#14231C]">{value}</p>
    </div>
  );
}

/* =====================================================
   CONFIRM MODAL
===================================================== */
function ConfirmModal({
  title,
  description,
  confirmText,
  icon,
  danger = false,
  isPending,
  onClose,
  onConfirm,
}: {
  title: string;
  description: string;
  confirmText: string;
  icon: React.ReactNode;
  danger?: boolean;
  isPending: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#14231C]/45 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-full ${
            danger ? "bg-red-50 text-red-600" : "bg-[#0F6B4C]/10 text-[#0F6B4C]"
          }`}
        >
          {icon}
        </div>
        <h2 className="mt-5 text-lg font-semibold text-[#14231C]">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-[#6B7A72]">{description}</p>
        <div className="mt-7 flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={isPending}
            className="rounded-lg border border-[#E7E4DC] px-4 py-2.5 text-sm font-medium text-[#4B5A52] hover:bg-[#FAF9F6] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isPending}
            className={`flex min-w-[150px] items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white shadow-sm disabled:opacity-60 ${
              danger ? "bg-red-600 shadow-red-600/20 hover:bg-red-700" : "bg-[#0F6B4C] shadow-[#0F6B4C]/20 hover:bg-[#0C5A3F]"
            }`}
          >
            {isPending ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Processing...
              </>
            ) : (
              confirmText
            )}
          </button>
        </div>
      </div>
    </div>
  );
}