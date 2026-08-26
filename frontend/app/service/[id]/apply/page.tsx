"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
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
import {
  getDatabase,
  APPLICATION_DRAFTS_STORE,
} from "@/app/services/offline/db";
import { useSubmitApplication } from "@/services/application/hooks/useApplications";
import type { ApplicationRequest } from "@/services/application/types/application.types";
import DashboardSidebar from "@/components/DashboardSidebar";

interface ApplicationDraft {
  id: string;
  form: ApplicationRequest;
  files: string[];
  step: number;
  updatedAt: string;
}

const steps = [
  "Personal information",
  "Documents",
  "Review and submit",
];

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

async function getApplicationDraft(
  id: string,
): Promise<ApplicationDraft | undefined> {
  const db = await getDatabase();
  return db.get(APPLICATION_DRAFTS_STORE, id);
}

async function saveApplicationDraft(
  draft: ApplicationDraft,
): Promise<void> {
  const db = await getDatabase();
  await db.put(APPLICATION_DRAFTS_STORE, draft);
}

async function deleteApplicationDraft(id: string): Promise<void> {
  const db = await getDatabase();
  await db.delete(APPLICATION_DRAFTS_STORE, id);
}

export default function ResidentIdApplicationPage() {
  const params = useParams<{ id: string }>();
  const submitApplication = useSubmitApplication();
  const serviceId = Number(params.id);
  const draftId = `resident-id-draft-${serviceId}`;
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<ApplicationRequest>({
    ...initialForm,
    serviceId,
  });
  const [files, setFiles] = useState<string[]>([]);
  const [submittedReference, setSubmittedReference] = useState<string | null>(null);
  const [draftLoaded, setDraftLoaded] = useState(false);
  const [isOnline, setIsOnline] = useState(false);
  const [showSavedMessage, setShowSavedMessage] = useState(false);

  useEffect(() => {
    if (!Number.isFinite(serviceId) || serviceId <= 0) {
      console.error("Invalid government service ID:", params.id);
    }
  }, [serviceId, params.id]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsOnline(navigator.onLine);

    const handleOnline = () => {
      setIsOnline(true);
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function restoreDraft() {
      if (!Number.isFinite(serviceId) || serviceId <= 0) {
        if (!cancelled) {
          setDraftLoaded(true);
        }
        return;
      }

      try {
        const draft = await getApplicationDraft(draftId);

        if (cancelled) {
          return;
        }

        if (draft) {
          setForm({
            ...draft.form,
            serviceId,
          });

          setFiles(
            Array.isArray(draft.files)
              ? draft.files
              : [],
          );

          setStep(
            Math.min(
              Math.max(Number(draft.step) || 0, 0),
              steps.length - 1,
            ),
          );
        }
      } catch (error) {
        console.error(
          "Failed to restore application draft:",
          error,
        );
      } finally {
        if (!cancelled) {
          setDraftLoaded(true);
        }
      }
    }

    restoreDraft();

    return () => {
      cancelled = true;
    };
  }, [draftId, serviceId]);

  useEffect(() => {
    if (!draftLoaded) {
      return;
    }

    if (!Number.isFinite(serviceId) || serviceId <= 0) {
      return;
    }

    let cancelled = false;

    async function saveDraft() {
      try {
        await saveApplicationDraft({
          id: draftId,
          form: {
            ...form,
            serviceId,
          },
          files,
          step,
          updatedAt: new Date().toISOString(),
        });

        if (!cancelled) {
          setShowSavedMessage(true);

          window.setTimeout(() => {
            if (!cancelled) {
              setShowSavedMessage(false);
            }
          }, 1500);
        }
      } catch (error) {
        console.error(
          "Failed to save application draft:",
          error,
        );
      }
    }

    saveDraft();

    return () => {
      cancelled = true;
    };
  }, [
    form,
    files,
    step,
    draftId,
    serviceId,
    draftLoaded,
  ]);

  const update = (
    field: keyof ApplicationRequest,
    value: string,
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const validationMessage = (() => {
    if (step === 0) {
      if (form.fullName.trim().length < 3) {
        return "Enter your full name (at least 3 characters).";
      }

      if (
        !form.dateOfBirth ||
        new Date(form.dateOfBirth) >= new Date()
      ) {
        return "Enter a valid date of birth.";
      }

      if (!form.gender) {
        return "Select your gender.";
      }

      if (!/^[A-Za-z0-9-]{5,30}$/.test(form.nationalId)) {
        return "National ID must be 5-30 letters, numbers, or hyphens.";
      }

      if (!/^[0-9+() -]{7,20}$/.test(form.phone)) {
        return "Enter a valid phone number.";
      }

      if (form.address.trim().length < 5) {
        return "Enter your complete address.";
      }
    }

    if (step === 1 && files.length === 0) {
      return "Add at least one supporting document.";
    }

    return "";
  })();

  const canContinue = !validationMessage;

  const handleFiles = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const names = Array.from(
      event.target.files ?? [],
    ).map((file) => file.name);

    setFiles(names);
    update("documentUrls", names.join(", "));
  };

  const submit = () => {
    if (!navigator.onLine) {
      setIsOnline(false);

      alert(
        "You are offline. Your application has been saved as a draft on this device. Please reconnect to the internet before submitting.",
      );

      return;
    }

    setIsOnline(true);

    submitApplication.mutate(
      {
        ...form,
        serviceId,
      },
      {
        onSuccess: async (application) => {
          try {
            await deleteApplicationDraft(draftId);
          } catch (error) {
            console.error(
              "Failed to delete local draft:",
              error,
            );
          }

          setSubmittedReference(
            application.referenceNumber,
          );
        },
      },
    );
  };

  if (submittedReference) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FAF9F6] px-4">
        <section className="w-full max-w-lg rounded-2xl border border-[#E7E4DC] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#0F6B4C]/10 text-[#0F6B4C]">
            <Check size={28} />
          </div>

          <h1 className="mt-5 font-serif text-2xl font-semibold text-[#14231C]">
            Application submitted
          </h1>

          <p className="mt-2 text-sm text-[#6B7A72]">
            Your application was successfully submitted.
            Keep this reference number for your records.
          </p>

          <p className="mt-5 rounded-lg bg-[#FAF9F6] px-4 py-3 font-mono text-lg font-semibold text-[#0F6B4C]">
            {submittedReference}
          </p>

          <Link
            href="/dashboard/citizen"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#0F6B4C] px-4 py-2.5 text-sm font-semibold text-white"
          >
            Back to dashboard
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF9F6] px-4 py-8 sm:px-6">
      <section className="mx-auto flex max-w-7xl gap-0">
        <DashboardSidebar
          role="CITIZEN"
          active="/services"
        />

        <div className="min-w-0 flex-1 px-4 sm:px-8">
          <Link
            href="/dashboard/citizen"
            className="inline-flex items-center gap-2 text-sm text-[#0F6B4C]"
          >
            <ArrowLeft size={16} />
            Back to dashboard
          </Link>

          <div className="mt-6 rounded-2xl border border-[#E7E4DC] bg-white p-6 shadow-sm sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#B08D57]">
              Resident ID Card Application
            </p>

            <h1 className="mt-2 font-serif text-3xl font-semibold text-[#14231C]">
              Complete your application
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              {!isOnline ? (
                <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  <WifiOff size={16} />
                  <span>
                    You are offline. Your draft is being
                    saved on this device.
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-sm text-[#0F6B4C]">
                  <span className="h-2 w-2 rounded-full bg-[#0F6B4C]" />
                  <span className="h-2 w-2 rounded-full bg-[#0F6B4C]" />
                </div>
              )}

              {showSavedMessage && (
                <div className="flex items-center gap-2 text-sm text-[#6B7A72]">
                  <Save size={15} />
                  Draft saved
                </div>
              )}
            </div>

            <div className="mt-8 grid grid-cols-3 gap-2">
              {steps.map((label, index) => (
                <div
                  key={label}
                  className={`border-t-2 pt-3 text-xs font-medium ${
                    index <= step
                      ? "border-[#0F6B4C] text-[#0F6B4C]"
                      : "border-[#E7E4DC] text-[#6B7A72]"
                  }`}
                >
                  <span>
                    {index + 1}. {label}
                  </span>
                </div>
              ))}
            </div>

            {step === 0 && (
              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                <Field
                  label="Full name"
                  value={form.fullName}
                  onChange={(value) =>
                    update("fullName", value)
                  }
                />

                <Field
                  label="Date of birth"
                  type="date"
                  value={form.dateOfBirth}
                  onChange={(value) =>
                    update("dateOfBirth", value)
                  }
                />

                <label className="grid gap-1.5 text-sm font-medium text-[#14231C]">
                  Gender

                  <select
                    value={form.gender}
                    onChange={(event) =>
                      update(
                        "gender",
                        event.target.value,
                      )
                    }
                    className="rounded-lg border border-[#D9D5CA] px-3 py-2.5 font-normal outline-none focus:border-[#0F6B4C] focus:ring-1 focus:ring-[#0F6B4C]"
                  >
                    <option value="">
                      Select gender
                    </option>
                    <option value="FEMALE">
                      Female
                    </option>
                    <option value="MALE">
                      Male
                    </option>
                    <option value="OTHER">
                      Other
                    </option>
                  </select>
                </label>

                <Field
                  label="National ID"
                  value={form.nationalId}
                  onChange={(value) =>
                    update("nationalId", value)
                  }
                />

                <Field
                  label="Phone number"
                  value={form.phone}
                  onChange={(value) =>
                    update("phone", value)
                  }
                />

                <label className="grid gap-1.5 text-sm font-medium text-[#14231C] sm:col-span-2">
                  Address

                  <textarea
                    value={form.address}
                    onChange={(event) =>
                      update(
                        "address",
                        event.target.value,
                      )
                    }
                    rows={3}
                    className="rounded-lg border border-[#D9D5CA] px-3 py-2.5 font-normal outline-none focus:border-[#0F6B4C] focus:ring-1 focus:ring-[#0F6B4C]"
                  />
                </label>
              </div>
            )}

            {step === 1 && (
              <div className="mt-8">
                <label className="flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#C9C3B6] bg-[#FAF9F6] p-6 text-center transition hover:border-[#0F6B4C]">
                  <FileUp
                    className="text-[#0F6B4C]"
                    size={30}
                  />

                  <span className="mt-3 text-sm font-semibold text-[#14231C]">
                    Choose supporting documents
                  </span>

                  <span className="mt-1 text-xs text-[#6B7A72]">
                    National ID, proof of address, or other
                    required files
                  </span>

                  <input
                    type="file"
                    multiple
                    onChange={handleFiles}
                    className="sr-only"
                  />
                </label>

                {files.length > 0 && (
                  <ul className="mt-4 space-y-2 text-sm text-[#4B5A52]">
                    {files.map((file, index) => (
                      <li
                        key={`${file}-${index}`}
                        className="rounded-lg bg-[#FAF9F6] px-3 py-2"
                      >
                        {file}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {step === 2 && (
              <div className="mt-8 space-y-3 text-sm text-[#4B5A52]">
                <Review
                  label="Full name"
                  value={form.fullName}
                />

                <Review
                  label="Date of birth"
                  value={form.dateOfBirth}
                />

                <Review
                  label="Gender"
                  value={form.gender}
                />

                <Review
                  label="National ID"
                  value={form.nationalId}
                />

                <Review
                  label="Phone"
                  value={form.phone}
                />

                <Review
                  label="Address"
                  value={form.address}
                />

                <Review
                  label="Documents"
                  value={files.join(", ")}
                />

                {!isOnline && (
                  <div className="mt-5 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
                    <WifiOff
                      size={18}
                      className="mt-0.5 shrink-0"
                    />

                    <div>
                      <p className="font-semibold">
                        Internet connection required
                      </p>

                      <p className="mt-1 text-sm">
                        Your application is saved locally
                        as a draft. Reconnect to the
                        internet to submit it to the
                        government service.
                      </p>
                    </div>
                  </div>
                )}

                {isOnline && (
                  <div className="mt-5 rounded-lg border border-[#0F6B4C]/20 bg-[#0F6B4C]/5 p-4 text-sm text-[#0F6B4C]">
                    Your application is ready to be
                    submitted.
                  </div>
                )}
              </div>
            )}

            {submitApplication.isError && (
              <p className="mt-5 text-sm text-red-600">
                {submitApplication.error instanceof Error
                  ? submitApplication.error.message
                  : "Failed to submit application. Please try again."}
              </p>
            )}

            {validationMessage && (
              <p className="mt-3 text-right text-sm text-[#A16207]">
                {validationMessage}
              </p>
            )}

            <div className="mt-8 flex justify-between gap-3 border-t border-[#E7E4DC] pt-5">
              <button
                type="button"
                onClick={() =>
                  setStep((current) =>
                    Math.max(current - 1, 0),
                  )
                }
                disabled={
                  step === 0 ||
                  submitApplication.isPending
                }
                className="inline-flex items-center gap-2 rounded-lg border border-[#D9D5CA] px-4 py-2.5 text-sm font-semibold text-[#4B5A52] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft size={16} />
                Back
              </button>

              {step < 2 ? (
                <button
                  type="button"
                  onClick={() =>
                    setStep((current) =>
                      Math.min(
                        current + 1,
                        steps.length - 1,
                      ),
                    )
                  }
                  disabled={!canContinue}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0F6B4C] px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Continue
                  <ArrowRight size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={submit}
                  disabled={
                    submitApplication.isPending ||
                    !isOnline
                  }
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0F6B4C] px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitApplication.isPending && (
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                  )}

                  {!isOnline && (
                    <WifiOff size={16} />
                  )}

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
      </section>
    </main>
  );
}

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
    <label className="grid gap-1.5 text-sm font-medium text-[#14231C]">
      {label}

      <input
        type={type}
        value={value}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="rounded-lg border border-[#D9D5CA] px-3 py-2.5 font-normal outline-none focus:border-[#0F6B4C] focus:ring-1 focus:ring-[#0F6B4C]"
      />
    </label>
  );
}

function Review({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="grid gap-1 rounded-lg bg-[#FAF9F6] px-4 py-3 sm:grid-cols-[150px_1fr]">
      <span className="font-semibold text-[#14231C]">
        {label}
      </span>

      <span>{value || "Not provided"}</span>
    </div>
  );
}