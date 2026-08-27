"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileUp,
  Loader2,
  WifiOff,
  Save,
} from "lucide-react";
import { useSubmitApplication } from "@/services/application/hooks/useApplications";
import type { ApplicationRequest } from "@/services/application/types/application.types";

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
  white: "#FFFFFF",
};

const steps = ["Personal information", "Documents", "Review & submit"];

const initialForm: ApplicationRequest = {
  serviceId: 0,
  fullName: "",
  dateOfBirth: "",
  gender: "",
  nationalId: "",
  phone: "",
  address: "",
  documentUrls: "",
};

// ============ OFFLINE DATABASE HELPERS ============

const DB_NAME = "GovPortalDB";
const DB_VERSION = 1;
const STORE_NAME = "applicationDrafts";

function getDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") {
      reject(new Error("Cannot access IndexedDB on the server"));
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
      reject(request.error);
    };
  });
}

interface ApplicationDraft {
  id: string;
  form: ApplicationRequest;
  files: string[];
  step: number;
  updatedAt: string;
}

async function getApplicationDraft(id: string): Promise<ApplicationDraft | undefined> {
  try {
    const db = await getDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readonly");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error("Failed to get draft:", error);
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
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error("Failed to save draft:", error);
  }
}

async function deleteApplicationDraft(id: string): Promise<void> {
  try {
    const db = await getDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error("Failed to delete draft:", error);
  }
}

// ============ MAIN COMPONENT ============

