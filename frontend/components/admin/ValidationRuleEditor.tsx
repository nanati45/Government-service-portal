"use client";

import type { ServiceFieldType } from "@/services/government-service/types/government-service.types";
import {
  parseValidationConfig,
  serializeValidationConfig,
  type ValidationRules,
} from "@/services/government-service/utils/validation-config";

type ValidationRuleEditorProps = {
  value: string;
  onChange: (value: string) => void;
  fieldType: ServiceFieldType;
  disabled?: boolean;
};

type FormatPreset =
  | "any"
  | "letters"
  | "numbers"
  | "alphanumeric"
  | "phone"
  | "custom";

const FORMAT_PRESETS: Record<
  Exclude<FormatPreset, "any" | "custom">,
  { pattern: string; message: string }
> = {
  letters: {
    pattern: "^[A-Za-z\\s'-]+$",
    message: "Use letters only.",
  },
  numbers: {
    pattern: "^[0-9]+$",
    message: "Use numbers only.",
  },
  alphanumeric: {
    pattern: "^[A-Za-z0-9\\s'-]+$",
    message: "Use letters and numbers only.",
  },
  phone: {
    pattern: "^[0-9+() -]{7,20}$",
    message: "Enter a valid phone number.",
  },
};

function detectPreset(rules: ValidationRules): FormatPreset {
  if (!rules.pattern) return "any";

  const match = Object.entries(FORMAT_PRESETS).find(
    ([, preset]) => preset.pattern === rules.pattern,
  );

  return (match?.[0] as FormatPreset | undefined) || "custom";
}

export default function ValidationRuleEditor({
  value,
  onChange,
  fieldType,
  disabled = false,
}: ValidationRuleEditorProps) {
  const rules = parseValidationConfig(value);
  const selectedPreset = detectPreset(rules);

  const updateRules = (patch: Partial<ValidationRules>) => {
    onChange(serializeValidationConfig({ ...rules, ...patch }));
  };

  const showLengthRules =
    fieldType === "TEXT" ||
    fieldType === "TEXTAREA" ||
    fieldType === "EMAIL" ||
    fieldType === "PHONE";

  const showNumberRules = fieldType === "NUMBER";

  const showFormatRule =
    fieldType === "TEXT" ||
    fieldType === "TEXTAREA" ||
    fieldType === "PHONE";

  const handlePresetChange = (preset: FormatPreset) => {
    if (preset === "any") {
      updateRules({ pattern: undefined, patternMessage: undefined });
      return;
    }

    if (preset === "custom") {
      updateRules({});
      return;
    }

    const selected = FORMAT_PRESETS[preset];
    updateRules({
      pattern: selected.pattern,
      patternMessage: selected.message,
    });
  };

  return (
    <div className="space-y-3 rounded-xl border border-[#F3F4F6] bg-[#FAF9F6] p-4">
      <div>
        <p className="text-[13px] font-medium text-[#4B5A52]">
          Validation rules
        </p>
        <p className="mt-0.5 text-[12px] text-[#6B7280]">
          Set simple limits citizens can understand.
        </p>
      </div>

      {showLengthRules && (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-[12px] font-medium text-[#4B5A52]">
            Minimum length
            <input
              type="number"
              min={0}
              value={rules.minLength ?? ""}
              onChange={(event) =>
                updateRules({
                  minLength: event.target.value
                    ? Number(event.target.value)
                    : undefined,
                })
              }
              disabled={disabled}
              className="rounded-lg border border-[#F3F4F6] bg-white px-3 py-2 text-[13px] outline-none disabled:bg-[#FAF9F6]"
            />
          </label>
          <label className="grid gap-1 text-[12px] font-medium text-[#4B5A52]">
            Maximum length
            <input
              type="number"
              min={0}
              value={rules.maxLength ?? ""}
              onChange={(event) =>
                updateRules({
                  maxLength: event.target.value
                    ? Number(event.target.value)
                    : undefined,
                })
              }
              disabled={disabled}
              className="rounded-lg border border-[#F3F4F6] bg-white px-3 py-2 text-[13px] outline-none disabled:bg-[#FAF9F6]"
            />
          </label>
        </div>
      )}

      {showNumberRules && (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-[12px] font-medium text-[#4B5A52]">
            Minimum value
            <input
              type="number"
              value={rules.min ?? ""}
              onChange={(event) =>
                updateRules({
                  min: event.target.value
                    ? Number(event.target.value)
                    : undefined,
                })
              }
              disabled={disabled}
              className="rounded-lg border border-[#F3F4F6] bg-white px-3 py-2 text-[13px] outline-none disabled:bg-[#FAF9F6]"
            />
          </label>
          <label className="grid gap-1 text-[12px] font-medium text-[#4B5A52]">
            Maximum value
            <input
              type="number"
              value={rules.max ?? ""}
              onChange={(event) =>
                updateRules({
                  max: event.target.value
                    ? Number(event.target.value)
                    : undefined,
                })
              }
              disabled={disabled}
              className="rounded-lg border border-[#F3F4F6] bg-white px-3 py-2 text-[13px] outline-none disabled:bg-[#FAF9F6]"
            />
          </label>
        </div>
      )}

      {showFormatRule && (
        <div className="grid gap-3">
          <label className="grid gap-1 text-[12px] font-medium text-[#4B5A52]">
            Allowed format
            <select
              value={selectedPreset}
              onChange={(event) =>
                handlePresetChange(event.target.value as FormatPreset)
              }
              disabled={disabled}
              className="rounded-lg border border-[#F3F4F6] bg-white px-3 py-2 text-[13px] outline-none disabled:bg-[#FAF9F6]"
            >
              <option value="any">Any text</option>
              <option value="letters">Letters only</option>
              <option value="numbers">Numbers only</option>
              <option value="alphanumeric">Letters and numbers</option>
              <option value="phone">Phone number format</option>
              <option value="custom">Custom advanced rule</option>
            </select>
          </label>

          {selectedPreset === "custom" && (
            <>
              <label className="grid gap-1 text-[12px] font-medium text-[#4B5A52]">
                Custom rule
                <input
                  type="text"
                  value={rules.pattern ?? ""}
                  onChange={(event) =>
                    updateRules({ pattern: event.target.value || undefined })
                  }
                  placeholder="Example: must start with ET-"
                  disabled={disabled}
                  className="rounded-lg border border-[#F3F4F6] bg-white px-3 py-2 text-[13px] outline-none disabled:bg-[#FAF9F6]"
                />
              </label>
              <label className="grid gap-1 text-[12px] font-medium text-[#4B5A52]">
                Hint shown to citizens
                <input
                  type="text"
                  value={rules.patternMessage ?? ""}
                  onChange={(event) =>
                    updateRules({
                      patternMessage: event.target.value || undefined,
                    })
                  }
                  placeholder="Explain what format is expected"
                  disabled={disabled}
                  className="rounded-lg border border-[#F3F4F6] bg-white px-3 py-2 text-[13px] outline-none disabled:bg-[#FAF9F6]"
                />
              </label>
            </>
          )}
        </div>
      )}

      <label className="grid gap-1 text-[12px] font-medium text-[#4B5A52]">
        Custom validation message
        <input
          type="text"
          value={rules.customMessage ?? ""}
          onChange={(event) =>
            updateRules({
              customMessage: event.target.value || undefined,
            })
          }
          placeholder="Shown when this field fails validation"
          disabled={disabled}
          className="rounded-lg border border-[#F3F4F6] bg-white px-3 py-2 text-[13px] outline-none disabled:bg-[#FAF9F6]"
        />
      </label>
    </div>
  );
}
