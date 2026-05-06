'use client';

import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { ProjectStepper } from '@/components/projects/ProjectStepper';
import { WizardFooter } from '@/components/projects/WizardFooter';
import { MOCK_SURVEYS, SURVEY_FOLDERS } from '@/lib/mock-surveys';
import type { Survey, SurveyStatus } from '@/lib/mock-surveys';
import { useWuShowToast } from '@npm-questionpro/wick-ui-lib';
import { loadWizardState, saveWizardState, type TimingUnit, type WizardStudyType, type WizardVisitWave, type CollectionMode } from '@/lib/wizardStorage';
import { getStepNumber, getWizardSteps } from '@/lib/wizardFlow';

const WuButton = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuButton })),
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
const WuSelect = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuSelect })),
  { ssr: false }
);
const WuText = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuText })),
  { ssr: false }
);

// ---------------------------------------------------------------------------
// Static data
// ---------------------------------------------------------------------------

type SelectOption = { value: string; label: string };

const FOLDER_OPTIONS: SelectOption[] = SURVEY_FOLDERS.map((f) => ({ value: f, label: f }));

const SORT_OPTIONS: SelectOption[] = [
  { value: 'modified_desc', label: 'Last Modified' },
  { value: 'name_asc', label: 'Name (A → Z)' },
  { value: 'name_desc', label: 'Name (Z → A)' },
  { value: 'questions_desc', label: 'Most Questions' },
];

const STATUS_STYLES: Record<SurveyStatus, string> = {
  Active: 'bg-green-50 text-green-700 border border-green-200',
  Draft: 'bg-gray-100 text-gray-500 border border-gray-200',
};
const TIMING_UNIT_OPTIONS: { value: TimingUnit; label: string }[] = [
  { value: 'days', label: 'Days' },
  { value: 'weeks', label: 'Weeks' },
  { value: 'months', label: 'Months' },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function SurveyIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2M9 12h6M9 16h4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function RadioIndicator({ selected }: { selected: boolean }) {
  return (
    <div
      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
        selected ? 'border-blue-600 bg-blue-600' : 'border-gray-300 bg-white'
      }`}
    >
      {selected && <div className="w-2 h-2 rounded-full bg-white" />}
    </div>
  );
}

interface SurveyRowProps {
  survey: Survey;
  selected: boolean;
  onClick: () => void;
}

function SurveyRow({ survey, selected, onClick }: SurveyRowProps) {
  return (
    <tr
      onClick={onClick}
      className={`cursor-pointer transition-colors border-b border-gray-100 last:border-0 ${
        selected ? 'bg-blue-50 hover:bg-blue-50' : 'hover:bg-gray-50'
      }`}
    >
      {/* Radio */}
      <td className="pl-5 pr-3 py-4 w-10">
        <RadioIndicator selected={selected} />
      </td>

      {/* Survey name + folder */}
      <td className="py-4 pr-6">
        <div className="flex items-center gap-3">
          <span className={`shrink-0 ${selected ? 'text-blue-600' : 'text-gray-400'}`}>
            <SurveyIcon />
          </span>
          <div>
            <p className={`text-sm font-medium leading-snug ${selected ? 'text-blue-900' : 'text-gray-900'}`}>
              {survey.name}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">{survey.folder}</p>
          </div>
        </div>
      </td>

      {/* Questions */}
      <td className="py-4 pr-6 text-sm text-gray-600 whitespace-nowrap">
        {survey.questionCount} questions
      </td>

      {/* Est. time */}
      <td className="py-4 pr-6 text-sm text-gray-500 whitespace-nowrap">
        ~{survey.estimatedMinutes} min
      </td>

      {/* Status */}
      <td className="py-4 pr-6">
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[survey.status]}`}>
          {survey.status}
        </span>
      </td>

      {/* Last modified */}
      <td className="py-4 pr-5 text-xs text-gray-400 whitespace-nowrap">
        {formatDate(survey.lastModified)}
      </td>
    </tr>
  );
}

