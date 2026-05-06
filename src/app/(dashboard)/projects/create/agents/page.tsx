'use client';

import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { ProjectStepper } from '@/components/projects/ProjectStepper';
import { WizardFooter } from '@/components/projects/WizardFooter';
import { MOCK_AGENTS, AGENT_REGIONS } from '@/lib/mock-agents';
import type { Agent } from '@/lib/mock-agents';
import { useWuShowToast } from '@npm-questionpro/wick-ui-lib';
import { loadWizardState, saveWizardState, type CollectionMode, type WizardStudyType } from '@/lib/wizardStorage';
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
// Constants
// ---------------------------------------------------------------------------

type SelectOption = { value: string; label: string };

const REGION_OPTIONS: SelectOption[] = AGENT_REGIONS.map((r) => ({ value: r, label: r }));

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function Avatar({ agent, size = 'md' }: { agent: Agent; size?: 'sm' | 'md' }) {
  const dim = size === 'sm' ? 'w-7 h-7 text-xs' : 'w-9 h-9 text-sm';
  return (
    <div
      className={`${dim} rounded-full flex items-center justify-center font-semibold text-white shrink-0`}
      style={{ backgroundColor: agent.avatarColor }}
    >
      {agent.initials}
    </div>
  );
}

function CheckIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
      <path d="M2.5 6.5l3 3 5-5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function RemoveIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

interface AgentRowProps {
  agent: Agent;
  selected: boolean;
  onToggle: () => void;
}

function AgentRow({ agent, selected, onToggle }: AgentRowProps) {
  return (
    <tr
      onClick={onToggle}
      className={`cursor-pointer border-b border-gray-100 last:border-0 transition-colors ${
        selected ? 'bg-blue-50 hover:bg-blue-50' : 'hover:bg-gray-50'
      }`}
    >
      {/* Checkbox */}
      <td className="pl-5 pr-3 py-3.5 w-10">
        <div
          className={`w-4.5 h-4.5 w-[18px] h-[18px] rounded border-2 flex items-center justify-center transition-colors ${
            selected ? 'bg-blue-600 border-blue-600' : 'border-gray-300 bg-white'
          }`}
        >
          {selected && <CheckIcon />}
        </div>
      </td>

      {/* Avatar + name */}
      <td className="py-3.5 pr-6">
        <div className="flex items-center gap-3">
          <Avatar agent={agent} />
          <div>
            <p className={`text-sm font-medium leading-snug ${selected ? 'text-blue-900' : 'text-gray-900'}`}>
              {agent.name}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">{agent.email}</p>
          </div>
        </div>
      </td>

      {/* Region */}
      <td className="py-3.5 pr-5 text-sm text-gray-500 whitespace-nowrap">
        {agent.region}
      </td>
    </tr>
  );
}

interface SelectedAgentChipProps {
  agent: Agent;
  onRemove: () => void;
}

function SelectedAgentChip({ agent, onRemove }: SelectedAgentChipProps) {
  return (
    <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg pl-2 pr-2.5 py-1.5">
      <Avatar agent={agent} size="sm" />
      <span className="text-sm font-medium text-gray-800 whitespace-nowrap">{agent.name}</span>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onRemove(); }}
        className="ml-1 text-gray-400 hover:text-gray-600 transition-colors"
        aria-label={`Remove ${agent.name}`}
      >
        <RemoveIcon />
      </button>
    </div>
  );
}

