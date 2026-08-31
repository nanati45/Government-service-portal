"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileUp,
  Loader2,
  WifiOff,
  Save,
  AlertCircle,
} from "lucide-react";

import { useSubmitApplication } from "@/services/application/hooks/useApplications";
import { useGetActiveGovernmentServices } from "@/services/government-service/hooks/useGovernmentServices";
import type { ApplicationRequest } from "@/services/application/types/application.types";
import ApplicationReviewSummary from "@/components/citizen/ApplicationReviewSummary";
import {
  isCloudinaryConfigured,
  uploadFileToCloudinary,
} from "@/services/upload/cloudinary.api";
import { useMyApplications } from "@/services/application/hooks/useApplications";

const C = {
  bg: "#F9FAFB",
  ink: "#111827",
  muted: "#6B7280",
  faint: "#9CA3AF",
  line: "#F3F4F6",
  emerald: "#16A34A",
  emeraldDark: "#15803D",
  emeraldLight: "#F0FDF4",
  gold: "#D97706",
  red: "#DC2626",
  redLight: "#FEE2E2",
  white: "#FFFFFF",
  yellow: "#D97706",
  yellowLight: "#FEF3C7",
  blue: "#3B82F6",
  blueLight: "#DBEAFE",
};

const DB_NAME = "GovPortalDB";
const DB_VERSION = 1;
const STORE_NAME = "applicationDrafts";

interface ApplicationDraft {
  id: string;
  form: Record<string, unknown>;
  fileNames: Record<string, string[]>;
  step: number;
  updatedAt: string;
}

function getDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") {
      reject(new Error("IndexedDB is not available on the server."));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(
        request.error || new Error("Unable to open local application storage."),
      );
    };
  });
}

async function getApplicationDraft(
  id: string,
): Promise<ApplicationDraft | undefined> {
  try {
    const db = await getDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readonly");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(id);

      request.onsuccess = () => {
        resolve(request.result as ApplicationDraft | undefined);
      };

      request.onerror = () => {
        reject(
          request.error || new Error("Unable to load your saved application."),
        );
      };
    });
  } catch (error) {
    console.error("Failed to get application draft:", error);
    return undefined;
  }
}

async function saveApplicationDraft(draft: ApplicationDraft): Promise<void> {
  try {
    const db = await getDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put(draft);

      request.onsuccess = () => {
        resolve();
      };

      request.onerror = () => {
        reject(
          request.error || new Error("Unable to save your application draft."),
        );
      };
    });
  } catch (error) {
    console.error("Failed to save application draft:", error);
  }
}

async function deleteApplicationDraft(id: string): Promise<void> {
  try {
    const db = await getDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(id);

      request.onsuccess = () => {
        resolve();
      };

      request.onerror = () => {
        reject(
          request.error || new Error("Unable to remove the saved application."),
        );
      };
    });
  } catch (error) {
    console.error("Failed to delete application draft:", error);
  }
}