function SelectedSurveySummary({ survey }: { survey: Survey }) {
  return (
    <div className="flex items-center gap-5 bg-blue-50 border border-blue-200 rounded-lg px-5 py-4 mt-4 max-w-4xl">
      <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
        <SurveyIcon />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-blue-900 truncate">{survey.name}</p>
        <p className="text-xs text-blue-600 mt-0.5">{survey.folder}</p>
      </div>
      <div className="flex items-center gap-6 text-sm shrink-0">
        <div className="text-center">
          <p className="font-semibold text-gray-900">{survey.questionCount}</p>
          <p className="text-xs text-gray-500">Questions</p>
        </div>
        <div className="text-center">
          <p className="font-semibold text-gray-900">~{survey.estimatedMinutes} min</p>
          <p className="text-xs text-gray-500">Est. time</p>
        </div>
        <div className="text-center">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[survey.status]}`}>
            {survey.status}
          </span>
          <p className="text-xs text-gray-500 mt-1">Status</p>
        </div>
      </div>
    </div>
  );
}

interface EmptyStateProps {
  hasSearch: boolean;
  hasFilter: boolean;
}

function EmptyState({ hasSearch, hasFilter }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mb-4 text-gray-400">
        <SurveyIcon />
      </div>
      <p className="text-sm font-medium text-gray-700 mb-1">
        {hasSearch || hasFilter ? 'No surveys match your search' : 'No surveys found'}
      </p>
      <p className="text-sm text-gray-400 max-w-xs">
        {hasSearch || hasFilter
          ? 'Try clearing your filters or searching with a different term.'
          : 'Create a survey in QuestionPro first, then return here to attach it to your project.'}
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

function makeId() {
  return `vw-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function normalizeWave(legacy: Partial<WizardVisitWave>, idx: number): WizardVisitWave {
  const parsed =
    typeof legacy.timingValue === 'number'
      ? legacy.timingValue
      : typeof legacy.dueWindow === 'string'
      ? parseInt(legacy.dueWindow.replace(/\D/g, ''), 10)
      : NaN;

  return {
    id: legacy.id ?? makeId(),
    name: legacy.name ?? (idx === 0 ? 'Baseline' : `Follow-up ${idx}`),
    surveyId: legacy.surveyId ?? null,
    timingValue: Number.isFinite(parsed) ? Math.max(0, parsed) : idx === 0 ? 0 : null,
    timingUnit: legacy.timingUnit ?? 'days',
  };
}

function NameDuplicateHint({ names }: { names: string[] }) {
  const normalized = names.map((n) => n.trim().toLowerCase()).filter(Boolean);
  const seen = new Set<string>();
  let duplicates = false;
  for (const n of normalized) {
    if (seen.has(n)) {
      duplicates = true;
      break;
    }
    seen.add(n);
  }

  if (!duplicates) return null;
  return (
    <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
      Visit/Wave names must be unique.
    </p>
  );
}

function VisitsWavesTable({
  waves,
  onChangeName,
  onChangeSurvey,
  onChangeTimingValue,
  onChangeTimingUnit,
  onAddAfter,
  onDelete,
}: {
  waves: WizardVisitWave[];
  onChangeName: (id: string, name: string) => void;
  onChangeSurvey: (id: string, surveyId: string | null) => void;
  onChangeTimingValue: (id: string, rawValue: string) => void;
  onChangeTimingUnit: (id: string, unit: TimingUnit) => void;
  onAddAfter: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden max-w-4xl">
      <div className="px-6 py-4 border-b border-gray-100">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Visits / Waves</p>
        <p className="text-sm text-gray-500 mt-1">Each case can collect one response per visit or wave.</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Visit / Wave
              </th>
              <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Survey
              </th>
              <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Start After
              </th>
              <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {waves.map((w, idx) => {
              const isLastRow = idx === waves.length - 1;
              const isBaselineRow = idx === 0;
              const canDelete = !isBaselineRow || waves.length > 1;

              return (
              <tr key={w.id} className="border-b border-gray-100 last:border-0">
                <td className="py-3.5 px-4 align-top">
                  <WuInput
                    placeholder="e.g. Baseline"
                    value={w.name}
                    onChange={(e) => onChangeName(w.id, e.target.value)}
                    variant="outlined"
                  />
                </td>
                <td className="py-3.5 px-4 align-top">
                  <select
                    value={w.surveyId ?? ''}
                    onChange={(e) => onChangeSurvey(w.id, e.target.value || null)}
                    className={`w-full text-sm rounded-md border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      !w.surveyId ? 'border-amber-300 bg-amber-50' : 'border-gray-200 bg-white'
                    }`}
                  >
                    <option value="">Select a survey</option>
                    {MOCK_SURVEYS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.folder})
                      </option>
                    ))}
                  </select>
                </td>
                <td className="py-3.5 px-4 align-top">
                  <div className="flex items-center gap-2">
                    <div className="w-24">
                      <WuInput
                        type="number"
                        min={0}
                        step={1}
                        placeholder={idx === 0 ? '0' : '30'}
                        value={w.timingValue ?? ''}
                        onChange={(e) => onChangeTimingValue(w.id, e.target.value)}
                        variant="outlined"
                      />
                    </div>
                    <div className="w-28">
                      <WuSelect
                        data={TIMING_UNIT_OPTIONS}
                        accessorKey={{ value: 'value', label: 'label' }}
                        value={TIMING_UNIT_OPTIONS.find((o) => o.value === w.timingUnit) ?? TIMING_UNIT_OPTIONS[0]}
                        onSelect={(opt) => onChangeTimingUnit(w.id, (opt as { value: TimingUnit }).value)}
                        placeholder="Days"
                      />
                    </div>
                  </div>
                </td>
                <td className="py-3.5 px-4 text-right align-top">
                  <div className="flex items-center justify-end gap-2">
                    {isLastRow && (
                      <button
                        type="button"
                        onClick={() => onAddAfter(w.id)}
                        className="w-7 h-7 inline-flex items-center justify-center rounded border border-blue-200 text-blue-700 bg-blue-50 hover:bg-blue-100 transition-colors"
                        aria-label="Add visit/wave row"
                        title="Add row"
                      >
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                          <path d="M6 2v8M2 6h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                      </button>
                    )}
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => onDelete(w.id)}
                        className="w-7 h-7 inline-flex items-center justify-center rounded border border-red-200 text-red-600 bg-white hover:bg-red-50 transition-colors"
                        aria-label="Delete visit/wave row"
                        title="Delete row"
                      >
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                          <path d="M2.5 6h7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                      </button>
                    )}
                  </div>
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function CreateProjectSurveyPage() {
  const router = useRouter();
  const { showToast } = useWuShowToast();

  const [studyType, setStudyType] = useState<WizardStudyType>('single');
  const [collectionMode, setCollectionMode] = useState<CollectionMode>('assigned');

  const [search, setSearch] = useState('');
  const [folder, setFolder] = useState<SelectOption>(FOLDER_OPTIONS[0]);
  const [sort, setSort] = useState<SelectOption>(SORT_OPTIONS[0]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [visitWaves, setVisitWaves] = useState<WizardVisitWave[]>([]);

  const [hydrated, setHydrated] = useState(false);

  const selectedSurvey = MOCK_SURVEYS.find((s) => s.id === selectedId) ?? null;

  const defaultWaves = useMemo<WizardVisitWave[]>(
    () => [
      { id: makeId(), name: 'Baseline', surveyId: null, timingValue: 0, timingUnit: 'days' },
      { id: makeId(), name: 'Follow-up 1', surveyId: null, timingValue: 30, timingUnit: 'days' },
    ],
    []
  );

  useEffect(() => {
    const saved = loadWizardState();
    // Avoid calling setState synchronously inside this effect (eslint rule).
    setTimeout(() => {
      if (saved.studyType) setStudyType(saved.studyType);
      if (saved.collectionMode) setCollectionMode(saved.collectionMode);

      if ((saved.studyType ?? 'single') === 'single') {
        setSelectedId(saved.singleSurveyId ?? null);
      } else {
        const waves = (saved.visitWaves ?? []).map((w, idx) => normalizeWave(w, idx));
        setVisitWaves(waves.length ? waves : defaultWaves);
      }
      setHydrated(true);
    }, 0);
  }, [defaultWaves]);

  useEffect(() => {
    if (!hydrated) return;
    if (studyType === 'single') {
      saveWizardState({ studyType, singleSurveyId: selectedId });
    } else {
      saveWizardState({ studyType, visitWaves });
    }
  }, [hydrated, studyType, selectedId, visitWaves]);

  const filtered = useMemo(() => {
    let result = MOCK_SURVEYS.filter((s) => {
      const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase());
      const matchesFolder = folder.value === 'All Folders' || s.folder === folder.value;
      return matchesSearch && matchesFolder;
    });

    switch (sort.value) {
      case 'name_asc':
        result = [...result].sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name_desc':
        result = [...result].sort((a, b) => b.name.localeCompare(a.name));
        break;
      case 'questions_desc':
        result = [...result].sort((a, b) => b.questionCount - a.questionCount);
        break;
      default: // modified_desc
        result = [...result].sort(
          (a, b) => new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime()
        );
    }

    return result;
  }, [search, folder, sort]);

  const hasFilters = search.trim() !== '' || folder.value !== 'All Folders';

  function handleContinue() {
    if (studyType === 'single') {
      if (!selectedId) return;
    } else {
      // Guard: button should be disabled, but keep runtime safe.
      if (!visitWaves.length) return;
      if (visitWaves.some((w) => !w.surveyId)) return;
      const normalized = visitWaves.map((w) => w.name.trim().toLowerCase());
      if (new Set(normalized).size !== normalized.length) return;
      if (visitWaves.some((w) => w.timingValue === null || !Number.isInteger(w.timingValue) || w.timingValue < 0)) return;
    }
    router.push('/projects/create/agents');
  }

  function handleSaveAsDraft() {
    showToast({ message: 'Project saved as draft.', variant: 'success' });
  }

  // -----------------------------
  // Longitudinal validation
  // -----------------------------
  const normalizedNames = useMemo(
    () => visitWaves.map((w) => w.name.trim().toLowerCase()),
    [visitWaves]
  );
  const hasDuplicateNames = normalizedNames.length > 0 && new Set(normalizedNames).size !== normalizedNames.length;
  const timingKeys = visitWaves
    .filter((w) => w.timingValue !== null && Number.isInteger(w.timingValue) && w.timingValue >= 0)
    .map((w) => `${w.timingValue}-${w.timingUnit}`);
  const hasDuplicateTimings = timingKeys.length > 0 && new Set(timingKeys).size !== timingKeys.length;
  const allWavesHaveSurvey = visitWaves.length > 0 && visitWaves.every((w) => !!w.surveyId);
  const allWaveNamesFilled = visitWaves.length > 0 && visitWaves.every((w) => w.name.trim().length > 0);
  const allWaveTimingsValid =
    visitWaves.length > 0 &&
    visitWaves.every((w) => w.timingValue !== null && Number.isInteger(w.timingValue) && w.timingValue >= 0);
  const canContinueLongitudinal =
    visitWaves.length > 0 &&
    allWavesHaveSurvey &&
    allWaveNamesFilled &&
    allWaveTimingsValid &&
    !hasDuplicateNames &&
    !hasDuplicateTimings;

  function handleDeleteWave(id: string) {
    setVisitWaves((prev) => {
      const targetIdx = prev.findIndex((w) => w.id === id);
      if (targetIdx < 0) return prev;
      const isBaselineRow = targetIdx === 0;
      if (isBaselineRow && prev.length === 1) return prev;
      return prev.filter((w) => w.id !== id);
    });
  }

  function handleAddWaveAfter(id: string) {
    setVisitWaves((prev) => {
      const idx = prev.findIndex((w) => w.id === id);
      if (idx < 0) return [...prev, { id: makeId(), name: '', surveyId: null, timingValue: null, timingUnit: 'days' }];
      const next = [...prev];
      next.splice(idx + 1, 0, { id: makeId(), name: '', surveyId: null, timingValue: null, timingUnit: 'days' });
      return next;
    });
  }

  return (
    <div className="px-8 py-8 pb-6 max-w-[1440px] mx-auto w-full min-h-[calc(100vh-56px)] flex flex-col">
      {/* Page header */}
      <div className="mb-6">
        <WuHeading size="lg">Create Project</WuHeading>
        <WuText className="text-gray-500 mt-1">
          {studyType === 'longitudinal'
            ? 'Define visits or waves and attach surveys for each data collection point.'
            : 'Attach a survey to your offline data collection project.'}
        </WuText>
      </div>

      {/* Stepper */}
      <div className="mb-8 overflow-x-auto pb-1">
        <ProjectStepper
          steps={getWizardSteps(studyType, collectionMode)}
          currentStep={getStepNumber('surveyOrWaves', studyType, collectionMode)}
        />
      </div>

      <div className="flex-1">
      {studyType === 'longitudinal' ? (
        <>
          <VisitsWavesTable
            waves={visitWaves}
            onChangeName={(id, name) =>
              setVisitWaves((prev) =>
                prev.map((w) => (w.id === id ? { ...w, name } : w))
              )
            }
            onChangeSurvey={(id, surveyId) =>
              setVisitWaves((prev) =>
                prev.map((w) => (w.id === id ? { ...w, surveyId } : w))
              )
            }
            onChangeTimingValue={(id, rawValue) =>
              setVisitWaves((prev) =>
                prev.map((w) => {
                  if (w.id !== id) return w;
                  if (rawValue === '') return { ...w, timingValue: null };
                  if (!/^\d+$/.test(rawValue)) return w;
                  return { ...w, timingValue: Number(rawValue) };
                })
              )
            }
            onChangeTimingUnit={(id, timingUnit) =>
              setVisitWaves((prev) =>
                prev.map((w) => (w.id === id ? { ...w, timingUnit } : w))
              )
            }
            onAddAfter={handleAddWaveAfter}
            onDelete={(id) => handleDeleteWave(id)}
          />

          <div className="max-w-4xl mt-3 space-y-2">
            <NameDuplicateHint names={visitWaves.map((w) => w.name)} />
            {hasDuplicateTimings && (
              <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                Each visit/wave should have a unique timing value and unit.
              </p>
            )}
            <p className="text-xs text-gray-500">
              Defines when this visit should be completed relative to case start.
            </p>
          </div>
        </>
      ) : (
        <>
          {/* Search + filter bar */}
          <div className="flex gap-3 mb-4 items-center max-w-4xl">
            <div className="flex-1">
              <WuInput
                placeholder="Search surveys..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                variant="outlined"
              />
            </div>
            <div className="w-52">
              <WuSelect
                data={FOLDER_OPTIONS}
                accessorKey={{ value: 'value', label: 'label' }}
                value={folder}
                onSelect={(v) => setFolder(v as SelectOption)}
                placeholder="All Folders"
              />
            </div>
            <div className="w-48">
              <WuSelect
                data={SORT_OPTIONS}
                accessorKey={{ value: 'value', label: 'label' }}
                value={sort}
                onSelect={(v) => setSort(v as SelectOption)}
                placeholder="Sort by"
              />
            </div>
            {hasFilters && (
              <button
                onClick={() => { setSearch(''); setFolder(FOLDER_OPTIONS[0]); }}
                className="text-sm text-gray-400 hover:text-gray-600 underline underline-offset-2 transition-colors whitespace-nowrap"
              >
                Clear
              </button>
            )}
          </div>

          {/* Survey table */}
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden max-w-4xl">
            {filtered.length === 0 ? (
              <EmptyState hasSearch={search !== ''} hasFilter={folder.value !== 'All Folders'} />
            ) : (
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="pl-5 pr-3 py-3 w-10" />
                    <th className="py-3 pr-6 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Survey
                    </th>
                    <th className="py-3 pr-6 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Questions
                    </th>
                    <th className="py-3 pr-6 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Est. Time
                    </th>
                    <th className="py-3 pr-6 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Status
                    </th>
                    <th className="py-3 pr-5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Last Modified
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((survey) => (
                    <SurveyRow
                      key={survey.id}
                      survey={survey}
                      selected={selectedId === survey.id}
                      onClick={() => setSelectedId(survey.id === selectedId ? null : survey.id)}
                    />
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Result count */}
          {filtered.length > 0 && (
            <p className="text-xs text-gray-400 mt-2 max-w-4xl">
              {filtered.length} survey{filtered.length !== 1 ? 's' : ''} found
            </p>
          )}

          {/* Selected survey summary */}
          {selectedSurvey && <SelectedSurveySummary survey={selectedSurvey} />}
        </>
      )}
      </div>

      <div className="mt-auto pt-6">
        <WizardFooter
          backHref="/projects/create"
          onContinue={handleContinue}
          continueDisabled={studyType === 'single' ? !selectedId : !canContinueLongitudinal}
          onSaveAsDraft={handleSaveAsDraft}
        />
      </div>
    </div>
  );
}
