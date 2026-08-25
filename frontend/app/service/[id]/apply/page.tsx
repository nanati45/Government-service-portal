"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, FileUp, Loader2 } from "lucide-react";

import { useSubmitApplication } from "@/services/application/hooks/useApplications";
import type { ApplicationRequest } from "@/services/application/types/application.types";
import DashboardSidebar from "@/components/DashboardSidebar";

const steps = ["Personal information", "Documents", "Review and submit"];

const initialForm: ApplicationRequest = {
  serviceId: 0,
  fullName: "",
  dateOfBirth: "",
  gender: "",
  nationalId: "",
  phone: "",
  address: "",
  documentUrls: "",
  message: "",
};

export default function ResidentIdApplicationPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const submitApplication = useSubmitApplication();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<ApplicationRequest>({
    ...initialForm,
    serviceId: Number(params.id),
  });
  const [files, setFiles] = useState<string[]>([]);
  const [submittedReference, setSubmittedReference] = useState<string | null>(
    null,
  );

  const update = (field: keyof ApplicationRequest, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const validationMessage = (() => {
    if (step !== 0) {
      return files.length === 0 ? "Add at least one supporting document." : "";
    }
    if (form.fullName.trim().length < 3)
      return "Enter your full name (at least 3 characters).";
    if (!form.dateOfBirth || new Date(form.dateOfBirth) >= new Date())
      return "Enter a valid date of birth.";
    if (!form.gender) return "Select your gender.";
    if (!/^[A-Za-z0-9-]{5,30}$/.test(form.nationalId))
      return "National ID must be 5-30 letters, numbers, or hyphens.";
    if (!/^[0-9+() -]{7,20}$/.test(form.phone))
      return "Enter a valid phone number.";
    if (form.address.trim().length < 5) return "Enter your complete address.";
    return "";
  })();
  const canContinue = !validationMessage;

  const handleFiles = (event: React.ChangeEvent<HTMLInputElement>) => {
    const names = Array.from(event.target.files ?? []).map((file) => file.name);
    setFiles(names);
    update("documentUrls", names.join(", "));
  };

  const submit = () => {
    submitApplication.mutate(form, {
      onSuccess: (application) =>
        setSubmittedReference(application.referenceNumber),
    });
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
        <DashboardSidebar role="CITIZEN" active="/services" />
        <div className="min-w-0 flex-1 px-4 sm:px-8">
          <Link
            href="/dashboard/citizen"
            className="inline-flex items-center gap-2 text-sm text-[#0F6B4C]"
          >
            <ArrowLeft size={16} /> Back to dashboard
          </Link>
          <div className="mt-6 rounded-2xl border border-[#E7E4DC] bg-white p-6 shadow-sm sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#B08D57]">
              Resident ID Card Application
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold text-[#14231C]">
              Complete your application
            </h1>
            <div className="mt-8 grid grid-cols-3 gap-2">
              {steps.map((label, index) => (
                <div
                  key={label}
                  className={`border-t-2 pt-3 text-xs font-medium ${index <= step ? "border-[#0F6B4C] text-[#0F6B4C]" : "border-[#E7E4DC] text-[#6B7A72]"}`}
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
                  onChange={(value) => update("fullName", value)}
                />
                <Field
                  label="Date of birth"
                  type="date"
                  value={form.dateOfBirth}
                  onChange={(value) => update("dateOfBirth", value)}
                />
                <label className="grid gap-1.5 text-sm font-medium text-[#14231C]">
                  Gender
                  <select
                    value={form.gender}
                    onChange={(event) => update("gender", event.target.value)}
                    className="rounded-lg border border-[#D9D5CA] px-3 py-2.5 font-normal"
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
                <label className="grid gap-1.5 text-sm font-medium text-[#14231C] sm:col-span-2">
                  Address
                  <textarea
                    value={form.address}
                    onChange={(event) => update("address", event.target.value)}
                    rows={3}
                    className="rounded-lg border border-[#D9D5CA] px-3 py-2.5 font-normal"
                  />
                </label>
              </div>
            )}

            {step === 1 && (
              <div className="mt-8">
                <label className="flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#C9C3B6] bg-[#FAF9F6] p-6 text-center">
                  <FileUp className="text-[#0F6B4C]" size={30} />
                  <span className="mt-3 text-sm font-semibold text-[#14231C]">
                    Choose supporting documents
                  </span>
                  <span className="mt-1 text-xs text-[#6B7A72]">
                    National ID, proof of address, or other required files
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
                    {files.map((file) => (
                      <li
                        key={file}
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
                <Review label="Full name" value={form.fullName} />
                <Review label="Date of birth" value={form.dateOfBirth} />
                <Review label="Gender" value={form.gender} />
                <Review label="National ID" value={form.nationalId} />
                <Review label="Phone" value={form.phone} />
                <Review label="Address" value={form.address} />
                <Review label="Documents" value={files.join(", ")} />
              </div>
            )}

            {submitApplication.isError && (
              <p className="mt-5 text-sm text-red-600">
                {submitApplication.error.message}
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
                onClick={() => setStep((current) => current - 1)}
                disabled={step === 0 || submitApplication.isPending}
                className="inline-flex items-center gap-2 rounded-lg border border-[#D9D5CA] px-4 py-2.5 text-sm font-semibold text-[#4B5A52] disabled:opacity-40"
              >
                <ArrowLeft size={16} /> Back
              </button>
              {step < 2 ? (
                <button
                  type="button"
                  onClick={() => setStep((current) => current + 1)}
                  disabled={!canContinue}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0F6B4C] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
                >
                  Continue <ArrowRight size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={submit}
                  disabled={submitApplication.isPending}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0F6B4C] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {submitApplication.isPending && (
                    <Loader2 size={16} className="animate-spin" />
                  )}{" "}
                  Submit application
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
        onChange={(event) => onChange(event.target.value)}
        className="rounded-lg border border-[#D9D5CA] px-3 py-2.5 font-normal"
      />
    </label>
  );
}

function Review({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 rounded-lg bg-[#FAF9F6] px-4 py-3 sm:grid-cols-[150px_1fr]">
      <span className="font-semibold text-[#14231C]">{label}</span>
      <span>{value || "Not provided"}</span>
    </div>
  );
}