export default function ApplicationFormPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const submitApplication = useSubmitApplication();
  const serviceId = Number(params.id);
  const draftId = `draft-${serviceId}`;

  const [step, setStep] = useState(0);
  const [form, setForm] = useState<ApplicationRequest>({
    ...initialForm,
    serviceId,
  });
  const [files, setFiles] = useState<string[]>([]);
  const [submittedReference, setSubmittedReference] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [showSavedMessage, setShowSavedMessage] = useState(false);
  const [draftLoaded, setDraftLoaded] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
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

  // Load draft from IndexedDB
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
          setForm({ ...draft.form, serviceId });
          setFiles(Array.isArray(draft.files) ? draft.files : []);
          setStep(Math.min(Math.max(Number(draft.step) || 0, 0), steps.length - 1));
        }
      } catch (error) {
        console.error("Failed to restore draft:", error);
      } finally {
        if (!cancelled) setDraftLoaded(true);
      }
    }

    restoreDraft();
    return () => { cancelled = true; };
  }, [draftId, serviceId]);

  // Auto-save draft to IndexedDB
  useEffect(() => {
    if (!draftLoaded) return;
    if (!serviceId || serviceId <= 0) return;

    let cancelled = false;

    async function saveDraft() {
      try {
        await saveApplicationDraft({
          id: draftId,
          form: { ...form, serviceId },
          files,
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
    }

    const timeoutId = setTimeout(saveDraft, 500);
    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [form, files, step, draftId, serviceId, draftLoaded]);

  const update = (field: keyof ApplicationRequest, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const validationMessage = (() => {
    if (step === 0) {
      if (form.fullName.trim().length < 3) return "Enter your full name (at least 3 characters).";
      if (!form.dateOfBirth || new Date(form.dateOfBirth) >= new Date()) return "Enter a valid date of birth.";
      if (!form.gender) return "Select your gender.";
      if (!/^[A-Za-z0-9-]{5,30}$/.test(form.nationalId)) return "National ID must be 5-30 letters, numbers, or hyphens.";
      if (!/^[0-9+() -]{7,20}$/.test(form.phone)) return "Enter a valid phone number.";
      if (form.address.trim().length < 5) return "Enter your complete address.";
    }
    if (step === 1 && files.length === 0) return "Add at least one supporting document.";
    return "";
  })();

  const canContinue = !validationMessage;

  const handleFiles = (event: React.ChangeEvent<HTMLInputElement>) => {
    const names = Array.from(event.target.files ?? []).map((file) => file.name);
    setFiles(names);
    update("documentUrls", names.join(", "));
  };

  const submit = () => {
    if (!navigator.onLine) {
      alert(
        "You are offline. Your application has been saved as a draft. Please reconnect to submit."
      );
      return;
    }

    submitApplication.mutate(
      { ...form, serviceId },
      {
        onSuccess: async (application) => {
          try {
            await deleteApplicationDraft(draftId);
          } catch (error) {
            console.error("Failed to delete draft:", error);
          }
          setSubmittedReference(application.referenceNumber);
        },
      }
    );
  };

  // Success state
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
            Your application was successfully submitted. Keep this reference number for your records.
          </p>
          <p
            className="mt-5 rounded-lg px-4 py-3 font-mono text-lg font-semibold"
            style={{ backgroundColor: C.bg, color: C.emerald }}
          >
            {submittedReference}
          </p>
          <Link
            href="/dashboard/citizen"
            className="mt-6 inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition"
            style={{ backgroundColor: C.emerald }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = C.emeraldDark;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = C.emerald;
            }}
          >
            Back to dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Page Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <p
            className="text-[11px] font-semibold uppercase tracking-widest"
            style={{ color: C.gold }}
          >
            Application Form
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
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = C.bg;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "transparent";
          }}
        >
          <ArrowLeft size={13} />
          Back
        </Link>
      </div>

      {/* Main Card */}
      <div
        className="mt-5 overflow-hidden rounded-xl bg-white shadow-sm"
        style={{ border: `1px solid ${C.line}` }}
      >
        <div className="p-5 sm:p-6">
          {/* Status Indicators */}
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
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: C.emerald }} />
                <span>Online</span>
              </div>
            )}
            {showSavedMessage && (
              <div className="flex items-center gap-1.5 text-[12px]" style={{ color: C.muted }}>
                <Save size={13} />
                Draft saved
              </div>
            )}
          </div>

          {/* Steps */}
          <div className="mt-6 grid grid-cols-3 gap-2">
            {steps.map((label, index) => (
              <div
                key={label}
                className="border-t-2 pt-2.5 text-[11px] font-medium"
                style={{
                  borderColor: index <= step ? C.emerald : C.line,
                  color: index <= step ? C.emerald : C.muted,
                }}
              >
                <span>
                  {index + 1}. {label}
                </span>
              </div>
            ))}
          </div>

          {/* Step Content - Personal Information */}
          {step === 0 && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Field
                label="Full name"
                value={form.fullName}
                onChange={(value) => update("fullName", value)}
              />
              <Field
                label="Date of birth"
                type="date"
                value={form.dateOfBirth}
                onChange={(value) => update("dateOfBirth", value)}
              />
              <label className="grid gap-1 text-[13px] font-medium" style={{ color: C.ink }}>
                Gender
                <select
                  value={form.gender}
                  onChange={(event) => update("gender", event.target.value)}
                  className="rounded-lg border px-3 py-2 text-[13px] outline-none transition-shadow"
                  style={{ borderColor: C.line }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = C.emerald;
                    e.currentTarget.style.boxShadow = `0 0 0 3px ${C.emeraldLight}`;
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = C.line;
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  <option value="">Select gender</option>
                  <option value="FEMALE">Female</option>
                  <option value="MALE">Male</option>
                  <option value="OTHER">Other</option>
                </select>
              </label>
              <Field
                label="National ID"
                value={form.nationalId}
                onChange={(value) => update("nationalId", value)}
              />
              <Field
                label="Phone number"
                value={form.phone}
                onChange={(value) => update("phone", value)}
              />
              <label className="grid gap-1 text-[13px] font-medium sm:col-span-2" style={{ color: C.ink }}>
                Address
                <textarea
                  value={form.address}
                  onChange={(event) => update("address", event.target.value)}
                  rows={3}
                  className="rounded-lg border px-3 py-2 text-[13px] outline-none transition-shadow"
                  style={{ borderColor: C.line }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = C.emerald;
                    e.currentTarget.style.boxShadow = `0 0 0 3px ${C.emeraldLight}`;
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = C.line;
                    e.currentTarget.style.boxShadow = "none";
                  }}
                />
              </label>
            </div>
          )}

          {/* Step Content - Documents */}
          {step === 1 && (
            <div className="mt-6">
              <label
                className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition"
                style={{ borderColor: C.line, backgroundColor: C.bg }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = C.emerald;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = C.line;
                }}
              >
                <FileUp size={28} style={{ color: C.emerald }} />
                <span className="mt-2 text-[13px] font-semibold" style={{ color: C.ink }}>
                  Choose supporting documents
                </span>
                <span className="mt-0.5 text-[11px]" style={{ color: C.muted }}>
                  National ID, proof of address, or other required files
                </span>
                <input type="file" multiple onChange={handleFiles} className="sr-only" />
              </label>

              {files.length > 0 && (
                <ul className="mt-4 space-y-1.5 text-[13px]">
                  {files.map((file, index) => (
                    <li
                      key={`${file}-${index}`}
                      className="rounded-lg px-3 py-2"
                      style={{ backgroundColor: C.bg }}
                    >
                      {file}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Step Content - Review */}
          {step === 2 && (
            <div className="mt-6 space-y-2.5 text-[13px]">
              <Review label="Full name" value={form.fullName} />
              <Review label="Date of birth" value={form.dateOfBirth} />
              <Review label="Gender" value={form.gender} />
              <Review label="National ID" value={form.nationalId} />
              <Review label="Phone" value={form.phone} />
              <Review label="Address" value={form.address} />
              <Review label="Documents" value={files.join(", ") || "No documents"} />

              {!isOnline && (
                <div
                  className="mt-4 flex items-start gap-3 rounded-lg p-4"
                  style={{ backgroundColor: "#FEF2F2", color: C.red }}
                >
                  <WifiOff size={17} className="mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold">Internet connection required</p>
                    <p className="mt-0.5 text-[12px]">
                      Your application is saved locally as a draft. Reconnect to submit.
                    </p>
                  </div>
                </div>
              )}

              {isOnline && (
                <div
                  className="mt-4 rounded-lg p-4 text-[13px]"
                  style={{ backgroundColor: C.emeraldLight, color: C.emerald }}
                >
                  ✓ Your application is ready to be submitted.
                </div>
              )}
            </div>
          )}

          {submitApplication.isError && (
            <p className="mt-4 text-sm" style={{ color: C.red }}>
              {submitApplication.error instanceof Error
                ? submitApplication.error.message
                : "Failed to submit application. Please try again."}
            </p>
          )}

          {validationMessage && (
            <p className="mt-3 text-right text-[13px]" style={{ color: C.gold }}>
              {validationMessage}
            </p>
          )}

          {/* Navigation Buttons */}
          <div className="mt-6 flex justify-between gap-3 border-t pt-5" style={{ borderColor: C.line }}>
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

            {step < 2 ? (
              <button
                type="button"
                onClick={() => setStep((current) => Math.min(current + 1, steps.length - 1))}
                disabled={!canContinue}
                className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[12px] font-semibold text-white shadow-sm transition disabled:opacity-40"
                style={{ backgroundColor: C.emerald }}
                onMouseEnter={(e) => {
                  if (canContinue) e.currentTarget.style.backgroundColor = C.emeraldDark;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = C.emerald;
                }}
              >
                Continue
                <ArrowRight size={13} />
              </button>
            ) : (
              <button
                type="button"
                onClick={submit}
                disabled={submitApplication.isPending || !isOnline}
                className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[12px] font-semibold text-white shadow-sm transition disabled:opacity-60"
                style={{ backgroundColor: C.emerald }}
                onMouseEnter={(e) => {
                  if (!submitApplication.isPending && isOnline) {
                    e.currentTarget.style.backgroundColor = C.emeraldDark;
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = C.emerald;
                }}
              >
                {submitApplication.isPending && <Loader2 size={14} className="animate-spin" />}
                {!isOnline && <WifiOff size={14} />}
                {submitApplication.isPending
                  ? "Submitting..."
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

// ==========================================
// Components
// ==========================================

function Field({
  label,
  type = "text",
  value,
  onChange,
}: {
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-1 text-[13px] font-medium" style={{ color: C.ink }}>
      {label}
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="rounded-lg border px-3 py-2 text-[13px] outline-none transition-shadow"
        style={{ borderColor: C.line }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = C.emerald;
          e.currentTarget.style.boxShadow = `0 0 0 3px ${C.emeraldLight}`;
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = C.line;
          e.currentTarget.style.boxShadow = "none";
        }}
      />
    </label>
  );
}

function Review({ label, value }: { label: string; value: string }) {
  return (
    <div
      className="grid gap-0.5 rounded-lg px-4 py-2.5 sm:grid-cols-[140px_1fr]"
      style={{ backgroundColor: C.bg }}
    >
      <span className="text-[12px] font-semibold" style={{ color: C.ink }}>
        {label}
      </span>
      <span className="text-[12px]" style={{ color: C.muted }}>
        {value || "Not provided"}
      </span>
    </div>
  );
}