export type WizardStudyType = "single" | "longitudinal";
export type TimingUnit = "days" | "weeks" | "months";
export type CollectionMode = "assigned" | "open";

export interface WizardVisitWave {
  id: string;
  name: string;
  surveyId: string | null;
  timingValue: number | null;
  timingUnit: TimingUnit;
  // Legacy compatibility for older localStorage state.
  dueWindow?: string;
}

export interface RangerWizardState {
  projectName?: string;
  projectDescription?: string;
  studyType?: WizardStudyType;
  collectionMode?: CollectionMode;
  singleSurveyId?: string | null;
  visitWaves?: WizardVisitWave[];
  selectedAgentIds?: string[];
  contacts?: WizardContact[];
}

export interface WizardContact {
  id: string;
  name: string;
  phone: string;
  email: string;
  assignedAgentId: string | null;
  status: "Not Started" | "In Progress" | "Completed";
}

const STORAGE_KEY = "rangerWizardState.v1";

function safeParse(json: string): unknown {
  try {
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function loadWizardState(): RangerWizardState {
  if (typeof window === "undefined") return {};
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return {};

  const parsed = safeParse(raw);
  if (!parsed || typeof parsed !== "object") return {};

  return parsed as RangerWizardState;
}

export function saveWizardState(patch: RangerWizardState): void {
  if (typeof window === "undefined") return;
  const prev = loadWizardState();
  const next: RangerWizardState = { ...prev, ...patch };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

