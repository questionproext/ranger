'use client';

import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ProjectStepper } from '@/components/projects/ProjectStepper';
import { SelectableCard } from '@/components/projects/SelectableCard';
import { WizardFooter } from '@/components/projects/WizardFooter';
import { useWuShowToast } from '@npm-questionpro/wick-ui-lib';
import { loadWizardState, saveWizardState, type WizardStudyType, type CollectionMode } from '@/lib/wizardStorage';
import { getStepNumber, getWizardSteps } from '@/lib/wizardFlow';

const WuFormGroup = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuFormGroup })),
  { ssr: false }
);
const WuHeading = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuHeading })),
  { ssr: false }
);
const WuInput = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuInput })),
  { ssr: false }
);
const WuInputError = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuInputError })),
  { ssr: false }
);
const WuText = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuText })),
  { ssr: false }
);
const WuTextarea = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuTextarea })),
  { ssr: false }
);
const WuDatePicker = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuDatePicker })),
  { ssr: false }
);

export type StudyType = 'single' | 'longitudinal';
type ModeType = CollectionMode;

interface StudyTypeOption {
  value: StudyType;
  title: string;
  description: string;
  icon: React.ReactNode;
  helperText: string;
}

const STUDY_TYPE_OPTIONS: StudyTypeOption[] = [
  {
    value: 'single',
    title: 'Single Survey Collection',
    description: 'Collect one response per respondent or contact.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
        <rect x="9" y="3" width="6" height="4" rx="1" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
    helperText: 'Each case/respondent gets one response.',
  },
  {
    value: 'longitudinal',
    title: 'Longitudinal / Case-Based Study',
    description: 'Track the same respondent or entity across multiple visits or waves.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
    helperText: 'Each case can collect multiple responses over time.',
  },
];

const COLLECTION_MODE_OPTIONS: {
  value: ModeType;
  title: string;
  description: string;
  icon: React.ReactNode;
  helperText: string;
}[] = [
  {
    value: 'assigned',
    title: 'Assigned',
    description: 'Use predefined contacts and assign them to agents.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 00-3-3.87" /><path d="M16 3.13a4 4 0 010 7.75" />
      </svg>
    ),
    helperText: 'Contacts step is enabled and required.',
  },
  {
    value: 'open',
    title: 'Open / Intercept',
    description: 'Collect from anyone in the field. No predefined contacts.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" />
        <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
      </svg>
    ),
    helperText: 'Contacts step is skipped.',
  },
];

interface FormState {
  name: string;
  description: string;
  startDate: Date | undefined;
  endDate: Date | undefined;
  studyType: StudyType | null;
  collectionMode: ModeType | null;
}

interface FormErrors {
  endDate?: string;
}

function FieldLabel({ children, required, optional }: { children: React.ReactNode; required?: boolean; optional?: boolean }) {
  return (
    <span className="text-sm font-medium text-gray-700">
      {children}
      {required && <span className="text-red-500 ml-0.5">*</span>}
      {optional && <span className="text-xs font-normal text-gray-400 ml-1">(optional)</span>}
    </span>
  );
}

function SectionDivider({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="sm:col-span-2 pt-2">
      <div className="flex items-center gap-3 mb-1">
        <div className="flex-1 h-px bg-gray-200" />
      </div>
      <h3 className="text-sm font-semibold text-gray-900 mt-3 mb-0.5">{title}</h3>
      <p className="text-xs text-gray-400 leading-relaxed">{subtitle}</p>
    </div>
  );
}

