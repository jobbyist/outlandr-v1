export type Direction = "outbound" | "inbound";

export interface AssessmentState {
  direction: Direction | null;
  answers: Record<string, string>;
  completed: boolean;
  plan?: "free" | "pro" | "expert";
}

const KEY = "outlandr.assessment.v1";

export const emptyAssessment: AssessmentState = {
  direction: null,
  answers: {},
  completed: false,
};

export function loadAssessment(): AssessmentState {
  if (typeof window === "undefined") return emptyAssessment;
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? { ...emptyAssessment, ...(JSON.parse(raw) as AssessmentState) } : emptyAssessment;
  } catch {
    return emptyAssessment;
  }
}

export function saveAssessment(state: AssessmentState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable */
  }
}

/** Deterministic preview scoring used before the AI engine is wired up. */
export function scoreAssessment(state: AssessmentState) {
  const answered = Object.keys(state.answers).length;
  const base = Math.min(95, 42 + answered * 6);
  return {
    overall: base,
    visa: Math.min(96, base + 8),
    financial: Math.max(30, base - 6),
    tax: state.direction === "outbound" ? Math.max(25, base - 19) : null,
    employment: Math.max(35, base - 3),
    documents: Math.max(30, base - 12),
  };
}
