"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, useMemo } from "react";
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
  ServiceFieldRequest,
  ServiceFieldType,
  FormStepRequest,
} from "@/services/government-service/types/government-service.types";

import {
  FileText,
  CheckCircle2,
  Power,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  Search,
  Eye,
  Pencil,
  RotateCcw,
  Trash2,
  Clock,
  Plus,
  X,
  Loader2,
  AlertCircle,
  ShieldAlert,
  GripVertical,
  List,
} from "lucide-react";
import FieldOptionsEditor from "@/components/admin/FieldOptionsEditor";
import ValidationRuleEditor from "@/components/admin/ValidationRuleEditor";
import { emptyValidationConfig } from "@/services/government-service/utils/validation-config";

type ModalType =
  | "create"
  | "edit"
  | "view"
  | "delete"
  | "permanentDelete"
  | null;

type FilterType = "ALL" | "ACTIVE" | "INACTIVE";

const C = {
  bg: "#F9FAFB",
  panel: "#FFFFFF",
  ink: "#111827",
  muted: "#6B7280",
  faint: "#9CA3AF",
  line: "#F3F4F6",
  emerald: "#16A34A",
  emeraldDark: "#15803D",
  emeraldLight: "#F0FDF4",
  gold: "#D97706",
  amber: "#D97706",
  red: "#DC2626",
};

const FIELD_TYPES: ServiceFieldType[] = [
  "TEXT",
  "TEXTAREA",
  "NUMBER",
  "DATE",
  "PHONE",
  "EMAIL",
  "SELECT",
  "RADIO",
  "CHECKBOX",
  "FILE",
];

const weeklyRequests = [
  { label: "Mon", value: 42 },
  { label: "Tue", value: 58 },
  { label: "Wed", value: 51 },
  { label: "Thu", value: 67 },
  { label: "Fri", value: 74 },
  { label: "Sat", value: 33 },
  { label: "Sun", value: 21 },
];

