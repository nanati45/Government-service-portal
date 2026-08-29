"use client";

import { ExternalLink, FileText } from "lucide-react";

type ApplicationFormDataViewProps = {
  formData: Record<string, string | undefined>;
  emptyMessage?: string;
};

function isUrl(value: string): boolean {
  return /^https?:\/\//i.test(value);
}

function formatValue(value: string | undefined): string {
  if (!value || value.trim() === "") return "Not provided";
  if (value === "true") return "Yes";
  if (value === "false") return "No";
  return value;
}

export default function ApplicationFormDataView({
  formData,
  emptyMessage = "No form data was submitted with this application.",
}: ApplicationFormDataViewProps) {
  const entries = Object.entries(formData || {}).filter(
    ([, value]) => value !== undefined && value !== null,
  );

  if (entries.length === 0) {
    return (
      <p className="rounded-lg bg-[#F9FAFB] px-4 py-3 text-sm text-[#6B7280]">
        {emptyMessage}
      </p>
    );
  }

  return (
    <div className="divide-y divide-[#F3F4F6] rounded-xl border border-[#F3F4F6] bg-white">
      {entries.map(([fieldName, rawValue]) => {
        const value = formatValue(rawValue);
        const fileNames = rawValue?.includes(",")
          ? rawValue.split(",").map((item) => item.trim()).filter(Boolean)
          : rawValue
            ? [rawValue]
            : [];

        return (
          <div
            key={fieldName}
            className="grid gap-1 px-4 py-3 sm:grid-cols-[180px_1fr]"
          >
            <span className="text-[12px] font-semibold text-[#111827]">
              {fieldName}
            </span>
            <div className="text-[12px] text-[#6B7280]">
              {fileNames.some(isUrl) || fieldName.toLowerCase().includes("document") || fieldName.toLowerCase().includes("file") ? (
                <ul className="space-y-1.5">
                  {fileNames.map((file, index) =>
                    isUrl(file) ? (
                      <li key={`${fieldName}-${index}`}>
                        <a
                          href={file}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[#16A34A] hover:underline"
                        >
                          <ExternalLink size={12} />
                          View document {fileNames.length > 1 ? index + 1 : ""}
                        </a>
                      </li>
                    ) : (
                      <li
                        key={`${fieldName}-${index}`}
                        className="inline-flex items-center gap-1.5"
                      >
                        <FileText size={12} />
                        {file}
                      </li>
                    ),
                  )}
                </ul>
              ) : (
                value
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
