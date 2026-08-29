"use client";

import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import type { FieldOptionRequest } from "@/services/government-service/types/government-service.types";

type FieldOptionsEditorProps = {
  options: FieldOptionRequest[];
  onChange: (options: FieldOptionRequest[]) => void;
  disabled?: boolean;
};

function slugify(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, "_");
}

export default function FieldOptionsEditor({
  options,
  onChange,
  disabled = false,
}: FieldOptionsEditorProps) {
  const addOption = () => {
    onChange([
      ...options,
      {
        label: "",
        value: "",
        displayOrder: options.length + 1,
      },
    ]);
  };

  const updateOption = (
    index: number,
    patch: Partial<FieldOptionRequest>,
  ) => {
    onChange(
      options.map((option, optionIndex) => {
        if (optionIndex !== index) return option;

        const next = { ...option, ...patch };

        if ("label" in patch && !patch.value) {
          next.value = slugify(next.label);
        }

        return next;
      }),
    );
  };

  const removeOption = (index: number) => {
    onChange(
      options
        .filter((_, optionIndex) => optionIndex !== index)
        .map((option, optionIndex) => ({
          ...option,
          displayOrder: optionIndex + 1,
        })),
    );
  };

  const moveOption = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= options.length) return;

    const reordered = [...options];
    [reordered[index], reordered[targetIndex]] = [
      reordered[targetIndex],
      reordered[index],
    ];

    onChange(
      reordered.map((option, optionIndex) => ({
        ...option,
        displayOrder: optionIndex + 1,
      })),
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-[13px] font-medium text-[#4B5A52]">
          Answer choices
        </label>
        <button
          type="button"
          onClick={addOption}
          disabled={disabled}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[12px] font-semibold text-[#16A34A] transition hover:bg-[#F0FDF4] disabled:opacity-50"
        >
          <Plus size={14} />
          Add option
        </button>
      </div>

      {options.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[#F3F4F6] px-3 py-4 text-[12px] text-[#6B7280]">
          Add at least one choice for select or radio fields.
        </p>
      ) : (
        <div className="space-y-2">
          {options.map((option, index) => (
            <div
              key={`option-${index}`}
              className="grid gap-2 rounded-xl border border-[#F3F4F6] bg-[#FAF9F6] p-3 sm:grid-cols-[1fr_1fr_auto]"
            >
              <input
                type="text"
                value={option.label}
                onChange={(event) =>
                  updateOption(index, { label: event.target.value })
                }
                placeholder="Display label"
                disabled={disabled}
                className="rounded-lg border border-[#F3F4F6] bg-white px-3 py-2 text-[13px] outline-none disabled:bg-[#FAF9F6]"
              />
              <input
                type="text"
                value={option.value}
                onChange={(event) =>
                  updateOption(index, { value: event.target.value })
                }
                placeholder="Stored value"
                disabled={disabled}
                className="rounded-lg border border-[#F3F4F6] bg-white px-3 py-2 text-[13px] outline-none disabled:bg-[#FAF9F6]"
              />
              <div className="flex items-center justify-end gap-1">
                <button
                  type="button"
                  onClick={() => moveOption(index, "up")}
                  disabled={disabled || index === 0}
                  aria-label="Move option up"
                  className="rounded-md p-1.5 text-[#6B7280] hover:bg-white disabled:opacity-40"
                >
                  <ChevronUp size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => moveOption(index, "down")}
                  disabled={disabled || index === options.length - 1}
                  aria-label="Move option down"
                  className="rounded-md p-1.5 text-[#6B7280] hover:bg-white disabled:opacity-40"
                >
                  <ChevronDown size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => removeOption(index)}
                  disabled={disabled}
                  aria-label="Remove option"
                  className="rounded-md p-1.5 text-[#DC2626] hover:bg-white disabled:opacity-40"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