const recentActivity = [
  {
    id: "a1",
    icon: FileText,
    title: "New service created",
    detail: '"Business License Renewal" was added',
    time: "12 min ago",
    tint: "emerald" as const,
  },
  {
    id: "a2",
    icon: FileText,
    title: "New resident registered",
    detail: "Selamawit G. created an account",
    time: "48 min ago",
    tint: "gold" as const,
  },
  {
    id: "a3",
    icon: CheckCircle2,
    title: "Application approved",
    detail: "Resident ID #10432 marked complete",
    time: "1 hr ago",
    tint: "emerald" as const,
  },
  {
    id: "a4",
    icon: Power,
    title: "Service deactivated",
    detail: '"Weekend Permit Desk" set to inactive',
    time: "3 hrs ago",
    tint: "amber" as const,
  },
  {
    id: "a5",
    icon: FileText,
    title: "Reminder sent",
    detail: "24 pending applications flagged for review",
    time: "Yesterday",
    tint: "gold" as const,
  },
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const user = useUserStore((state) => state.user);

  const {
    data: services = [],
    isLoading,
    isError,
    error,
    refetch: refetchAll,
  } = useGetAllGovernmentServices();

  const { refetch: refetchActive } = useGetActiveGovernmentServices();
  const { refetch: refetchInactive } = useGetInactiveGovernmentServices();

  const createMutation = useCreateGovernmentService();
  const updateMutation = useUpdateGovernmentService();
  const deleteMutation = useDeleteGovernmentService();
  const activateMutation = useActivateGovernmentService();
  const permanentDeleteMutation = usePermanentlyDeleteGovernmentService();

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
    applicationFields: [],
    steps: [],
  });

  const [activeStepIndex, setActiveStepIndex] = useState(0);

  const [fieldForm, setFieldForm] = useState<ServiceFieldRequest>({
    fieldName: "",
    fieldType: "TEXT",
    required: true,
    fieldKey: "",
    label: "",
    helpText: "",
    validationConfig: emptyValidationConfig(),
    options: [],
    displayOrder: 0,
  });

  const [editingFieldIndex, setEditingFieldIndex] = useState<number | null>(
    null,
  );

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleFieldChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    const newValue = type === "checkbox" ? checked : value;

    setFieldForm((prev) => ({
      ...prev,
      [name]: newValue,
    }));
  };

  const handleOptionsChange = (options: ServiceFieldRequest["options"]) => {
    setFieldForm((prev) => ({ ...prev, options }));
  };

  const handleValidationConfigChange = (validationConfig: string) => {
    setFieldForm((prev) => ({ ...prev, validationConfig }));
  };

  const validateServiceForm = (): string | null => {
    if (!form.name.trim()) return "Service name is required.";
    if (!form.description.trim()) return "Service description is required.";
    if (form.steps.length === 0) return "Add at least one form step.";

    const fieldKeys = form.steps.flatMap((step) => step.fields.map((field) => field.fieldKey));
    const duplicates = fieldKeys.filter(
      (key, index) => key && fieldKeys.indexOf(key) !== index,
    );
    if (duplicates.length > 0) {
      return `Duplicate field keys found: ${[...new Set(duplicates)].join(", ")}`;
    }

    for (const step of form.steps) {
      for (const field of step.fields) {
        if (!field.fieldName.trim()) {
          return "Every field must have a name before saving.";
        }

        if (
          (field.fieldType === "SELECT" || field.fieldType === "RADIO") &&
          field.options.filter((option) => option.label.trim()).length === 0
        ) {
          return `"${field.fieldName}" needs at least one option.`;
        }
      }
    }

    return null;
  };

  const validateFieldForm = (): string | null => {
    if (!fieldForm.fieldName.trim()) return "Field name is required.";

    if (
      (fieldForm.fieldType === "SELECT" || fieldForm.fieldType === "RADIO") &&
      fieldForm.options.filter((option) => option.label.trim()).length === 0
    ) {
      return "Add at least one option for select or radio fields.";
    }

    const existingKeys = form.steps.flatMap((step) => step.fields.map((field) => field.fieldKey));
    const nextKey =
      fieldForm.fieldKey ||
      fieldForm.fieldName.trim().toLowerCase().replace(/\s+/g, "_");

    if (
      existingKeys.includes(nextKey) &&
      (editingFieldIndex === null ||
        form.steps[activeStepIndex]?.fields[editingFieldIndex]?.fieldKey !== nextKey)
    ) {
      return `Field key "${nextKey}" is already used in this service.`;
    }

    return null;
  };

  const addStep = () => {
    setForm((prev) => ({
      ...prev,
      steps: [
        ...prev.steps,
        {
          title: `Step ${prev.steps.length + 1}`,
          description: "",
          displayOrder: prev.steps.length + 1,
          fields: [],
        },
      ],
    }));
    setActiveStepIndex(form.steps.length);
  };

  const resetFieldForm = () => {
    setFieldForm({
      fieldName: "",
      fieldType: "TEXT",
      required: true,
      fieldKey: "",
      label: "",
      helpText: "",
      validationConfig: emptyValidationConfig(),
      options: [],
      displayOrder: 0,
    });
    setEditingFieldIndex(null);
  };

  const updateStep = (index: number, patch: Partial<FormStepRequest>) => {
    setForm((prev) => ({
      ...prev,
      steps: prev.steps.map((step, stepIndex) =>
        stepIndex === index ? { ...step, ...patch } : step,
      ),
    }));
  };

  const removeStep = (index: number) => {
    if (form.steps.length <= 1) return;
    setForm((prev) => ({
      ...prev,
      steps: prev.steps
        .filter((_, stepIndex) => stepIndex !== index)
        .map((step, stepIndex) => ({ ...step, displayOrder: stepIndex + 1 })),
    }));
    setActiveStepIndex(
      Math.max(0, Math.min(activeStepIndex, form.steps.length - 2)),
    );
  };

  const addField = () => {
    const validationError = validateFieldForm();
    if (validationError) {
      setToast({ type: "error", message: validationError });
      return;
    }

    const newField: ServiceFieldRequest = {
      ...fieldForm,
      fieldKey:
        fieldForm.fieldKey ||
        fieldForm.fieldName.trim().toLowerCase().replace(/\s+/g, "_"),
      label: fieldForm.label || fieldForm.fieldName,
      displayOrder: (form.steps[activeStepIndex]?.fields.length || 0) + 1,
    };

    setForm((prev) => ({
      ...prev,
      steps: prev.steps.map((step, index) =>
        index === activeStepIndex
          ? { ...step, fields: [...step.fields, newField] }
          : step,
      ),
    }));

    resetFieldForm();
  };

  const updateField = () => {
    if (editingFieldIndex === null) return;

    const validationError = validateFieldForm();
    if (validationError) {
      setToast({ type: "error", message: validationError });
      return;
    }

    setForm((prev) => {
      const updatedFields = [...(prev.steps[activeStepIndex]?.fields || [])];
      updatedFields[editingFieldIndex] = {
        ...fieldForm,
        fieldKey:
          fieldForm.fieldKey ||
          fieldForm.fieldName.trim().toLowerCase().replace(/\s+/g, "_"),
        label: fieldForm.label || fieldForm.fieldName,
        displayOrder: editingFieldIndex + 1,
      };
      return {
        ...prev,
        steps: prev.steps.map((step, index) =>
          index === activeStepIndex ? { ...step, fields: updatedFields } : step,
        ),
      };
    });

    resetFieldForm();
  };

  const editField = (index: number) => {
    const field = form.steps[activeStepIndex]?.fields[index];
    if (!field) return;
    setFieldForm({
      fieldName: field.fieldName,
      fieldType: field.fieldType,
      required: field.required,
      options: field.options || [],
      fieldKey: field.fieldKey || "",
      label: field.label || "",
      helpText: field.helpText || "",
      validationConfig: field.validationConfig || "{}",
      displayOrder: field.displayOrder || 0,
    });
    setEditingFieldIndex(index);
  };

  const removeField = (index: number) => {
    setForm((prev) => ({
      ...prev,
      steps: prev.steps.map((step, stepIndex) =>
        stepIndex === activeStepIndex
          ? {
              ...step,
              fields: step.fields
                .filter((_, i) => i !== index)
                .map((field, fieldIndex) => ({
                  ...field,
                  displayOrder: fieldIndex + 1,
                })),
            }
          : step,
      ),
    }));
    if (editingFieldIndex === index) {
      resetFieldForm();
    }
  };

  const moveField = (index: number, direction: "up" | "down") => {
    setForm((prev) => {
      const fields = [...(prev.steps[activeStepIndex]?.fields || [])];
      const newIndex = direction === "up" ? index - 1 : index + 1;

      if (newIndex < 0 || newIndex >= fields.length) {
        return prev;
      }

      [fields[index], fields[newIndex]] = [fields[newIndex], fields[index]];
      fields.forEach((f, i) => (f.displayOrder = i + 1));
      return {
        ...prev,
        steps: prev.steps.map((step, stepIndex) =>
          stepIndex === activeStepIndex ? { ...step, fields } : step,
        ),
      };
    });
  };

  const openCreateModal = () => {
    setForm({
      name: "",
      description: "",
      requiredDocuments: "",
      processingTime: "",
      applicationFields: [],
      steps: [
        {
          title: "Personal information",
          description: "",
          displayOrder: 1,
          fields: [],
        },
      ],
    });
    setSelectedService(null);
    resetFieldForm();
    setActiveStepIndex(0);
    setModal("create");
  };

  const openEditModal = (service: GovernmentServiceResponse) => {
    setSelectedService(service);
    const editableSteps: FormStepRequest[] = (
      service.steps?.length
        ? service.steps
        : [
            {
              title: "Application details",
              description: "",
              displayOrder: 1,
              fields: service.applicationFields || [],
            },
          ]
    ).map((step) => ({
      title: step.title,
      description: step.description || "",
      displayOrder: step.displayOrder,
      fields: step.fields.map((field) => ({
        ...field,
        helpText: field.helpText || "",
        validationConfig: field.validationConfig || "{}",
        options: field.options || [],
      })),
    }));
    setForm({
      name: service.name,
      description: service.description,
      requiredDocuments: service.requiredDocuments,
      processingTime: service.processingTime,
      applicationFields: editableSteps.flatMap((step) => step.fields),
      steps: editableSteps,
    });
    resetFieldForm();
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
    setEditingFieldIndex(null);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validateServiceForm();
    if (validationError) {
      setToast({ type: "error", message: validationError });
      return;
    }

    const payload: GovernmentServiceRequest = {
      ...form,
      applicationFields: form.steps.flatMap((step) => step.fields),
    };

    if (payload.applicationFields.length === 0) {
      setToast({
        type: "error",
        message: "Please add at least one application field.",
      });
      return;
    }

    createMutation.mutate(payload, {
      onSuccess: () => {
        setToast({
          type: "success",
          message: "Government service created successfully with fields.",
        });
        closeModal();
        refetchAll();
      },
      onError: (err: Error) => {
        setToast({
          type: "error",
          message: err?.message || "Failed to create service.",
        });
      },
    });
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService) return;

    const validationError = validateServiceForm();
    if (validationError) {
      setToast({ type: "error", message: validationError });
      return;
    }

    const payload: GovernmentServiceRequest = {
      ...form,
      applicationFields: form.steps.flatMap((step) => step.fields),
    };

    if (payload.applicationFields.length === 0) {
      setToast({
        type: "error",
        message: "Please add at least one application field.",
      });
      return;
    }

    updateMutation.mutate(
      {
        id: selectedService.id,
        data: payload,
      },
      {
        onSuccess: () => {
          setToast({
            type: "success",
            message: "Government service updated successfully with fields.",
          });
          closeModal();
          refetchAll();
        },
        onError: (err: Error) => {
          setToast({
            type: "error",
            message: err?.message || "Failed to update service.",
          });
        },
      },
    );
  };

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
      onError: (err: Error) => {
        setToast({
          type: "error",
          message: err?.message || "Failed to activate service.",
        });
      },
    });
  };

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
      onError: (err: Error) => {
        setToast({
          type: "error",
          message: err?.message || "Failed to deactivate service.",
        });
      },
    });
  };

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
      onError: (err: Error) => {
        setToast({
          type: "error",
          message: err?.message || "Failed to permanently delete service.",
        });
      },
    });
  };

  const filteredServices = useMemo(() => {
    return services
      .filter((service) => {
        const matchesFilter = filter === "ALL" || service.status === filter;
        const searchValue = search.toLowerCase().trim();
        const matchesSearch =
          !searchValue ||
          service.name.toLowerCase().includes(searchValue) ||
          service.description.toLowerCase().includes(searchValue);

        return matchesFilter && matchesSearch;
      })
      .sort((a, b) => {
        const versionDiff = (b.versionNumber || 0) - (a.versionNumber || 0);
        if (versionDiff !== 0) return versionDiff;
        return b.id - a.id;
      });
  }, [services, filter, search]);

  const totalServices = services.length;
  const activeServices = services.filter(
    (service) => service.status === "ACTIVE",
  ).length;
  const inactiveServices = services.filter(
    (service) => service.status === "INACTIVE",
  ).length;

  useEffect(() => {
    if (searchParams.get("action") === "create") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      openCreateModal();
      router.replace("/dashboard/admin", { scroll: false });
    }
  }, [searchParams, router]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const todayLabel = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const weeklyTotal = weeklyRequests.reduce((sum, day) => sum + day.value, 0);
  const weeklyMax = Math.max(...weeklyRequests.map((day) => day.value));

  // Get file fields count from the active step
  const activeFields = form.steps[activeStepIndex]?.fields || [];
  const fileFieldCount = activeFields.filter(
    (field) => field.fieldType === "FILE"
  ).length;

  return (
    <>
      <div className="mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.14em]"
            style={{ backgroundColor: C.emeraldLight, color: C.emerald }}
          >
            <FileText size={12} />
            Admin Portal
          </span>
          <h1
            className="mt-3 text-[1.85rem] font-bold leading-tight"
            style={{ color: C.ink }}
          >
            Dashboard
          </h1>
          <p className="mt-1.5 text-[14px]" style={{ color: C.muted }}>
            Welcome back,{" "}
            <span className="font-medium" style={{ color: C.ink }}>
              {user?.fullName || "Administrator"}
            </span>
            . Here's what's happening today.
          </p>
        </div>
        <p className="text-[13px] font-medium" style={{ color: C.faint }}>
          {todayLabel}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="mb-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
        <StatCard
          title="Total Services"
          value={totalServices}
          icon={<FileText size={17} strokeWidth={1.75} />}
          tint="neutral"
          trendLabel="+3 this month"
          trendUp
        />
        <StatCard
          title="Active Services"
          value={activeServices}
          icon={<CheckCircle2 size={17} strokeWidth={1.75} />}
          tint="emerald"
          trendLabel="+5.2% uptime"
          trendUp
        />
        <StatCard
          title="Inactive Services"
          value={inactiveServices}
          icon={<Power size={17} strokeWidth={1.75} />}
          tint="amber"
          trendLabel="-1 this week"
          trendUp={false}
        />
      </div>

      {/* Charts Section */}
      <div className="mb-9 grid grid-cols-1 gap-5 lg:grid-cols-5">
        <div
          className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-3"
          style={{ border: `1px solid ${C.line}` }}
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[16px] font-bold" style={{ color: C.ink }}>
                Requests this week
              </h3>
              <p className="mt-0.5 text-[12.5px]" style={{ color: C.muted }}>
                Sample overview across all services
              </p>
            </div>
            <span
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold"
              style={{ backgroundColor: C.emeraldLight, color: C.emerald }}
            >
              <ArrowUpRight size={12} />
              {weeklyTotal} total
            </span>
          </div>
          <div className="mt-7 flex h-32 items-end gap-3">
            {weeklyRequests.map((day) => (
              <div
                key={day.label}
                className="flex flex-1 flex-col items-center gap-2"
              >
                <div
                  className="w-full rounded-t-md transition-all duration-300 hover:opacity-80"
                  style={{
                    height: `${(day.value / weeklyMax) * 100}%`,
                    backgroundColor:
                      day.label === "Fri" ? C.emerald : C.emeraldLight,
                    minHeight: "6px",
                  }}
                  title={`${day.value} requests`}
                />
                <span
                  className="text-[10.5px] font-medium"
                  style={{ color: C.faint }}
                >
                  {day.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div
          className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-2"
          style={{ border: `1px solid ${C.line}` }}
        >
          <h3 className="text-[16px] font-bold" style={{ color: C.ink }}>
            Recent activity
          </h3>
          <p className="mt-0.5 text-[12.5px]" style={{ color: C.muted }}>
            Latest updates across the portal
          </p>
          <div className="mt-5 space-y-4">
            {recentActivity.map((item) => (
              <div key={item.id} className="flex items-start gap-3">
                <span
                  className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                  style={{
                    backgroundColor:
                      item.tint === "emerald"
                        ? C.emeraldLight
                        : "rgba(176,141,87,0.14)",
                    color: item.tint === "emerald" ? C.emerald : C.gold,
                  }}
                >
                  <item.icon size={14} strokeWidth={1.9} />
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className="truncate text-[13px] font-medium"
                    style={{ color: C.ink }}
                  >
                    {item.title}
                  </p>
                  <p
                    className="truncate text-[12px]"
                    style={{ color: C.muted }}
                  >
                    {item.detail}
                  </p>
                </div>
                <span
                  className="shrink-0 whitespace-nowrap text-[11px]"
                  style={{ color: C.faint }}
                >
                  {item.time}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Services Table */}
      <div
        className="overflow-hidden rounded-2xl bg-white shadow-sm"
        style={{ border: `1px solid ${C.line}` }}
      >
        <div
          className="flex flex-col gap-4 px-7 py-6 lg:flex-row lg:items-center lg:justify-between"
          style={{ borderBottom: `1px solid ${C.line}` }}
        >
          <div>
            <h2 className="text-[19px] font-bold" style={{ color: C.ink }}>
              Government Services
            </h2>
            <p className="mt-1 text-[13px]" style={{ color: C.muted }}>
              Create, update, activate and manage government services.
            </p>
          </div>
          <button
            onClick={openCreateModal}
            className="flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm transition-colors"
            style={{ backgroundColor: C.emerald }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = C.emeraldDark)
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = C.emerald)
            }
          >
            <Plus size={15} />
            Create Service
          </button>
        </div>

        <div
          className="flex flex-col gap-3 px-7 py-5 md:flex-row md:items-center md:justify-between"
          style={{
            borderBottom: `1px solid ${C.line}`,
            backgroundColor: "rgba(250,249,246,0.6)",
          }}
        >
          <div className="relative w-full md:max-w-sm">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2"
              style={{ color: C.muted }}
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search services..."
              className="w-full rounded-xl bg-white py-2.5 pl-10 pr-3 text-sm outline-none transition-shadow"
              style={{
                border: `1px solid ${C.line}`,
                color: C.ink,
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = C.emerald;
                e.currentTarget.style.boxShadow = `0 0 0 4px ${C.emeraldLight}`;
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = C.line;
                e.currentTarget.style.boxShadow = "none";
              }}
            />
          </div>
          <div
            className="flex rounded-xl bg-white p-1"
            style={{ border: `1px solid ${C.line}` }}
          >
            {(["ALL", "ACTIVE", "INACTIVE"] as FilterType[]).map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className="rounded-lg px-3.5 py-1.5 text-[11px] font-semibold tracking-wide transition-colors"
                style={
                  filter === item
                    ? { backgroundColor: C.emerald, color: "white" }
                    : { color: C.muted }
                }
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {isLoading && (
          <div className="space-y-3 p-7">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-14 animate-pulse rounded-xl"
                style={{ backgroundColor: "rgba(20,35,28,0.05)" }}
              />
            ))}
          </div>
        )}

        {isError && (
          <div className="p-7">
            <div className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-5 text-red-700">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium">Failed to load services</p>
                <p className="mt-1 text-xs text-red-600/80">
                  {error?.message || "Something went wrong."}
                </p>
              </div>
            </div>
          </div>
        )}

        {!isLoading && !isError && filteredServices.length === 0 && (
          <div className="flex min-h-[320px] flex-col items-center justify-center px-6 text-center">
            <div
              className="flex h-14 w-14 items-center justify-center rounded-full"
              style={{ backgroundColor: C.emeraldLight, color: C.emerald }}
            >
              <FileText size={22} />
            </div>
            <h3 className="mt-4 text-sm font-semibold" style={{ color: C.ink }}>
              No services found
            </h3>
            <p className="mt-1.5 text-[13px]" style={{ color: C.muted }}>
              Try changing your search or filter.
            </p>
          </div>
        )}

        {!isLoading && !isError && filteredServices.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] border-collapse">
              <thead>
                <tr
                  style={{
                    borderBottom: `1px solid ${C.line}`,
                    backgroundColor: C.bg,
                  }}
                >
                  {[
                    "ID",
                    "Service",
                    "Description",
                    "Documents",
                    "Processing",
                    "Status",
                    "Actions",
                  ].map((column) => (
                    <th
                      key={column}
                      className="px-5 py-3.5 text-left text-[10px] font-semibold uppercase tracking-widest"
                      style={{ color: C.muted }}
                    >
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "#EFEDE6" }}>
                {filteredServices.map((service) => (
                  <tr
                    key={service.id}
                    className="group transition-colors"
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor =
                        "rgba(15,107,76,0.03)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = "transparent")
                    }
                  >
                    <td
                      className="px-5 py-4 text-xs font-medium"
                      style={{ color: C.faint }}
                    >
                      #{service.id}
                    </td>
                    <td className="max-w-[200px] px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold"
                          style={{
                            backgroundColor: C.emeraldLight,
                            color: C.emerald,
                          }}
                        >
                          {service.name?.[0]?.toUpperCase() || "S"}
                        </span>
                        <p
                          className="truncate text-[13px] font-semibold"
                          style={{ color: C.ink }}
                        >
                          {service.name}
                        </p>
                      </div>
                    </td>
                    <td className="max-w-[220px] px-5 py-4">
                      <p
                        className="truncate text-[13px]"
                        style={{ color: C.muted }}
                      >
                        {service.description}
                      </p>
                    </td>
                    <td className="max-w-[220px] px-5 py-4">
                      <p
                        className="truncate text-[13px]"
                        style={{ color: C.muted }}
                      >
                        {service.requiredDocuments}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className="inline-flex items-center gap-1.5 text-[13px]"
                        style={{ color: "#4B5A52" }}
                      >
                        <Clock size={13} style={{ color: C.gold }} />
                        {service.processingTime}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold"
                        style={
                          service.status === "ACTIVE"
                            ? {
                                backgroundColor: C.emeraldLight,
                                color: C.emerald,
                              }
                            : {
                                backgroundColor: "rgba(161,98,7,0.1)",
                                color: C.amber,
                              }
                        }
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            service.status === "ACTIVE" ? "animate-pulse" : ""
                          }`}
                          style={{
                            backgroundColor:
                              service.status === "ACTIVE" ? C.emerald : C.amber,
                          }}
                        />
                        {service.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1 opacity-70 transition-opacity group-hover:opacity-100">
                        <ActionButton
                          title="View"
                          onClick={() => openViewModal(service)}
                        >
                          <Eye size={15} strokeWidth={1.75} />
                        </ActionButton>
                        <ActionButton
                          title="Edit"
                          onClick={() => openEditModal(service)}
                        >
                          <Pencil size={15} strokeWidth={1.75} />
                        </ActionButton>
                        {service.status === "INACTIVE" ? (
                          <ActionButton
                            title="Activate"
                            onClick={() => handleActivate(service)}
                            disabled={activateMutation.isPending}
                          >
                            <RotateCcw size={15} strokeWidth={1.75} />
                          </ActionButton>
                        ) : (
                          <ActionButton
                            title="Deactivate"
                            onClick={() => openDeleteModal(service)}
                            disabled={deleteMutation.isPending}
                          >
                            <Power size={15} strokeWidth={1.75} />
                          </ActionButton>
                        )}
                        {service.status === "INACTIVE" && (
                          <ActionButton
                            title="Permanent delete"
                            danger
                            onClick={() => openPermanentDeleteModal(service)}
                            disabled={permanentDeleteMutation.isPending}
                          >
                            <Trash2 size={15} strokeWidth={1.75} />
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

      {/* Modals */}
      {(modal === "create" || modal === "edit") && (
        <ServiceFormModal
          title={
            modal === "create"
              ? "Create Government Service"
              : "Edit Government Service"
          }
          subtitle={
            modal === "create"
              ? "Add a new service with dynamic fields for citizens."
              : "Update this government service and its fields."
          }
          form={form}
          fieldForm={fieldForm}
          editingFieldIndex={editingFieldIndex}
          isPending={createMutation.isPending || updateMutation.isPending}
          onChange={handleChange}
          onFieldChange={handleFieldChange}
          onAddField={addField}
          onUpdateField={updateField}
          onEditField={editField}
          onRemoveField={removeField}
          onMoveField={moveField}
          activeStepIndex={activeStepIndex}
          onSelectStep={setActiveStepIndex}
          onAddStep={addStep}
          onUpdateStep={updateStep}
          onRemoveStep={removeStep}
          onResetField={resetFieldForm}
          onOptionsChange={handleOptionsChange}
          onValidationConfigChange={handleValidationConfigChange}
          onClose={closeModal}
          onSubmit={modal === "create" ? handleCreate : handleUpdate}
          submitText={modal === "create" ? "Create Service" : "Save Changes"}
        />
      )}

      {modal === "view" && selectedService && (
        <ViewServiceModal service={selectedService} onClose={closeModal} />
      )}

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

      {toast && (
        <div className="fixed inset-x-0 top-6 z-[100] flex justify-center px-4 sm:justify-end sm:pr-6">
          <div
            className="flex items-center gap-3 rounded-2xl border px-5 py-4 shadow-xl backdrop-blur-md transition-all"
            style={
              toast.type === "success"
                ? {
                    borderColor: C.line,
                    backgroundColor: "rgba(255,255,255,0.95)",
                  }
                : {
                    borderColor: "#FECACA",
                    backgroundColor: "rgba(254,242,242,0.95)",
                  }
            }
          >
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
              style={
                toast.type === "success"
                  ? { backgroundColor: C.emeraldLight, color: C.emerald }
                  : { backgroundColor: "#FEE2E2", color: "#DC2626" }
              }
            >
              {toast.type === "success" ? (
                <CheckCircle2 size={18} />
              ) : (
                <AlertCircle size={18} />
              )}
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: C.ink }}>
                {toast.type === "success" ? "Success" : "Something went wrong"}
              </p>
              <p className="text-xs" style={{ color: C.muted }}>
                {toast.message}
              </p>
            </div>
            <button
              onClick={() => setToast(null)}
              aria-label="Dismiss"
              className="ml-2 rounded-md p-1 hover:bg-black/5"
              style={{ color: C.faint }}
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

// ============================================
// COMPONENTS
// ============================================

function StatCard({
  title,
  value,
  icon,
  tint,
  trendLabel,
  trendUp,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  tint: "neutral" | "emerald" | "amber";
  trendLabel: string;
  trendUp: boolean;
}) {
  const tints: Record<string, { bg: string; fg: string }> = {
    neutral: { bg: "rgba(20,35,28,0.06)", fg: C.ink },
    emerald: { bg: C.emeraldLight, fg: C.emerald },
    amber: { bg: "rgba(161,98,7,0.12)", fg: C.amber },
  };
  const t = tints[tint];

  return (
    <div
      className="rounded-2xl bg-white p-6 shadow-sm transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
      style={{ border: `1px solid ${C.line}` }}
    >
      <div className="flex items-center justify-between">
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
          style={{ backgroundColor: t.bg, color: t.fg }}
        >
          {icon}
        </div>
        <span
          className="flex items-center gap-1 text-[11px] font-semibold"
          style={{ color: trendUp ? C.emerald : C.red }}
        >
          {trendUp ? (
            <TrendingUp size={13} strokeWidth={2} />
          ) : (
            <TrendingDown size={13} strokeWidth={2} />
          )}
          {trendLabel}
        </span>
      </div>
      <p
        className="mt-5 text-[2rem] font-bold leading-none"
        style={{ color: C.ink }}
      >
        {value}
      </p>
      <p className="mt-1.5 text-[12.5px]" style={{ color: C.muted }}>
        {title}
      </p>
    </div>
  );
}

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
      className="rounded-lg p-2 transition-colors disabled:cursor-not-allowed disabled:opacity-40"
      style={{ color: C.faint }}
      onMouseEnter={(e) => {
        if (disabled) return;
        e.currentTarget.style.backgroundColor = danger
          ? "#FEF2F2"
          : C.emeraldLight;
        e.currentTarget.style.color = danger ? "#DC2626" : C.emerald;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = "transparent";
        e.currentTarget.style.color = C.faint;
      }}
    >
      {children}
    </button>
  );
}

function ServiceFormModal({
  title,
  subtitle,
  form,
  fieldForm,
  editingFieldIndex,
  isPending,
  onChange,
  onFieldChange,
  onAddField,
  onUpdateField,
  onEditField,
  onRemoveField,
  onMoveField,
  activeStepIndex,
  onSelectStep,
  onAddStep,
  onUpdateStep,
  onRemoveStep,
  onResetField,
  onOptionsChange,
  onValidationConfigChange,
  onClose,
  onSubmit,
  submitText,
}: {
  title: string;
  subtitle: string;
  form: GovernmentServiceRequest;
  fieldForm: ServiceFieldRequest;
  editingFieldIndex: number | null;
  isPending: boolean;
  onChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
  onFieldChange: (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => void;
  onAddField: () => void;
  onUpdateField: () => void;
  onEditField: (index: number) => void;
  onRemoveField: (index: number) => void;
  onMoveField: (index: number, direction: "up" | "down") => void;
  activeStepIndex: number;
  onSelectStep: (index: number) => void;
  onAddStep: () => void;
  onUpdateStep: (index: number, patch: Partial<FormStepRequest>) => void;
  onRemoveStep: (index: number) => void;
  onResetField: () => void;
  onOptionsChange: (options: ServiceFieldRequest["options"]) => void;
  onValidationConfigChange: (validationConfig: string) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  submitText: string;
}) {
  const isEditing = editingFieldIndex !== null;
  const activeStep = form.steps[activeStepIndex];
  const activeFields = activeStep?.fields || [];
  const fileFieldCount = activeFields.filter(
    (field) => field.fieldType === "FILE"
  ).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: "rgba(20,35,28,0.4)" }}
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div
          className="flex shrink-0 items-center justify-between px-7 py-6"
          style={{ borderBottom: `1px solid ${C.line}` }}
        >
          <div className="flex items-center gap-3.5">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-2xl"
              style={{ backgroundColor: C.emeraldLight, color: C.emerald }}
            >
              <FileText size={18} />
            </span>
            <div>
              <h2 className="text-lg font-bold" style={{ color: C.ink }}>
                {title}
              </h2>
              <p className="mt-0.5 text-[13px]" style={{ color: C.muted }}>
                {subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            aria-label="Close"
            className="rounded-lg p-2 transition-colors hover:bg-[#FAF9F6] disabled:opacity-50"
            style={{ color: C.faint }}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="flex-1 overflow-y-auto px-7 py-6">
          <div className="space-y-4">
            <FormField
              label="Service Name"
              name="name"
              value={form.name}
              onChange={onChange}
              placeholder="Enter service name"
              disabled={isPending}
              required
            />
            <FormTextarea
              label="Description"
              name="description"
              value={form.description}
              onChange={onChange}
              placeholder="Describe the government service..."
              disabled={isPending}
              required
            />
            <FormTextarea
              label="Required Documents (Text Description)"
              name="requiredDocuments"
              value={form.requiredDocuments}
              onChange={onChange}
              placeholder="e.g., Birth certificate, passport photo, proof of address"
              disabled={isPending}
              required
            />
            <FormField
              label="Processing Time"
              name="processingTime"
              value={form.processingTime}
              onChange={onChange}
              placeholder="e.g., 5-10 working days"
              disabled={isPending}
              required
            />
          </div>

          <div className="mt-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold" style={{ color: C.ink }}>
                  Form steps
                </h3>
                <p className="mt-1 text-xs" style={{ color: C.muted }}>
                  Organize the citizen journey into clear sections.
                </p>
              </div>
              <button
                type="button"
                onClick={onAddStep}
                disabled={isPending}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-white"
                style={{ backgroundColor: C.emerald }}
              >
                <Plus size={14} /> Add step
              </button>
            </div>
            <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
              {form.steps.map((step, index) => (
                <div
                  key={`${step.title}-${index}`}
                  className="flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1"
                  style={{
                    borderColor: index === activeStepIndex ? C.emerald : C.line,
                    backgroundColor:
                      index === activeStepIndex ? C.emeraldLight : C.panel,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onSelectStep(index)}
                    className="max-w-[150px] truncate px-1.5 py-1 text-xs font-semibold"
                    style={{
                      color:
                        index === activeStepIndex ? C.emeraldDark : C.muted,
                    }}
                  >
                    {index + 1}. {step.title || "Untitled step"}
                  </button>
                  {form.steps.length > 1 && (
                    <button
                      type="button"
                      title="Remove step"
                      onClick={() => onRemoveStep(index)}
                      className="rounded p-1"
                      style={{ color: C.faint }}
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            {activeStep && (
              <div
                className="mb-5 grid gap-3 rounded-xl p-4 sm:grid-cols-2"
                style={{
                  backgroundColor: "rgba(250,249,246,0.6)",
                  border: `1px solid ${C.line}`,
                }}
              >
                <FormField
                  label="Step title"
                  name="stepTitle"
                  value={activeStep.title}
                  onChange={(event) =>
                    onUpdateStep(activeStepIndex, { title: event.target.value })
                  }
                  placeholder="e.g., Personal information"
                  disabled={isPending}
                  required
                />
                <FormField
                  label="Step description"
                  name="stepDescription"
                  value={activeStep.description}
                  onChange={(event) =>
                    onUpdateStep(activeStepIndex, {
                      description: event.target.value,
                    })
                  }
                  placeholder="What should the citizen provide?"
                  disabled={isPending}
                  required={false}
                />
              </div>
            )}
            <div
              className="flex items-center justify-between pb-3"
              style={{ borderBottom: `1px solid ${C.line}` }}
            >
              <div className="flex items-center gap-2">
                <List size={16} style={{ color: C.muted }} />
                <h3 className="text-sm font-semibold" style={{ color: C.ink }}>
                  Application Fields
                </h3>
                <span
                  className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                  style={{ backgroundColor: C.emeraldLight, color: C.emerald }}
                >
                  {activeFields.length}
                </span>
                {fileFieldCount > 0 && (
                  <span
                    className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                    style={{ backgroundColor: "#DBEAFE", color: "#2563EB" }}
                  >
                    📄 {fileFieldCount} file field(s)
                  </span>
                )}
              </div>
              <span className="text-xs" style={{ color: C.muted }}>
                Define what citizens will fill out
              </span>
            </div>

            <div
              className="mt-3 rounded-lg p-3 text-xs"
              style={{
                backgroundColor: C.emeraldLight,
                color: C.emeraldDark,
              }}
            >
              <p className="font-medium">💡 Tip for document uploads:</p>
              <p className="mt-0.5">
                To allow citizens to upload files, add a field with type{" "}
                <strong>"FILE"</strong> below. The "Required Documents" field
                above is just text description.
              </p>
            </div>

            <div className="mt-3 space-y-2">
              {activeFields.length === 0 ? (
                <div className="py-6 text-center">
                  <div className="flex justify-center">
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-full"
                      style={{
                        backgroundColor: C.emeraldLight,
                        color: C.emerald,
                      }}
                    >
                      <List size={20} />
                    </div>
                  </div>
                  <p
                    className="mt-3 text-sm font-medium"
                    style={{ color: C.ink }}
                  >
                    No fields added yet
                  </p>
                  <p className="mt-1 text-xs" style={{ color: C.muted }}>
                    Add fields below to build your application form
                  </p>
                </div>
              ) : (
                activeFields.map((field, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 transition-colors hover:bg-[#FAF9F6]"
                    style={{ border: `1px solid ${C.line}` }}
                  >
                    <span className="cursor-move" style={{ color: C.faint }}>
                      <GripVertical size={14} />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className="text-sm font-medium"
                          style={{ color: C.ink }}
                        >
                          {field.fieldName}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[9px] font-medium uppercase ${
                            field.fieldType === "FILE"
                              ? "bg-blue-100 text-blue-700"
                              : ""
                          }`}
                          style={
                            field.fieldType === "FILE"
                              ? { backgroundColor: "#DBEAFE", color: "#2563EB" }
                              : {
                                  backgroundColor: C.emeraldLight,
                                  color: C.emerald,
                                }
                          }
                        >
                          {field.fieldType}
                          {field.fieldType === "FILE" && " 📄"}
                        </span>
                        {field.required && (
                          <span
                            className="text-[10px]"
                            style={{ color: C.red }}
                          >
                            Required
                          </span>
                        )}
                      </div>
                      {field.options && field.options.length > 0 && (
                        <p
                          className="truncate text-xs"
                          style={{ color: C.muted }}
                        >
                          Options:{" "}
                          {field.options
                            .map((option) => option.label)
                            .join(", ")}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => onMoveField(index, "up")}
                        disabled={index === 0}
                        className="rounded p-1 transition-colors hover:bg-[#F3F4F6] disabled:opacity-30"
                        style={{ color: C.muted }}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => onMoveField(index, "down")}
                        disabled={index === activeFields.length - 1}
                        className="rounded p-1 transition-colors hover:bg-[#F3F4F6] disabled:opacity-30"
                        style={{ color: C.muted }}
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditField(index)}
                        className="rounded p-1 transition-colors hover:bg-[#F3F4F6]"
                        style={{ color: C.muted }}
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveField(index)}
                        className="rounded p-1 transition-colors hover:bg-red-50"
                        style={{ color: C.muted }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.color = C.red)
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.color = C.muted)
                        }
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div
              className="mt-4 rounded-xl p-4"
              style={{
                backgroundColor: "rgba(250,249,246,0.6)",
                border: `1px solid ${C.line}`,
              }}
            >
              <p
                className="mb-3 text-xs font-medium"
                style={{ color: C.muted }}
              >
                {isEditing ? "Edit Field" : "Add New Field"}
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormField
                  label="Field Name"
                  name="fieldName"
                  value={fieldForm.fieldName}
                  onChange={
                    onFieldChange as (
                      e: React.ChangeEvent<HTMLInputElement>,
                    ) => void
                  }
                  placeholder="e.g., Full Name"
                  disabled={isPending}
                  required={false}
                />
                <FormField
                  label="Stable field key"
                  name="fieldKey"
                  value={fieldForm.fieldKey}
                  onChange={
                    onFieldChange as (
                      e: React.ChangeEvent<HTMLInputElement>,
                    ) => void
                  }
                  placeholder="e.g., full_name"
                  disabled={isPending}
                  required={false}
                />
                <FormField
                  label="Citizen-facing label"
                  name="label"
                  value={fieldForm.label}
                  onChange={
                    onFieldChange as (
                      e: React.ChangeEvent<HTMLInputElement>,
                    ) => void
                  }
                  placeholder="e.g., Full name"
                  disabled={isPending}
                  required={false}
                />
                <div>
                  <label
                    htmlFor="fieldType"
                    className="mb-1.5 block text-[13px] font-medium"
                    style={{ color: "#4B5A52" }}
                  >
                    Field Type
                  </label>
                  <select
                    id="fieldType"
                    name="fieldType"
                    value={fieldForm.fieldType}
                    onChange={onFieldChange}
                    disabled={isPending}
                    className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm outline-none transition-shadow disabled:bg-[#FAF9F6]"
                    style={{ border: `1px solid ${C.line}`, color: C.ink }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = C.emerald;
                      e.currentTarget.style.boxShadow = `0 0 0 4px ${C.emeraldLight}`;
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = C.line;
                      e.currentTarget.style.boxShadow = "none";
                    }}
                  >
                    {FIELD_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type} {type === "FILE" && "📄 (Upload)"}
                      </option>
                    ))}
                  </select>
                  {fieldForm.fieldType === "FILE" && (
                    <p className="mt-1 text-xs" style={{ color: C.muted }}>
                      Citizens will be able to upload files for this field
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <label
                    className="flex items-center gap-2 text-sm"
                    style={{ color: "#4B5A52" }}
                  >
                    <input
                      type="checkbox"
                      name="required"
                      checked={fieldForm.required}
                      onChange={onFieldChange}
                      disabled={isPending}
                      className="h-4 w-4 rounded"
                      style={{ accentColor: C.emerald }}
                    />
                    Required
                  </label>
                </div>
                {(fieldForm.fieldType === "SELECT" ||
                  fieldForm.fieldType === "RADIO") && (
                  <FieldOptionsEditor
                    options={fieldForm.options}
                    onChange={onOptionsChange}
                    disabled={isPending}
                  />
                )}
                <FormField
                  label="Help text"
                  name="helpText"
                  value={fieldForm.helpText}
                  onChange={
                    onFieldChange as (
                      e: React.ChangeEvent<HTMLInputElement>,
                    ) => void
                  }
                  placeholder="Explain what the citizen should enter"
                  disabled={isPending}
                  required={false}
                />
                <ValidationRuleEditor
                  value={fieldForm.validationConfig}
                  onChange={onValidationConfigChange}
                  fieldType={fieldForm.fieldType}
                  disabled={isPending}
                />
              </div>
              <div className="mt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onResetField}
                  className="rounded-xl px-4 py-2 text-sm font-medium transition-colors hover:bg-[#FAF9F6]"
                  style={{ border: `1px solid ${C.line}`, color: "#4B5A52" }}
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (isEditing) {
                      onUpdateField();
                    } else {
                      onAddField();
                    }
                  }}
                  disabled={!fieldForm.fieldName.trim() || isPending}
                  className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors disabled:opacity-50"
                  style={{ backgroundColor: C.emerald }}
                  onMouseEnter={(e) =>
                    !isPending &&
                    fieldForm.fieldName.trim() &&
                    (e.currentTarget.style.backgroundColor = C.emeraldDark)
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = C.emerald)
                  }
                >
                  {isEditing ? (
                    <>
                      <CheckCircle2 size={14} />
                      Update Field
                    </>
                  ) : (
                    <>
                      <Plus size={14} />
                      Add Field
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <div
            className="mt-6 flex justify-end gap-3 pt-6"
            style={{ borderTop: `1px solid ${C.line}` }}
          >
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="rounded-xl px-4 py-2.5 text-[13px] font-medium transition-colors hover:bg-[#FAF9F6] disabled:opacity-50"
              style={{ border: `1px solid ${C.line}`, color: "#4B5A52" }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="flex min-w-[140px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm transition-colors disabled:opacity-60"
              style={{ backgroundColor: C.emerald }}
              onMouseEnter={(e) =>
                !isPending &&
                (e.currentTarget.style.backgroundColor = C.emeraldDark)
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = C.emerald)
              }
            >
              {isPending ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <CheckCircle2 size={15} />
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

function FormField({
  label,
  name,
  value,
  onChange,
  placeholder,
  disabled,
  required = true,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  disabled: boolean;
  required?: boolean;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-1.5 block text-[13px] font-medium"
        style={{ color: "#4B5A52" }}
      >
        {label}
        {required && <span style={{ color: C.red }}> *</span>}
      </label>
      <input
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm outline-none transition-shadow disabled:bg-[#FAF9F6]"
        style={{ border: `1px solid ${C.line}`, color: C.ink }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = C.emerald;
          e.currentTarget.style.boxShadow = `0 0 0 4px ${C.emeraldLight}`;
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = C.line;
          e.currentTarget.style.boxShadow = "none";
        }}
      />
    </div>
  );
}

function FormTextarea({
  label,
  name,
  value,
  onChange,
  placeholder,
  disabled,
  required = true,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder: string;
  disabled: boolean;
  required?: boolean;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-1.5 block text-[13px] font-medium"
        style={{ color: "#4B5A52" }}
      >
        {label}
        {required && <span style={{ color: C.red }}> *</span>}
      </label>
      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={3}
        required={required}
        disabled={disabled}
        className="w-full resize-none rounded-xl bg-white px-3.5 py-2.5 text-sm outline-none transition-shadow disabled:bg-[#FAF9F6]"
        style={{ border: `1px solid ${C.line}`, color: C.ink }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = C.emerald;
          e.currentTarget.style.boxShadow = `0 0 0 4px ${C.emeraldLight}`;
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = C.line;
          e.currentTarget.style.boxShadow = "none";
        }}
      />
    </div>
  );
}

function ViewServiceModal({
  service,
  onClose,
}: {
  service: GovernmentServiceResponse;
  onClose: () => void;
}) {
  const displayFields = service.applicationFields || [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: "rgba(20,35,28,0.4)" }}
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div
          className="flex items-center justify-between px-7 py-6"
          style={{ borderBottom: `1px solid ${C.line}` }}
        >
          <div className="flex items-center gap-3.5">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-2xl"
              style={{ backgroundColor: C.emeraldLight, color: C.emerald }}
            >
              <Eye size={18} />
            </span>
            <div>
              <p
                className="text-[10px] font-semibold uppercase tracking-widest"
                style={{ color: C.gold }}
              >
                Government Service
              </p>
              <h2 className="mt-0.5 text-lg font-bold" style={{ color: C.ink }}>
                Service Details
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-2 transition-colors hover:bg-[#FAF9F6]"
            style={{ color: C.faint }}
          >
            <X size={18} />
          </button>
        </div>
        <div className="max-h-[60vh] overflow-y-auto px-7 py-6">
          <div className="space-y-5">
            <Detail label="Service Name" value={service.name} />
            <Detail label="Description" value={service.description} />
            <Detail
              label="Required Documents"
              value={service.requiredDocuments}
            />
            <Detail label="Processing Time" value={service.processingTime} />
            <div>
              <p
                className="mb-2 text-xs font-medium"
                style={{ color: C.faint }}
              >
                Status
              </p>
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
                style={
                  service.status === "ACTIVE"
                    ? { backgroundColor: C.emeraldLight, color: C.emerald }
                    : { backgroundColor: "rgba(161,98,7,0.1)", color: C.amber }
                }
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor:
                      service.status === "ACTIVE" ? C.emerald : C.amber,
                  }}
                />
                {service.status}
              </span>
            </div>

            <div>
              <p
                className="mb-3 text-xs font-medium"
                style={{ color: C.faint }}
              >
                Application Fields ({displayFields.length})
              </p>
              {displayFields.length > 0 ? (
                <div className="space-y-2">
                  {displayFields.map((field, index) => (
                    <div
                      key={field.id || index}
                      className="rounded-lg px-3 py-2"
                      style={{
                        backgroundColor: "rgba(250,249,246,0.6)",
                        border: `1px solid ${C.line}`,
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className="text-sm font-medium"
                            style={{ color: C.ink }}
                          >
                            {field.fieldName}
                          </span>
                          <span
                            className="rounded-full px-2 py-0.5 text-[9px] font-medium uppercase"
                            style={{
                              backgroundColor: C.emeraldLight,
                              color: C.emerald,
                            }}
                          >
                            {field.fieldType}
                            {field.fieldType === "FILE" && " 📄"}
                          </span>
                          {field.required && (
                            <span
                              className="text-[10px]"
                              style={{ color: C.red }}
                            >
                              Required
                            </span>
                          )}
                        </div>
                        <span
                          className="text-[10px]"
                          style={{ color: C.faint }}
                        >
                          Order #{field.displayOrder || index + 1}
                        </span>
                      </div>
                      {field.options && field.options.length > 0 && (
                        <p className="mt-1 text-xs" style={{ color: C.muted }}>
                          Options:{" "}
                          {field.options
                            .map((option) => option.label)
                            .join(", ")}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm" style={{ color: C.muted }}>
                  No fields defined for this service.
                </p>
              )}
            </div>
          </div>
        </div>
        <div
          className="px-7 py-5 text-right"
          style={{ borderTop: `1px solid ${C.line}` }}
        >
          <button
            onClick={onClose}
            className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors"
            style={{ backgroundColor: C.emerald }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = C.emeraldDark)
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = C.emerald)
            }
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="mb-1 text-xs font-medium" style={{ color: C.faint }}>
        {label}
      </p>
      <p className="text-sm leading-6" style={{ color: C.ink }}>
        {value}
      </p>
    </div>
  );
}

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
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: "rgba(20,35,28,0.45)" }}
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl">
        <div
          className="flex h-12 w-12 items-center justify-center rounded-full"
          style={
            danger
              ? { backgroundColor: "#FEF2F2", color: "#DC2626" }
              : { backgroundColor: C.emeraldLight, color: C.emerald }
          }
        >
          {icon}
        </div>
        <h2 className="mt-5 text-lg font-semibold" style={{ color: C.ink }}>
          {title}
        </h2>
        <p className="mt-2 text-sm leading-6" style={{ color: C.muted }}>
          {description}
        </p>
        <div className="mt-7 flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={isPending}
            className="rounded-xl px-4 py-2.5 text-sm font-medium transition-colors hover:bg-[#FAF9F6] disabled:opacity-50"
            style={{ border: `1px solid ${C.line}`, color: "#4B5A52" }}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isPending}
            className="flex min-w-[150px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors disabled:opacity-60"
            style={{ backgroundColor: danger ? "#DC2626" : C.emerald }}
            onMouseEnter={(e) =>
              !isPending &&
              (e.currentTarget.style.backgroundColor = danger
                ? "#B91C1C"
                : C.emeraldDark)
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = danger
                ? "#DC2626"
                : C.emerald)
            }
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