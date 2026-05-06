import type { CollectionMode, WizardStudyType } from "@/lib/wizardStorage";

export interface WizardStepItem {
  label: string;
  key: "basic" | "surveyOrWaves" | "agents" | "contacts" | "review";
}

export function getWizardSteps(studyType: WizardStudyType, collectionMode: CollectionMode): WizardStepItem[] {
  return [
    { key: "basic", label: "Basic Details" },
    { key: "surveyOrWaves", label: studyType === "single" ? "Survey" : "Visits / Waves" },
    { key: "agents", label: "Agents" },
    ...(collectionMode === "assigned" ? [{ key: "contacts" as const, label: "Contacts" }] : []),
    { key: "review", label: "Review" },
  ];
}

export function getStepNumber(
  stepKey: WizardStepItem["key"],
  studyType: WizardStudyType,
  collectionMode: CollectionMode
): number {
  const idx = getWizardSteps(studyType, collectionMode).findIndex((s) => s.key === stepKey);
  return idx >= 0 ? idx + 1 : 1;
}

