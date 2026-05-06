'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { MOCK_PROJECTS } from '@/lib/mock-projects';
import type { Project, ProjectStatus } from '@/types/project';
import type { IWuTableColumnDef } from '@npm-questionpro/wick-ui-lib';

const WuButton = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuButton })),
  { ssr: false }
);
const WuDataTable = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuDataTable })),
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

type SelectOption = { value: string; label: string };

const STATUS_OPTIONS: SelectOption[] = [
  { value: 'all', label: 'All Statuses' },
  { value: 'Draft', label: 'Draft' },
  { value: 'Active', label: 'Active' },
  { value: 'Completed', label: 'Completed' },
  { value: 'Paused', label: 'Paused' },
];

const TYPE_OPTIONS: SelectOption[] = [
  { value: 'all', label: 'All Types' },
  { value: 'Open', label: 'Open' },
  { value: 'Assigned', label: 'Assigned' },
];

const STATUS_STYLES: Record<ProjectStatus, string> = {
  Draft: 'bg-gray-100 text-gray-600 border border-gray-200',
  Active: 'bg-green-50 text-green-700 border border-green-200',
  Completed: 'bg-blue-50 text-blue-700 border border-blue-200',
  Paused: 'bg-amber-50 text-amber-700 border border-amber-200',
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function EmptyState({ hasFilters }: { hasFilters: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="1.5">
          <path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
        </svg>
      </div>
      <p className="text-sm font-medium text-gray-700 mb-1">
        {hasFilters ? 'No projects match your filters' : 'No projects yet'}
      </p>
      <p className="text-sm text-gray-400 max-w-xs">
        {hasFilters
          ? "Try adjusting your search or filters."
          : 'Create your first offline data collection project to get started.'}
      </p>
    </div>
  );
}

const COLUMNS: IWuTableColumnDef<Project>[] = [
  {
    accessorKey: 'name',
    header: 'Project Name',
    cell: ({ row }) => (
      <div className="py-1">
        <Link href={`/projects/${row.original.id}`} className="font-medium text-gray-900 text-sm hover:text-blue-600 transition-colors">
          {row.original.name}
        </Link>
        <div className="text-xs text-gray-400 mt-0.5">{row.original.surveyName}</div>
      </div>
    ),
  },
  {
    accessorKey: 'type',
    header: 'Type',
    cell: ({ row }) => (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium ${
          row.original.type === 'Open'
            ? 'bg-purple-50 text-purple-700 border border-purple-200'
            : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
        }`}
      >
        {row.original.type}
      </span>
    ),
  },
  {
    accessorKey: 'totalContacts',
    header: 'Contacts',
    headerAlign: 'right',
    cellAlign: 'right',
    cell: ({ row }) => (
      <span className="text-sm text-gray-700 tabular-nums">
        {row.original.type === 'Open' ? '—' : row.original.totalContacts.toLocaleString()}
      </span>
    ),
  },
  {
    accessorKey: 'assignedAgents',
    header: 'Agents',
    headerAlign: 'right',
    cellAlign: 'right',
    cell: ({ row }) => (
      <span className="text-sm text-gray-700 tabular-nums">{row.original.assignedAgents}</span>
    ),
  },
  {
    accessorKey: 'completedSubmissions',
    header: 'Submissions',
    headerAlign: 'right',
    cellAlign: 'right',
    cell: ({ row }) => (
      <span className="text-sm font-medium text-gray-900 tabular-nums">
        {row.original.completedSubmissions.toLocaleString()}
      </span>
    ),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[row.original.status]}`}
      >
        {row.original.status}
      </span>
    ),
  },
  {
    accessorKey: 'lastUpdated',
    header: 'Last Updated',
    cell: ({ row }) => (
      <span className="text-xs text-gray-400">{formatDate(row.original.lastUpdated)}</span>
    ),
  },
];

export default function ProjectsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<SelectOption>(STATUS_OPTIONS[0]);
  const [typeFilter, setTypeFilter] = useState<SelectOption>(TYPE_OPTIONS[0]);

  const hasFilters =
    search.trim() !== '' || statusFilter.value !== 'all' || typeFilter.value !== 'all';

  const filtered = useMemo(() => {
    return MOCK_PROJECTS.filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter.value === 'all' || p.status === statusFilter.value;
      const matchesType = typeFilter.value === 'all' || p.type === typeFilter.value;
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [search, statusFilter, typeFilter]);

  return (
    <div className="px-8 py-8 max-w-[1440px] mx-auto w-full">
      {/* Page header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <WuHeading size="lg">Offline Data Collection</WuHeading>
          <WuText className="text-gray-500 mt-1">
            Manage field data collection projects, agents, and submissions.
          </WuText>
        </div>
        <Link href="/projects/create">
          <WuButton variant="primary" Icon={<PlusIcon />} iconPosition="left">
            Create Project
          </WuButton>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6 items-center">
        <div className="w-72">
          <WuInput
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            variant="outlined"
          />
        </div>
        <div className="w-44">
          <WuSelect
            data={STATUS_OPTIONS}
            accessorKey={{ value: 'value', label: 'label' }}
            value={statusFilter}
            onSelect={(val) => setStatusFilter(val as SelectOption)}
            placeholder="All Statuses"
          />
        </div>
        <div className="w-40">
          <WuSelect
            data={TYPE_OPTIONS}
            accessorKey={{ value: 'value', label: 'label' }}
            value={typeFilter}
            onSelect={(val) => setTypeFilter(val as SelectOption)}
            placeholder="All Types"
          />
        </div>
        {hasFilters && (
          <button
            onClick={() => {
              setSearch('');
              setStatusFilter(STATUS_OPTIONS[0]);
              setTypeFilter(TYPE_OPTIONS[0]);
            }}
            className="text-sm text-gray-400 hover:text-gray-600 underline underline-offset-2 transition-colors"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <WuDataTable
          data={filtered}
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          columns={COLUMNS as any}
          stickyHeader
          NoDataContent={<EmptyState hasFilters={hasFilters} />}
        />
      </div>
    </div>
  );
}