function EmptyState({ hasFilters }: { hasFilters: boolean }) {
  return (
    <tr>
      <td colSpan={3}>
        <div className="flex flex-col items-center justify-center py-14 text-center">
          <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3 text-gray-400">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" strokeLinecap="round" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" strokeLinecap="round" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" strokeLinecap="round" />
            </svg>
          </div>
          <p className="text-sm font-medium text-gray-700 mb-1">
            {hasFilters ? 'No agents match your search' : 'No agents found'}
          </p>
          <p className="text-sm text-gray-400 max-w-xs">
            {hasFilters
              ? 'Try clearing your filters.'
              : 'No agents are available in your organization.'}
          </p>
        </div>
      </td>
    </tr>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function CreateProjectAgentsPage() {
  const router = useRouter();
  const { showToast } = useWuShowToast();
  const [studyType, setStudyType] = useState<WizardStudyType>('single');
  const [collectionMode, setCollectionMode] = useState<CollectionMode>('assigned');

  const [search, setSearch] = useState('');
  const [region, setRegion] = useState<SelectOption>(REGION_OPTIONS[0]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const saved = loadWizardState();
    setTimeout(() => {
      if (saved.studyType) setStudyType(saved.studyType);
      if (saved.collectionMode) setCollectionMode(saved.collectionMode);
      if (saved.selectedAgentIds?.length) setSelectedIds(new Set(saved.selectedAgentIds));
    }, 0);
  }, []);

  const filtered = useMemo(() => {
    return MOCK_AGENTS.filter((a) => {
      const q = search.toLowerCase();
      const matchesSearch = a.name.toLowerCase().includes(q) || a.email.toLowerCase().includes(q);
      const matchesRegion = region.value === 'All Regions' || a.region === region.value;
      return matchesSearch && matchesRegion;
    });
  }, [search, region]);

  const selectedAgents = MOCK_AGENTS.filter((a) => selectedIds.has(a.id));
  const hasFilters = search.trim() !== '' || region.value !== 'All Regions';

  function toggle(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    const allFilteredIds = filtered.map((a) => a.id);
    const allSelected = allFilteredIds.every((id) => selectedIds.has(id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allSelected) allFilteredIds.forEach((id) => next.delete(id));
      else allFilteredIds.forEach((id) => next.add(id));
      return next;
    });
  }

  const allFilteredSelected = filtered.length > 0 && filtered.every((a) => selectedIds.has(a.id));
  const someFilteredSelected = filtered.some((a) => selectedIds.has(a.id)) && !allFilteredSelected;

  function handleContinue() {
    if (selectedIds.size === 0) return;
    const next = collectionMode === 'assigned' ? '/projects/create/contacts' : '/projects/create/review';
    saveWizardState({ selectedAgentIds: [...selectedIds] });
    router.push(next);
  }

  function handleSaveAsDraft() {
    showToast({ message: 'Project saved as draft.', variant: 'success' });
  }

  return (
    <div className="px-8 py-8 pb-24 max-w-[1440px] mx-auto w-full">
      {/* Page header */}
      <div className="mb-6">
        <WuHeading size="lg">Create Project</WuHeading>
        <WuText className="text-gray-500 mt-1">
          Add field agents who will collect responses for this project.
        </WuText>
      </div>

      {/* Stepper */}
      <div className="mb-8 overflow-x-auto pb-1">
        <ProjectStepper
          steps={getWizardSteps(studyType, collectionMode)}
          currentStep={getStepNumber('agents', studyType, collectionMode)}
        />
      </div>

      {/* Search + filter bar */}
      <div className="flex gap-3 mb-4 items-center max-w-3xl">
        <div className="flex-1">
          <WuInput
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            variant="outlined"
          />
        </div>
        <div className="w-44">
          <WuSelect
            data={REGION_OPTIONS}
            accessorKey={{ value: 'value', label: 'label' }}
            value={region}
            onSelect={(v) => setRegion(v as SelectOption)}
            placeholder="All Regions"
          />
        </div>
        {hasFilters && (
          <button
            onClick={() => { setSearch(''); setRegion(REGION_OPTIONS[0]); }}
            className="text-sm text-gray-400 hover:text-gray-600 underline underline-offset-2 transition-colors whitespace-nowrap"
          >
            Clear
          </button>
        )}
      </div>

      {/* Agent table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden max-w-3xl">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              {/* Select-all checkbox */}
              <th className="pl-5 pr-3 py-3 w-10">
                <div
                  onClick={toggleAll}
                  className={`w-[18px] h-[18px] rounded border-2 flex items-center justify-center cursor-pointer transition-colors ${
                    allFilteredSelected
                      ? 'bg-blue-600 border-blue-600'
                      : someFilteredSelected
                      ? 'bg-blue-200 border-blue-400'
                      : 'border-gray-300 bg-white hover:border-gray-400'
                  }`}
                >
                  {allFilteredSelected && <CheckIcon />}
                  {someFilteredSelected && (
                    <div className="w-2 h-0.5 bg-blue-600 rounded-full" />
                  )}
                </div>
              </th>
              <th className="py-3 pr-6 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Agent
              </th>
              <th className="py-3 pr-5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Region
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <EmptyState hasFilters={hasFilters} />
            ) : (
              filtered.map((agent) => (
                <AgentRow
                  key={agent.id}
                  agent={agent}
                  selected={selectedIds.has(agent.id)}
                  onToggle={() => toggle(agent.id)}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Result count */}
      {filtered.length > 0 && (
        <p className="text-xs text-gray-400 mt-2 max-w-3xl">
          {filtered.length} agent{filtered.length !== 1 ? 's' : ''} found
          {selectedIds.size > 0 && (
            <span className="ml-2 text-blue-600 font-medium">
              · {selectedIds.size} selected
            </span>
          )}
        </p>
      )}

      {/* Selected agents chips */}
      {selectedAgents.length > 0 && (
        <div className="mt-4 max-w-3xl">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
            Selected Agents
          </p>
          <div className="flex flex-wrap gap-2">
            {selectedAgents.map((agent) => (
              <SelectedAgentChip
                key={agent.id}
                agent={agent}
                onRemove={() => toggle(agent.id)}
              />
            ))}
          </div>
        </div>
      )}

      <WizardFooter
        backHref="/projects/create/survey"
        onContinue={handleContinue}
        continueDisabled={selectedIds.size === 0}
        onSaveAsDraft={handleSaveAsDraft}
      />
    </div>
  );
}