export default function CreateProjectPage() {
  const router = useRouter();
  const { showToast } = useWuShowToast();

  const [form, setForm] = useState<FormState>({
    name: '',
    description: '',
    startDate: undefined,
    endDate: undefined,
    studyType: 'single',
    collectionMode: 'assigned',
  });
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    const saved = loadWizardState();
    setTimeout(() => {
      setForm((prev) => ({
        ...prev,
        name: saved.projectName ?? prev.name,
        description: saved.projectDescription ?? prev.description,
        studyType: (saved.studyType ?? 'single') as StudyType,
        collectionMode: (saved.collectionMode ?? 'assigned') as ModeType,
      }));
    }, 0);
  }, []);

  const canContinue =
    form.name.trim().length > 0 &&
    form.studyType !== null &&
    form.collectionMode !== null;

  function validateDates(f: FormState): FormErrors {
    const errs: FormErrors = {};
    if (f.startDate && f.endDate && f.endDate < f.startDate) {
      errs.endDate = 'End date cannot be before start date.';
    }
    return errs;
  }

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'startDate' || key === 'endDate') {
        setErrors(validateDates(next));
      }
      return next;
    });

    if (key === 'studyType' && value) {
      saveWizardState({
        studyType: value as WizardStudyType,
        singleSurveyId: null,
        visitWaves: [],
      });
    }
    if (key === 'collectionMode' && value) {
      const mode = value as ModeType;
      if (mode === 'open') {
        saveWizardState({ collectionMode: mode, contacts: [] });
      } else {
        saveWizardState({ collectionMode: mode });
      }
    }
  }

  function handleContinue() {
    const errs = validateDates(form);
    setErrors(errs);
    if (Object.keys(errs).length === 0 && canContinue) {
      saveWizardState({
        projectName: form.name.trim(),
        projectDescription: form.description.trim(),
        studyType: form.studyType as WizardStudyType,
        collectionMode: form.collectionMode as ModeType,
      });
      router.push('/projects/create/survey');
    }
  }

  function handleSaveAsDraft() {
    const errs = validateDates(form);
    setErrors(errs);
    if (Object.keys(errs).length === 0 && form.name.trim()) {
      showToast({ message: 'Project saved as draft.', variant: 'success' });
    }
  }

  const selectedStudyOption = STUDY_TYPE_OPTIONS.find((o) => o.value === form.studyType);
  const selectedModeOption = COLLECTION_MODE_OPTIONS.find((o) => o.value === form.collectionMode);
  const steps = getWizardSteps(form.studyType ?? 'single', form.collectionMode ?? 'assigned');

  return (
    <div className="px-8 py-8 pb-24 max-w-[1440px] mx-auto w-full">
      <div className="mb-6">
        <WuHeading size="lg">Create Project</WuHeading>
        <WuText className="text-gray-500 mt-1">
          Set up the basic details for your offline data collection project.
        </WuText>
      </div>

      <div className="mb-8 overflow-x-auto pb-1">
        <ProjectStepper
          steps={steps}
          currentStep={getStepNumber('basic', form.studyType ?? 'single', form.collectionMode ?? 'assigned')}
        />
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-8 max-w-4xl">
        <div className="grid grid-cols-1 gap-y-6 gap-x-8 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <WuFormGroup
              Label={<FieldLabel required>Project Name</FieldLabel>}
              Input={
                <WuInput
                  placeholder="e.g. Urban Customer Satisfaction Q1"
                  value={form.name}
                  onChange={(e) => setField('name', e.target.value)}
                  variant="outlined"
                />
              }
            />
          </div>

          <div className="sm:col-span-2">
            <WuFormGroup
              Label={<FieldLabel optional>Description</FieldLabel>}
              Input={
                <WuTextarea
                  placeholder="Briefly describe the goals and scope of this project..."
                  value={form.description}
                  onChange={(e) => setField('description', e.target.value)}
                  rows={3}
                  variant="outlined"
                />
              }
            />
          </div>

          <SectionDivider
            title="Study Type"
            subtitle="Choose whether this project is one-time or longitudinal."
          />

          <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2" style={{ gap: '16px' }}>
            {STUDY_TYPE_OPTIONS.map((option) => (
              <SelectableCard
                key={option.value}
                title={option.title}
                description={option.description}
                icon={option.icon}
                isSelected={form.studyType === option.value}
                onClick={() => setField('studyType', option.value)}
              />
            ))}
          </div>

          {selectedStudyOption && (
            <div className="sm:col-span-2">
              <div className="flex items-start gap-2.5 px-4 py-3 bg-blue-50 border border-blue-200 rounded-lg">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 mt-0.5">
                  <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <p className="text-xs text-blue-700 leading-relaxed">{selectedStudyOption.helperText}</p>
              </div>
            </div>
          )}

          <SectionDivider
            title="Collection Mode"
            subtitle="Choose assigned contacts or open/intercept collection."
          />

          <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2" style={{ gap: '16px' }}>
            {COLLECTION_MODE_OPTIONS.map((option) => (
              <SelectableCard
                key={option.value}
                title={option.title}
                description={option.description}
                icon={option.icon}
                isSelected={form.collectionMode === option.value}
                onClick={() => setField('collectionMode', option.value)}
              />
            ))}
          </div>

          {selectedModeOption && (
            <div className="sm:col-span-2">
              <div className="flex items-start gap-2.5 px-4 py-3 bg-indigo-50 border border-indigo-200 rounded-lg">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 mt-0.5">
                  <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <p className="text-xs text-indigo-700 leading-relaxed">{selectedModeOption.helperText}</p>
              </div>
            </div>
          )}

          <SectionDivider
            title="Project Timeline"
            subtitle="Set an optional start and end date."
          />

          <div>
            <WuFormGroup
              Label={<FieldLabel optional>Start Date</FieldLabel>}
              Input={
                <WuDatePicker
                  value={form.startDate}
                  onChange={(d) => setField('startDate', d)}
                  placeholder="Select start date"
                  variant="outlined"
                  maxDate={form.endDate}
                />
              }
            />
          </div>

          <div>
            <WuFormGroup
              Label={<FieldLabel optional>End Date</FieldLabel>}
              Input={
                <WuDatePicker
                  value={form.endDate}
                  onChange={(d) => setField('endDate', d)}
                  placeholder="Select end date"
                  variant="outlined"
                  minDate={form.startDate}
                />
              }
              Error={errors.endDate ? <WuInputError message={errors.endDate} /> : undefined}
            />
          </div>
        </div>
      </div>

      <WizardFooter
        backHref="/projects"
        backLabel="Cancel"
        onContinue={handleContinue}
        continueDisabled={!canContinue || !!errors.endDate}
        onSaveAsDraft={handleSaveAsDraft}
        saveAsDraftDisabled={!form.name.trim()}
      />
    </div>
  );
}