export default function ApplicationFormPage() {
  const params = useParams<{ id: string }>();

  const serviceId = Number(params.id);
  const draftId = `draft-${serviceId}`;

  const submitApplication = useSubmitApplication();
  const { data: applications = [], isLoading: isLoadingApps } = useMyApplications();

  const { data: services = [], isLoading, isError } = useGetActiveGovernmentServices();

  const service = services.find((item) => item.id === serviceId);

  // Get steps from service or use default
  const configuredSteps = service?.steps || [];
  const hasReviewStep = configuredSteps.some((formStep) =>
    formStep.title.toLowerCase().includes("review"),
  );
  
  const formSteps =
    configuredSteps.length > 0
      ? hasReviewStep
        ? configuredSteps
        : [
            ...configuredSteps,
            {
              id: -1,
              title: "Review & submit",
              description: null,
              displayOrder: configuredSteps.length + 1,
              fields: [],
            },
          ]
      : [];

  // Get all fields from steps or fallback to applicationFields
  const fields = useMemo(
    () =>
      formSteps.length > 0
        ? formSteps.flatMap((formStep) => formStep.fields)
        : service?.applicationFields || [],
    [formSteps, service?.applicationFields],
  );

  const stepLabels =
    formSteps.length > 0
      ? formSteps.map((formStep) => formStep.title)
      : ["Application details", "Documents", "Review & submit"];

  const [step, setStep] = useState(0);
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [files, setFiles] = useState<Record<string, string[]>>({});

  const [actualFiles, setActualFiles] = useState<Record<string, File[]>>({});

  const [submittedReference, setSubmittedReference] = useState<string | null>(
    null,
  );
  const [isOnline, setIsOnline] = useState(true);
  const [showSavedMessage, setShowSavedMessage] = useState(false);
  const [draftLoaded, setDraftLoaded] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitErrorType, setSubmitErrorType] = useState<
    "error" | "warning" | "info" | null
  >(null);

  const [uploadingField, setUploadingField] = useState<string | null>(null);

  const hasActiveApplication = useMemo(() => {
    if (!applications || applications.length === 0) return false;
    
    return applications.some(
      (app) =>
        app.serviceId === serviceId &&
        (app.status === "PENDING" ||
          app.status === "UNDER_REVIEW" ||
          app.status === "APPROVED")
    );
  }, [applications, serviceId]);

  const existingApplication = useMemo(() => {
    if (!applications || applications.length === 0) return null;
    
    return applications.find(
      (app) =>
        app.serviceId === serviceId &&
        (app.status === "PENDING" ||
          app.status === "UNDER_REVIEW" ||
          app.status === "APPROVED")
    );
  }, [applications, serviceId]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    setIsOnline(navigator.onLine);

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    if (fields.length === 0) return;
    if (Object.keys(form).length > 0) return;

    const initialForm: Record<string, unknown> = {};

    fields.forEach((field) => {
      if (field.fieldType === "CHECKBOX") {
        initialForm[field.fieldName] = false;
      } else if (field.fieldType === "FILE") {
        initialForm[field.fieldName] = [];
      } else {
        initialForm[field.fieldName] = "";
      }
    });

    setForm(initialForm);
  }, [fields, form]);

  useEffect(() => {
    let cancelled = false;

    async function restoreDraft() {
      if (!serviceId || serviceId <= 0) {
        if (!cancelled) setDraftLoaded(true);
        return;
      }

      try {
        const draft = await getApplicationDraft(draftId);

        if (cancelled) return;

        if (draft) {
          setForm(draft.form || {});
          setFiles(draft.fileNames || {});
          setStep(
            Math.min(
              Math.max(Number(draft.step) || 0, 0),
              Math.max(stepLabels.length - 1, 0),
            ),
          );
        }
      } catch (error) {
        console.error("Failed to restore application draft:", error);
      } finally {
        if (!cancelled) setDraftLoaded(true);
      }
    }

    restoreDraft();

    return () => {
      cancelled = true;
    };
  }, [draftId, serviceId, stepLabels.length]);

  useEffect(() => {
    if (!draftLoaded) return;
    if (!serviceId || serviceId <= 0) return;
    if (Object.keys(form).length === 0) return;

    let cancelled = false;

    const timeoutId = setTimeout(async () => {
      try {
        await saveApplicationDraft({
          id: draftId,
          form,
          fileNames: files,
          step,
          updatedAt: new Date().toISOString(),
        });

        if (!cancelled) {
          setShowSavedMessage(true);
          setTimeout(() => {
            if (!cancelled) setShowSavedMessage(false);
          }, 1500);
        }
      } catch (error) {
        console.error("Failed to save draft:", error);
      }
    }, 500);

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [form, files, step, draftId, serviceId, draftLoaded]);

  const update = (fieldName: string, value: unknown) => {
    setForm((current) => ({
      ...current,
      [fieldName]: value,
    }));
    setSubmitError(null);
    setSubmitErrorType(null);
  };

  const getFieldValue = (fieldName: string) => {
    return form[fieldName];
  };

  const getFileValue = (fieldName: string) => {
    return files[fieldName] || [];
  };

  const handleFileUpload = async (
    fieldName: string,
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const selectedFiles = Array.from(event.target.files || []);
    if (selectedFiles.length === 0) return;

    setUploadingField(fieldName);
    setSubmitError(null);
    setSubmitErrorType(null);

    try {
      const storedValues: string[] = [];
      const fileObjects: File[] = [];

      for (const file of selectedFiles) {
        if (isCloudinaryConfigured()) {
          const url = await uploadFileToCloudinary(file);
          storedValues.push(url);
        } else {
          storedValues.push(file.name);
          fileObjects.push(file);
        }
      }

      const existing = files[fieldName] || [];
      const combined = [...existing, ...storedValues];

      setFiles((current) => ({
        ...current,
        [fieldName]: combined,
      }));

      const existingFiles = actualFiles[fieldName] || [];
      const combinedFiles = [...existingFiles, ...fileObjects];
      setActualFiles((current) => ({
        ...current,
        [fieldName]: combinedFiles,
      }));

      update(fieldName, combined.join(", "));
    } catch (error) {
      console.error("File upload failed:", error);
      setSubmitErrorType("error");
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Unable to upload one or more files. Please try again.",
      );
    } finally {
      setUploadingField(null);
      event.target.value = "";
    }
  };

  const removeFile = (fieldName: string, index: number) => {
    const currentFiles = files[fieldName] || [];
    const newFiles = currentFiles.filter((_, i) => i !== index);

    setFiles((current) => ({
      ...current,
      [fieldName]: newFiles,
    }));

    const currentActualFiles = actualFiles[fieldName] || [];
    const newActualFiles = currentActualFiles.filter((_, i) => i !== index);
    setActualFiles((current) => ({
      ...current,
      [fieldName]: newActualFiles,
    }));

    update(fieldName, newFiles.join(", "));
  };

  const validationMessage = useMemo(() => {
    if (step < stepLabels.length - 1) {
      const requiredFields = currentFields.filter(
        (field) => field.required && field.fieldType !== "FILE",
      );

      for (const field of requiredFields) {
        const value = getFieldValue(field.fieldName);

        if (
          value === undefined ||
          value === null ||
          (typeof value === "string" && value.trim().length === 0)
        ) {
          return `"${field.fieldName}" is required.`;
        }

        if (
          field.fieldType === "EMAIL" &&
          typeof value === "string" &&
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
        ) {
          return `"${field.fieldName}" must be a valid email address.`;
        }

        if (
          field.fieldType === "PHONE" &&
          typeof value === "string" &&
          !/^[0-9+() -]{7,20}$/.test(value)
        ) {
          return `"${field.fieldName}" must be a valid phone number.`;
        }

        if (
          field.fieldType === "DATE" &&
          typeof value === "string" &&
          value &&
          Number.isNaN(new Date(value).getTime())
        ) {
          return `"${field.fieldName}" must be a valid date.`;
        }
      }
    }

    if (step < stepLabels.length - 1) {
      const requiredFileFields = currentFields.filter(
        (field) => field.required && field.fieldType === "FILE",
      );

      for (const field of requiredFileFields) {
        const fileList = getFileValue(field.fieldName);
        if (!fileList || fileList.length === 0) {
          return `"${field.fieldName}" is required. Please upload a file.`;
        }
      }
    }

    return "";
  }, [step, currentFields, stepLabels.length, form, files]);

  const canContinue = !validationMessage;

  const getErrorMessage = (error: Error): { message: string; type: "error" | "warning" | "info" } => {
    const errorMessage = error.message.toLowerCase();

    if (
      errorMessage.includes("already have an active application") ||
      errorMessage.includes("already submitted") ||
      errorMessage.includes("active application") ||
      errorMessage.includes("duplicate")
    ) {
      return {
        message: "You already have an active application for this service. Please check 'My Applications' for the status.",
        type: "warning"
      };
    }

    if (errorMessage.includes("validation")) {
      return {
        message: "Some application information is invalid. Please go back and check the required fields.",
        type: "error"
      };
    }

    if (errorMessage.includes("government service not found") || errorMessage.includes("service not found")) {
      return {
        message: "This government service could not be found. Please return to the service list and try again.",
        type: "error"
      };
    }

    if (errorMessage.includes("not accepting")) {
      return {
        message: "This government service is currently not accepting applications.",
        type: "warning"
      };
    }

    if (errorMessage.includes("403") || errorMessage.includes("unauthorized") || errorMessage.includes("expired")) {
      return {
        message: "Your session has expired or you do not have permission to submit this application. Please log in again.",
        type: "error"
      };
    }

    if (errorMessage.includes("500") || errorMessage.includes("internal server")) {
      return {
        message: "The server could not process your application right now. Your draft is still saved locally. Please try again later.",
        type: "error"
      };
    }

    if (errorMessage.includes("network") || errorMessage.includes("connection") || errorMessage.includes("fetch")) {
      return {
        message: "Network error. Please check your internet connection and try again.",
        type: "error"
      };
    }

    if (errorMessage.includes("too many") || errorMessage.includes("rate limit")) {
      return {
        message: "Too many requests. Please wait a moment and try again.",
        type: "warning"
      };
    }

    return {
      message: error.message || "We could not submit your application. Please check your information and try again.",
      type: "error"
    };
  };

  const submit = () => {
    setSubmitError(null);
    setSubmitErrorType(null);

    if (!navigator.onLine) {
      setSubmitErrorType("error");
      setSubmitError(
        "You are offline. Your application has been saved as a draft. Please reconnect to submit."
      );
      return;
    }

    if (validationMessage) {
      setSubmitErrorType("error");
      setSubmitError(validationMessage);
      return;
    }

    if (!serviceId || serviceId <= 0) {
      setSubmitErrorType("error");
      setSubmitError(
        "Invalid government service. Please return to the service list and try again."
      );
      return;
    }

    if (hasActiveApplication && existingApplication) {
      setSubmitErrorType("warning");
      setSubmitError(
        `You already have an active application for "${service?.name}". ` +
        `Status: ${existingApplication.status}. ` +
        `Please check "My Applications" for updates.`
      );
      return;
    }

    const formData: Record<string, string> = {};

    Object.entries(form).forEach(([fieldName, value]) => {
      if (Array.isArray(value)) {
        formData[fieldName] = value.join(", ");
      } else if (value === null || value === undefined) {
        formData[fieldName] = "";
      } else if (typeof value === "boolean") {
        formData[fieldName] = value ? "true" : "false";
      } else {
        formData[fieldName] = String(value);
      }
    });

    const applicationData: ApplicationRequest = {
      serviceId,
      formData,
      message: `I am applying for ${service?.name || "this government service"}.`,
    };

    const formDataObj = new FormData();

    formDataObj.append("application", JSON.stringify(applicationData));

    Object.values(actualFiles).forEach((fileArray) => {
      fileArray.forEach((file) => {
        formDataObj.append("documents", file);
      });
    });

    submitApplication.mutate(formDataObj, {
      onSuccess: async (application: any) => {
        try {
          await deleteApplicationDraft(draftId);
        } catch (error) {
          console.error("Failed to delete draft:", error);
        }

        const referenceNumber =
          application?.referenceNumber ||
          application?.data?.referenceNumber ||
          "Application Submitted";

        setSubmittedReference(referenceNumber);
        setSubmitError(null);
        setSubmitErrorType(null);
      },

      onError: (error) => {
        const { message, type } = getErrorMessage(
          error instanceof Error ? error : new Error("Unknown error occurred")
        );

        setSubmitErrorType(type);
        setSubmitError(message);
      },
    });
  };

  if (submittedReference) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div
          className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-sm"
          style={{ border: `1px solid ${C.line}` }}
        >
          <div
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-full"
            style={{ backgroundColor: C.emeraldLight, color: C.emerald }}
          >
            <Check size={28} />
          </div>

          <h1 className="mt-5 text-2xl font-bold" style={{ color: C.ink }}>
            Application submitted
          </h1>

          <p className="mt-2 text-sm" style={{ color: C.muted }}>
            Your application was successfully submitted. Keep this reference
            number for your records.
          </p>

          <p
            className="mt-5 rounded-lg px-4 py-3 font-mono text-lg font-semibold"
            style={{ backgroundColor: C.bg, color: C.emerald }}
          >
            {submittedReference}
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/dashboard/citizen/applications"
              className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition"
              style={{
                backgroundColor: C.emerald,
              }}
              onMouseEnter={(event) => {
                event.currentTarget.style.backgroundColor = C.emeraldDark;
              }}
              onMouseLeave={(event) => {
                event.currentTarget.style.backgroundColor = C.emerald;
              }}
            >
              View My Applications
            </Link>
            <Link
              href="/dashboard/citizen"
              className="inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition"
              style={{
                borderColor: C.line,
                color: C.muted,
              }}
            >
              Back to dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading || isLoadingApps) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 text-[13px]" style={{ color: C.muted }}>
          <Loader2 size={18} className="animate-spin" style={{ color: C.emerald }} />
          <span>Loading service details...</span>
        </div>
      </div>
    );
  }

  // Service unavailable
  if (!service || Number.isNaN(serviceId) || serviceId <= 0) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full" style={{ backgroundColor: C.redLight, color: C.red }}>
          <AlertCircle size={24} />
        </div>
        <h1 className="mt-5 text-xl font-bold" style={{ color: C.ink }}>
          Service unavailable
        </h1>
        <p className="mt-2 text-sm" style={{ color: C.muted }}>
          {isError
            ? "We could not load this service right now. Please try again."
            : "This government service could not be found or is no longer accepting applications."}
        </p>
        <Link
          href="/dashboard/citizen/services"
          className="mt-6 inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition"
          style={{ backgroundColor: C.emerald }}
        >
          <ArrowLeft size={14} />
          Back to services
        </Link>
      </div>
    );
  }

  const currentTextFields = currentFields.filter(
    (field) => field.fieldType !== "FILE",
  );
  const currentFileFields = currentFields.filter(
    (field) => field.fieldType === "FILE",
  );

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p
            className="text-[11px] font-semibold uppercase tracking-widest"
            style={{ color: C.gold }}
          >
            {service.name}
          </p>

          <h1 className="mt-1.5 text-2xl font-bold" style={{ color: C.ink }}>
            Complete your application
          </h1>

          <p className="mt-0.5 text-[13px]" style={{ color: C.muted }}>
            Fill in your details to apply for this service.
          </p>
        </div>

        <Link
          href="/dashboard/citizen/services"
          className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[12px] font-semibold transition"
          style={{ border: `1px solid ${C.line}`, color: C.muted }}
        >
          <ArrowLeft size={13} />
          Back
        </Link>
      </div>

      {hasActiveApplication && existingApplication && (
        <div
          className="mt-4 rounded-xl border p-4"
          style={{
            borderColor: "#FDE68A",
            backgroundColor: "#FFFBEB",
          }}
        >
          <div className="flex items-start gap-3">
            <AlertCircle size={20} style={{ color: C.yellow }} />
            <div>
              <p className="font-semibold" style={{ color: "#92400E" }}>
                You already have an active application for this service
              </p>
              <p className="mt-1 text-sm" style={{ color: "#78350F" }}>
                Status: <span className="font-medium">{existingApplication.status}</span>
                {" • "}
                Reference: <span className="font-mono">{existingApplication.referenceNumber}</span>
              </p>
              <Link
                href={`/dashboard/citizen/applications/${existingApplication.id}`}
                className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium transition hover:opacity-80"
                style={{ color: C.emerald }}
              >
                View existing application
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      )}

      <div
        className="mt-4 rounded-xl p-4"
        style={{ backgroundColor: C.emeraldLight }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-semibold" style={{ color: C.emeraldDark }}>
              {service.name}
            </p>
            <p className="text-xs" style={{ color: C.muted }}>
              {service.description}
            </p>
          </div>
          <span
            className="rounded-full px-3 py-1 text-xs font-medium"
            style={{ backgroundColor: C.white, color: C.emerald }}
          >
            {fields.length} fields
          </span>
        </div>
      </div>

      <div
        className="mt-5 overflow-hidden rounded-xl bg-white shadow-sm"
        style={{ border: `1px solid ${C.line}` }}
      >
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-3">
            {!isOnline ? (
              <div
                className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-[12px]"
                style={{ backgroundColor: "#FEF2F2", color: C.red }}
              >
                <WifiOff size={14} />
                <span>Offline - Draft saving locally</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-[12px]" style={{ color: C.emerald }}>
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: C.emerald }}
                />
                <span>Online</span>
              </div>
            )}

            {showSavedMessage && (
              <div
                className="flex items-center gap-1.5 text-[12px]"
                style={{ color: C.muted }}
              >
                <Save size={13} />
                Draft saved
              </div>
            )}
          </div>

          <div
            className="mt-6 grid gap-2"
            style={{
              gridTemplateColumns: `repeat(${Math.max(stepLabels.length, 1)}, minmax(0, 1fr))`,
            }}
          >
            {stepLabels.map((label, index) => (
              <div
                key={label}
                className="border-t-2 pt-2.5 text-[11px] font-medium"
                style={{
                  borderColor: index <= step ? C.emerald : C.line,
                  color: index <= step ? C.emerald : C.muted,
                }}
              >
                {index + 1}. {label}
              </div>
            ))}
          </div>

          {step < stepLabels.length - 1 && currentTextFields.length > 0 && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {currentFields
                .filter((field) => field.fieldType !== "FILE")
                .map((field) => {
                  const value = getFieldValue(field.fieldName);
                  const isRequired = field.required;

                  switch (field.fieldType) {
                    case "TEXTAREA":
                      return (
                        <label
                          key={field.id}
                          className="grid gap-1 text-[13px] font-medium sm:col-span-2"
                          style={{ color: C.ink }}
                        >
                          {field.fieldName}
                          {isRequired && <span style={{ color: C.red }}>*</span>}
                          <textarea
                            value={typeof value === "string" ? value : ""}
                            onChange={(event) =>
                              update(field.fieldName, event.target.value)
                            }
                            rows={3}
                            className="rounded-lg border px-3 py-2 text-[13px] outline-none"
                            style={{ borderColor: C.line }}
                          />
                        </label>
                      );

                    case "SELECT":
                      return (
                        <label
                          key={field.id}
                          className="grid gap-1 text-[13px] font-medium"
                          style={{ color: C.ink }}
                        >
                          {field.fieldName}
                          {isRequired && <span style={{ color: C.red }}>*</span>}
                          <select
                            value={typeof value === "string" ? value : ""}
                            onChange={(event) =>
                              update(field.fieldName, event.target.value)
                            }
                            className="rounded-lg border px-3 py-2 text-[13px] outline-none"
                            style={{ borderColor: C.line }}
                          >
                            <option value="">Select {field.fieldName}</option>
                            {field.options.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </label>
                      );

                    case "DATE":
                      return (
                        <label
                          key={field.id}
                          className="grid gap-1 text-[13px] font-medium"
                          style={{ color: C.ink }}
                        >
                          {field.fieldName}
                          {isRequired && <span style={{ color: C.red }}>*</span>}
                          <input
                            type="date"
                            value={typeof value === "string" ? value : ""}
                            onChange={(event) =>
                              update(field.fieldName, event.target.value)
                            }
                            className="rounded-lg border px-3 py-2 text-[13px] outline-none"
                            style={{ borderColor: C.line }}
                          />
                        </label>
                      );

                    case "EMAIL":
                      return (
                        <label
                          key={field.id}
                          className="grid gap-1 text-[13px] font-medium"
                          style={{ color: C.ink }}
                        >
                          {field.fieldName}
                          {isRequired && <span style={{ color: C.red }}>*</span>}
                          <input
                            type="email"
                            value={typeof value === "string" ? value : ""}
                            onChange={(event) =>
                              update(field.fieldName, event.target.value)
                            }
                            placeholder="example@email.com"
                            className="rounded-lg border px-3 py-2 text-[13px] outline-none"
                            style={{ borderColor: C.line }}
                          />
                        </label>
                      );

                    case "PHONE":
                      return (
                        <label
                          key={field.id}
                          className="grid gap-1 text-[13px] font-medium"
                          style={{ color: C.ink }}
                        >
                          <option value="">Select {field.fieldName}</option>
                          {field.options.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </label>
                    );

                  case "DATE":
                    return (
                      <label
                        key={field.id}
                        className="grid gap-1 text-[13px] font-medium"
                        style={{ color: C.ink }}
                      >
                        {field.fieldName}
                        {isRequired && <span style={{ color: C.red }}>*</span>}
                        <input
                          type="date"
                          value={typeof value === "string" ? value : ""}
                          onChange={(e) => update(field.fieldName, e.target.value)}
                          className="rounded-lg border px-3 py-2 text-[13px] outline-none"
                          style={{ borderColor: C.line }}
                        />
                      </label>
                    );

                  case "EMAIL":
                    return (
                      <label
                        key={field.id}
                        className="grid gap-1 text-[13px] font-medium"
                        style={{ color: C.ink }}
                      >
                        {field.fieldName}
                        {isRequired && <span style={{ color: C.red }}>*</span>}
                        <input
                          type="email"
                          value={typeof value === "string" ? value : ""}
                          onChange={(e) => update(field.fieldName, e.target.value)}
                          placeholder="example@email.com"
                          className="rounded-lg border px-3 py-2 text-[13px] outline-none"
                          style={{ borderColor: C.line }}
                        />
                      </label>
                    );

                  case "PHONE":
                    return (
                      <label
                        key={field.id}
                        className="grid gap-1 text-[13px] font-medium"
                        style={{ color: C.ink }}
                      >
                        {field.fieldName}
                        {isRequired && <span style={{ color: C.red }}>*</span>}
                        <input
                          type="tel"
                          value={typeof value === "string" ? value : ""}
                          onChange={(e) => update(field.fieldName, e.target.value)}
                          placeholder="+251 912 345 678"
                          className="rounded-lg border px-3 py-2 text-[13px] outline-none"
                          style={{ borderColor: C.line }}
                        />
                      </label>
                    );

                  case "RADIO":
                    return (
                      <div
                        key={field.id}
                        className="grid gap-2 text-[13px] font-medium sm:col-span-2"
                        style={{ color: C.ink }}
                      >
                        <div>
                          {field.fieldName}
                          {isRequired && <span style={{ color: C.red }}>*</span>}
                          <input
                            type="tel"
                            value={typeof value === "string" ? value : ""}
                            onChange={(event) =>
                              update(field.fieldName, event.target.value)
                            }
                            placeholder="+251 912 345 678"
                            className="rounded-lg border px-3 py-2 text-[13px] outline-none"
                            style={{ borderColor: C.line }}
                          />
                        </label>
                      );

                    case "RADIO":
                      return (
                        <div
                          key={field.id}
                          className="grid gap-2 text-[13px] font-medium sm:col-span-2"
                          style={{ color: C.ink }}
                        >
                          <div>
                            {field.fieldName}
                            {isRequired && <span style={{ color: C.red }}>*</span>}
                          </div>
                          <div className="flex flex-wrap gap-4">
                            {field.options.map((option) => {
                              const cleanOption = option.value;
                              return (
                                <label
                                  key={cleanOption}
                                  className="flex items-center gap-2 text-[13px]"
                                >
                                  <input
                                    type="radio"
                                    name={field.fieldName}
                                    value={cleanOption}
                                    checked={value === cleanOption}
                                    onChange={(event) =>
                                      update(field.fieldName, event.target.value)
                                    }
                                    className="h-4 w-4"
                                    style={{ accentColor: C.emerald }}
                                  />
                                  {option.label}
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      );

                    case "CHECKBOX":
                      return (
                        <label
                          key={field.id}
                          className="flex items-center gap-2 text-[13px] font-medium"
                          style={{ color: C.ink }}
                        >
                          <input
                            type="checkbox"
                            checked={value === true}
                            onChange={(event) =>
                              update(field.fieldName, event.target.checked)
                            }
                            className="h-4 w-4 rounded"
                            style={{ accentColor: C.emerald }}
                          />
                          {field.fieldName}
                          {isRequired && <span style={{ color: C.red }}>*</span>}
                        </label>
                      );

                    default:
                      return (
                        <label
                          key={field.id}
                          className="grid gap-1 text-[13px] font-medium"
                          style={{ color: C.ink }}
                        >
                          {field.fieldName}
                          {isRequired && <span style={{ color: C.red }}>*</span>}
                          <input
                            type={field.fieldType === "NUMBER" ? "number" : "text"}
                            value={typeof value === "string" ? value : ""}
                            onChange={(event) =>
                              update(field.fieldName, event.target.value)
                            }
                            placeholder={`Enter ${field.fieldName.toLowerCase()}`}
                            className="rounded-lg border px-3 py-2 text-[13px] outline-none"
                            style={{ borderColor: C.line }}
                          />
                        </label>
                      );
                  }
                })}
            </div>
          )}

          {step < stepLabels.length - 1 && currentFileFields.length > 0 && (
            <div className="mt-6 space-y-4">
              {currentFileFields.map((field) => {
                const fileList = getFileValue(field.fieldName);
                const isRequired = field.required;

                return (
                  <div key={field.id}>
                    <label
                      className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors hover:border-emerald-300"
                      style={{
                        borderColor: C.line,
                        backgroundColor: C.bg,
                      }}
                    >
                      <FileUp size={28} style={{ color: C.emerald }} />
                      <span
                        className="mt-2 text-[13px] font-semibold"
                        style={{ color: C.ink }}
                      >
                        {field.fieldName}
                        {isRequired && <span style={{ color: C.red }}>*</span>}
                      </span>
                      <span
                        className="mt-0.5 text-[11px]"
                        style={{ color: C.muted }}
                      >
                        {uploadingField === field.fieldName
                          ? "Uploading..."
                          : field.helpText || "Upload your file here"}
                      </span>
                      <input
                        type="file"
                        multiple
                        onChange={(e) => handleFileUpload(field.fieldName, e)}
                        className="sr-only"
                      />
                    </label>

                    {fileList.length > 0 && (
                      <ul className="mt-2 space-y-1.5 text-[13px]">
                        {fileList.map((file, index) => (
                          <li
                            key={`${file}-${index}`}
                            className="rounded-lg px-3 py-2"
                            style={{ backgroundColor: C.bg }}
                          >
                            <div className="flex items-center justify-between">
                              <span>{file}</span>
                              <button
                                type="button"
                                onClick={() => removeFile(field.fieldName, index)}
                                className="text-xs"
                                style={{ color: C.red }}
                              >
                                <X size={14} />
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {step === stepLabels.length - 1 && (
            <>
              <ApplicationReviewSummary
                steps={formSteps}
                form={form}
                files={files}
                onEditStep={(stepIndex) => setStep(stepIndex)}
                isOnline={isOnline}
              />

              {hasActiveApplication && existingApplication && (
                <div
                  className="mt-4 rounded-lg border p-4"
                  style={{
                    borderColor: "#FDE68A",
                    backgroundColor: "#FFFBEB",
                  }}
                >
                  <div className="flex items-start gap-3">
                    <AlertCircle size={18} style={{ color: C.yellow }} />
                    <div className="text-sm" style={{ color: "#78350F" }}>
                      <p className="font-medium">
                        You already have an active application for this service
                      </p>
                      <p className="mt-1">
                        Status: <span className="font-medium">{existingApplication.status}</span>
                        {" • "}
                        <Link
                          href={`/dashboard/citizen/applications/${existingApplication.id}`}
                          className="font-medium underline"
                          style={{ color: C.emerald }}
                        >
                          View existing application
                        </Link>
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {submitError && (
            <div
              className="mt-4 rounded-lg border px-4 py-3 text-[13px]"
              style={{
                borderColor: submitErrorType === "warning" ? "#FDE68A" : "#FECACA",
                backgroundColor: submitErrorType === "warning" ? "#FFFBEB" : "#FEF2F2",
                color: submitErrorType === "warning" ? "#92400E" : C.red,
              }}
            >
              <div className="flex items-start gap-2">
                <AlertCircle
                  size={16}
                  className="mt-0.5 shrink-0"
                  style={{
                    color: submitErrorType === "warning" ? C.yellow : C.red,
                  }}
                />
                <div>
                  <p className="font-semibold">
                    {submitErrorType === "warning" ? "Application in Progress" : "Unable to submit application"}
                  </p>
                  <p className="mt-1">{submitError}</p>
                  {submitErrorType === "warning" && (
                    <Link
                      href="/dashboard/citizen/applications"
                      className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium transition hover:opacity-80"
                      style={{ color: C.emerald }}
                    >
                      Go to My Applications
                      <ArrowRight size={14} />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          )}

          {validationMessage && (
            <p className="mt-3 text-right text-[13px]" style={{ color: C.gold }}>
              {validationMessage}
            </p>
          )}

          <div
            className="mt-6 flex justify-between gap-3 border-t pt-5"
            style={{ borderColor: C.line }}
          >
            <button
              type="button"
              onClick={() => setStep((current) => Math.max(current - 1, 0))}
              disabled={step === 0 || submitApplication.isPending}
              className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[12px] font-semibold transition disabled:opacity-40"
              style={{ border: `1px solid ${C.line}`, color: C.muted }}
            >
              <ArrowLeft size={13} />
              Back
            </button>

            {step < stepLabels.length - 1 ? (
              <button
                type="button"
                onClick={() => {
                  if (!canContinue) {
                    setSubmitErrorType("error");
                    setSubmitError(validationMessage);
                    return;
                  }
                  setSubmitError(null);
                  setSubmitErrorType(null);

                  setStep((current) =>
                    Math.min(current + 1, stepLabels.length - 1),
                  );
                }}
                disabled={!canContinue}
                className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[12px] font-semibold text-white shadow-sm transition disabled:opacity-40"
                style={{ backgroundColor: C.emerald }}
              >
                Continue
                <ArrowRight size={13} />
              </button>
            ) : (
              <button
                type="button"
                onClick={submit}
                disabled={
                  submitApplication.isPending ||
                  !isOnline ||
                  hasActiveApplication
                }
                className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[12px] font-semibold text-white shadow-sm transition disabled:opacity-60"
                style={{
                  backgroundColor: hasActiveApplication ? C.muted : C.emerald,
                }}
              >
                {submitApplication.isPending && (
                  <Loader2 size={14} className="animate-spin" />
                )}
                {!isOnline && <WifiOff size={14} />}
                {submitApplication.isPending
                  ? "Submitting..."
                  : hasActiveApplication
                    ? "Application Exists"
                    : isOnline
                      ? "Submit application"
                      : "Connect to submit"}
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}