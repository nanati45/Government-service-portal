"use client";

import { Pencil, WifiOff } from "lucide-react";
import type {
  FormStepResponse,
  ServiceFieldResponse,
} from "@/services/government-service/types/government-service.types";

type ApplicationReviewSummaryProps = {
  steps: FormStepResponse[];
  form: Record<string, unknown>;
  files: Record<string, string[]>;
  onEditStep: (stepIndex: number) => void;
  isOnline: boolean;
};

function formatFieldValue(
  field: ServiceFieldResponse,
  form: Record<string, unknown>,
  files: Record<string, string[]>,
): string {
  const value = form[field.fieldName];
  const fileList = files[field.fieldName] || [];

  if (field.fieldType === "FILE") {
    return fileList.length > 0 ? fileList.join(", ") : "No files uploaded";
  }

  if (field.fieldType === "CHECKBOX") {
    return value === true || value === "true" ? "Yes" : "No";
  }

  if (field.fieldType === "SELECT" || field.fieldType === "RADIO") {
    const selected = String(value ?? "");
    const match = field.options.find((option) => option.value === selected);
    return match?.label || selected || "Not provided";
  }

  if (value === undefined || value === null || value === "") {
    return "Not provided";
  }

  return String(value);
}

export default function ApplicationReviewSummary({
  steps,
  form,
  files,
  onEditStep,
  isOnline,
}: ApplicationReviewSummaryProps) {
  const reviewSteps = steps.filter(
    (step) => !step.title?.toLowerCase().includes("review"),
  );

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-[15px] font-semibold text-[#111827]">
          Review your application
        </h2>
        <p className="mt-1 text-[13px] text-[#6B7280]">
          Check each section below. Use Edit to go back and change any answer
          before submitting.
        </p>
      </div>

      {reviewSteps.map((step, stepIndex) => (
        <section
          key={step.id ?? step.title}
          className="overflow-hidden rounded-xl border border-[#F3F4F6] bg-white"
        >
          <div className="flex items-center justify-between gap-3 border-b border-[#F3F4F6] bg-[#F9FAFB] px-4 py-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#D97706]">
                Step {stepIndex + 1}
              </p>
              <h3 className="text-[14px] font-semibold text-[#111827]">
                {step.title}
              </h3>
              {step.description && (
                <p className="mt-0.5 text-[12px] text-[#6B7280]">
                  {step.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onEditStep(stepIndex)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#F3F4F6] px-3 py-1.5 text-[12px] font-semibold text-[#16A34A] transition hover:bg-[#F0FDF4]"
            >
              <Pencil size={13} />
              Edit
            </button>
          </div>

          <div className="divide-y divide-[#F3F4F6]">
            {step.fields.length === 0 ? (
              <p className="px-4 py-3 text-[12px] text-[#6B7280]">
                No fields in this step.
              </p>
            ) : (
              step.fields.map((field) => (
                <div
                  key={field.id}
                  className="grid gap-1 px-4 py-3 sm:grid-cols-[180px_1fr]"
                >
                  <span className="text-[12px] font-semibold text-[#111827]">
                    {field.label || field.fieldName}
                    {field.required && (
                      <span className="text-[#DC2626]"> *</span>
                    )}
                  </span>
                  <span className="text-[12px] text-[#6B7280]">
                    {formatFieldValue(field, form, files)}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      ))}

      {!isOnline && (
        <div className="flex items-start gap-3 rounded-lg bg-[#FEF2F2] p-4 text-[#DC2626]">
          <WifiOff size={17} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Internet connection required</p>
            <p className="mt-0.5 text-[12px]">
              Your application is saved locally as a draft. Reconnect to
              submit.
            </p>
          </div>
        </div>
      )}

      {isOnline && (
        <div className="rounded-lg bg-[#F0FDF4] p-4 text-[13px] text-[#16A34A]">
          Everything looks ready. Submit when you have confirmed the details
          above.
        </div>
      )}
    </div>
  );
}
