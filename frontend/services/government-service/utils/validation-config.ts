export interface ValidationRules {
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: string;
  patternMessage?: string;
  customMessage?: string;
}

export function parseValidationConfig(json: string | null | undefined): ValidationRules {
  if (!json || json.trim() === "" || json.trim() === "{}") {
    return {};
  }

  try {
    const parsed = JSON.parse(json) as Record<string, unknown>;
    const rules: ValidationRules = {};

    if (typeof parsed.minLength === "number") rules.minLength = parsed.minLength;
    if (typeof parsed.maxLength === "number") rules.maxLength = parsed.maxLength;
    if (typeof parsed.min === "number") rules.min = parsed.min;
    if (typeof parsed.max === "number") rules.max = parsed.max;
    if (typeof parsed.pattern === "string") rules.pattern = parsed.pattern;
    if (typeof parsed.patternMessage === "string") {
      rules.patternMessage = parsed.patternMessage;
    }
    if (typeof parsed.customMessage === "string") {
      rules.customMessage = parsed.customMessage;
    }

    return rules;
  } catch {
    return {};
  }
}

export function serializeValidationConfig(rules: ValidationRules): string {
  const payload: ValidationRules = {};

  if (rules.minLength !== undefined && rules.minLength >= 0) {
    payload.minLength = rules.minLength;
  }
  if (rules.maxLength !== undefined && rules.maxLength >= 0) {
    payload.maxLength = rules.maxLength;
  }
  if (rules.min !== undefined) payload.min = rules.min;
  if (rules.max !== undefined) payload.max = rules.max;
  if (rules.pattern?.trim()) payload.pattern = rules.pattern.trim();
  if (rules.patternMessage?.trim()) {
    payload.patternMessage = rules.patternMessage.trim();
  }
  if (rules.customMessage?.trim()) {
    payload.customMessage = rules.customMessage.trim();
  }

  return JSON.stringify(payload);
}

export function emptyValidationConfig(): string {
  return "{}";
}
