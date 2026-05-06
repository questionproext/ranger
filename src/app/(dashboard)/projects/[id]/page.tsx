'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useState } from 'react';
import {
  PROJECT_DETAIL,
  AGENT_STATS,
  CONTACT_RECORDS,
  ACTIVITY_FEED,
} from '@/lib/mock-project-detail';
import type { ProjectStatus, ContactStatus } from '@/lib/mock-project-detail';
import { useWuShowToast } from '@npm-questionpro/wick-ui-lib';

const WuButton = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuButton })),
  { ssr: false }
);
const WuTab = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuTab })),
  { ssr: false }
);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatRelative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

const STATUS_STYLES: Record<ProjectStatus, { bg: string; text: string; dot: string }> = {
  Draft:     { bg: 'bg-gray-100',   text: 'text-gray-600',   dot: 'bg-gray-400' },
  Active:    { bg: 'bg-green-50',   text: 'text-green-700',  dot: 'bg-green-500' },
  Paused:    { bg: 'bg-amber-50',   text: 'text-amber-700',  dot: 'bg-amber-500' },
  Completed: { bg: 'bg-blue-50',    text: 'text-blue-700',   dot: 'bg-blue-500' },
};

const CONTACT_STATUS_STYLES: Record<ContactStatus, string> = {
  'Not Started': 'bg-gray-100 text-gray-500',
  'In Progress': 'bg-blue-50 text-blue-700',
  'Completed':   'bg-green-50 text-green-700',
};

// ---------------------------------------------------------------------------
// Icons
// ---------------------------------------------------------------------------

function ChevronRight() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M5 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconUsers() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 00-3-3.87" /><path d="M16 3.13a4 4 0 010 7.75" />
    </svg>
  );
}

function IconCheckCircle() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><path d="M8 12l3 3 5-5" />
    </svg>
  );
}

function IconActivity() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  );
}

function IconClock() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function IconPercent() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="19" y1="5" x2="5" y2="19" /><circle cx="6.5" cy="6.5" r="2.5" /><circle cx="17.5" cy="17.5" r="2.5" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Agent avatar
// ---------------------------------------------------------------------------

function Avatar({ initials, color, size = 'sm' }: { initials: string; color: string; size?: 'sm' | 'md' }) {
  const cls = size === 'sm' ? 'w-8 h-8 text-xs' : 'w-9 h-9 text-sm';
  return (
    <div className={`${cls} rounded-full flex items-center justify-center font-bold text-white shrink-0`} style={{ backgroundColor: color }}>
      {initials}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Status badge
// ---------------------------------------------------------------------------

function StatusBadge({ status }: { status: ProjectStatus }) {
  const s = STATUS_STYLES[status];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${s.bg} ${s.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
      {status}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Metric card
// ---------------------------------------------------------------------------

interface MetricCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ReactNode;
  accent: string;
  trend?: 'up' | 'down' | 'neutral';
}

function MetricCard({ label, value, sub, icon, accent, trend }: MetricCardProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${accent}`}>
          {icon}
        </div>
        {trend && (
          <span className={`text-xs font-medium ${trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-500' : 'text-gray-400'}`}>
            {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '—'}
          </span>
        )}
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900 leading-none">{value}</p>
        <p className="text-sm text-gray-500 mt-1">{label}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Inline progress bar
// ---------------------------------------------------------------------------

function ProgressBar({ pct, color = 'bg-blue-500', height = 'h-1.5' }: { pct: number; color?: string; height?: string }) {
  return (
    <div className={`${height} bg-gray-100 rounded-full overflow-hidden w-full`}>
      <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${Math.min(100, pct)}%` }} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Section wrapper
// ---------------------------------------------------------------------------

function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <p className="text-sm font-semibold text-gray-900">{title}</p>
        {action}
      </div>
      {children}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Agent performance tab content
// ---------------------------------------------------------------------------

type AgentSort = 'completion' | 'pending';

function AgentPerformanceContent() {
  const [sort, setSort] = useState<AgentSort>('completion');

  const sorted = [...AGENT_STATS].sort((a, b) =>
    sort === 'completion'
      ? (b.completed / b.assigned) - (a.completed / a.assigned)
      : b.notStarted - a.notStarted
  );

  return (
    <div>
      {/* Sort control */}
      <div className="flex items-center justify-end px-6 py-3 border-b border-gray-100">
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
          {(['completion', 'pending'] as AgentSort[]).map((s) => (
            <button
              key={s}
              onClick={() => setSort(s)}
              className={`text-xs px-3 py-1.5 rounded-md font-medium transition-colors ${
                sort === s ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {s === 'completion' ? 'By performance' : 'By pending'}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="pl-6 pr-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Agent</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-400 uppercase tracking-wide">Assigned</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-400 uppercase tracking-wide">Completed</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-gray-400 uppercase tracking-wide">Pending</th>
              <th className="pl-4 pr-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide w-40">Progress</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((agent) => {
              const pct = Math.round((agent.completed / agent.assigned) * 100);
              const barColor = pct >= 70 ? 'bg-green-500' : pct >= 40 ? 'bg-blue-500' : 'bg-amber-400';
              return (
                <tr key={agent.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                  <td className="pl-6 pr-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar initials={agent.initials} color={agent.avatarColor} />
                      <div>
                        <Link
                          href={`/projects/${PROJECT_DETAIL.id}/agents/${agent.id}`}
                          className="font-medium text-gray-900 leading-tight hover:text-blue-600 transition-colors"
                        >
                          {agent.name}
                        </Link>
                        <p className="text-xs text-gray-400">{agent.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-right text-gray-700 tabular-nums">{agent.assigned}</td>
                  <td className="px-4 py-3.5 text-right font-medium text-gray-900 tabular-nums">{agent.completed}</td>
                  <td className="px-4 py-3.5 text-right tabular-nums">
                    <span className={agent.notStarted > 15 ? 'text-amber-600 font-semibold' : 'text-gray-500'}>
                      {agent.notStarted}
                    </span>
                  </td>
                  <td className="pl-4 pr-6 py-3.5">
                    <div className="flex items-center gap-2">
                      <ProgressBar pct={pct} color={barColor} />
                      <span className="text-xs font-medium text-gray-500 tabular-nums w-8 text-right">{pct}%</span>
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

// ---------------------------------------------------------------------------
// Contact status tab content
// ---------------------------------------------------------------------------

const CONTACT_FILTERS = ['All', 'Not Started', 'In Progress', 'Completed'] as const;
type ContactFilter = typeof CONTACT_FILTERS[number];

function ContactStatusContent() {
  const [filter, setFilter] = useState<ContactFilter>('All');

  const filtered = CONTACT_RECORDS.filter((c) => filter === 'All' || c.status === filter);
  const counts: Record<ContactFilter, number> = {
    'All':         CONTACT_RECORDS.length,
    'Not Started': CONTACT_RECORDS.filter((c) => c.status === 'Not Started').length,
    'In Progress': CONTACT_RECORDS.filter((c) => c.status === 'In Progress').length,
    'Completed':   CONTACT_RECORDS.filter((c) => c.status === 'Completed').length,
  };

  return (
    <div>
      {/* Filter strip */}
      <div className="flex items-center gap-1 px-6 py-3 border-b border-gray-100 overflow-x-auto">
        {CONTACT_FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
              filter === f ? 'bg-blue-600 text-white' : 'text-gray-500 hover:bg-gray-100'
            }`}
          >
            {f}
            <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${
              filter === f ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-500'
            }`}>
              {counts[f]}
            </span>
          </button>
        ))}
        <span className="ml-auto text-xs text-gray-400 whitespace-nowrap">Showing {filtered.length} of 240</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="pl-6 pr-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Contact</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Assigned Agent</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Status</th>
              <th className="px-4 pr-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Last Activity</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((contact) => {
              const agent = AGENT_STATS.find((a) => a.id === contact.agentId);
              return (
                <tr key={contact.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                  <td className="pl-6 pr-4 py-3.5">
                    <p className="font-medium text-gray-900">{contact.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{contact.phone}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold text-white shrink-0"
                        style={{ backgroundColor: agent?.avatarColor ?? '#6B7280' }}
                      >
                        {agent?.initials}
                      </div>
                      <span className="text-gray-700 text-sm">{contact.agentName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${CONTACT_STATUS_STYLES[contact.status]}`}>
                      {contact.status}
                    </span>
                  </td>
                  <td className="px-4 pr-6 py-3.5 text-xs text-gray-400">
                    {contact.lastActivity ? formatRelative(contact.lastActivity) : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="px-6 py-3 border-t border-gray-100 bg-gray-50">
        <button className="text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors">
          View all 240 contacts →
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Recent activity
// ---------------------------------------------------------------------------

function RecentActivity() {
  const TYPE_STYLES = {
    submission: { bg: 'bg-green-100', icon: '✓', color: 'text-green-700' },
    draft:      { bg: 'bg-blue-100',  icon: '✎', color: 'text-blue-700' },
    assignment: { bg: 'bg-purple-100',icon: '→', color: 'text-purple-700' },
  };

  return (
    <Section title="Recent Activity">
      <div className="divide-y divide-gray-50">
        {ACTIVITY_FEED.map((event) => {
          const style = TYPE_STYLES[event.type];
          return (
            <div key={event.id} className="flex items-start gap-3 px-5 py-3.5">
              <Avatar initials={event.agentInitials} color={event.agentColor} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-800 leading-snug">
                  <span className="font-medium">{event.agentName}</span>{' '}
                  <span className="text-gray-500">{event.description}</span>
                </p>
                <p className="text-xs text-gray-400 mt-0.5">{formatRelative(event.timestamp)}</p>
              </div>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full shrink-0 ${style.bg} ${style.color}`}>
                {event.type === 'submission' ? 'Done' : 'Draft'}
              </span>
            </div>
          );
        })}
      </div>
    </Section>
  );
}

// ---------------------------------------------------------------------------
// Right actions panel
// ---------------------------------------------------------------------------

function ActionsPanel({ onAction }: { onAction: (label: string) => void }) {
  const actions = [
    { label: 'Add Contacts',       icon: '＋', desc: 'Upload CSV or add manually' },
    { label: 'Reassign Contacts',  icon: '⇄', desc: 'Move contacts between agents' },
    { label: 'Download Data',      icon: '↓', desc: 'Export responses as CSV' },
    { label: 'Export Report',      icon: '⎘', desc: 'Generate a PDF summary' },
  ];

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100">
        <p className="text-sm font-semibold text-gray-900">Actions</p>
      </div>
      <div className="p-3 space-y-1">
        {actions.map(({ label, icon, desc }) => (
          <button
            key={label}
            onClick={() => onAction(label)}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-gray-50 transition-colors text-left group"
          >
            <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-sm text-gray-500 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors shrink-0">
              {icon}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-800 group-hover:text-blue-700 transition-colors">{label}</p>
              <p className="text-xs text-gray-400">{desc}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function ProjectDetailPage() {
  const { showToast } = useWuShowToast();
  const [status, setStatus] = useState<ProjectStatus>(PROJECT_DETAIL.status);

  const isAssigned = PROJECT_DETAIL.collectionType === 'Assigned';
  const total = PROJECT_DETAIL.totalContacts;
  const completed = PROJECT_DETAIL.totalCompleted;
  const inProgress = PROJECT_DETAIL.totalInProgress;
  const notStarted = total - completed - inProgress;
  const completionPct = Math.round((completed / total) * 100);
  const activeAgents = AGENT_STATS.filter((a) => a.inProgress > 0 || a.completed > 0).length;

  function toggleStatus() {
    const next = status === 'Active' ? 'Paused' : 'Active';
    setStatus(next);
    showToast({ message: `Project ${next === 'Active' ? 'resumed' : 'paused'}.`, variant: 'success' });
  }

  function handleAction(label: string) {
    showToast({ message: `${label} — coming soon.`, variant: 'info' });
  }

  return (
    <div className="px-8 py-8 max-w-[1440px] mx-auto w-full">

      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-gray-400 mb-5">
        <Link href="/projects" className="hover:text-gray-600 transition-colors">Projects</Link>
        <ChevronRight />
        <span className="text-gray-600 font-medium">{PROJECT_DETAIL.name}</span>
      </nav>

      {/* Project header */}
      <div className="flex items-start justify-between gap-6 mb-8">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap mb-2">
            <StatusBadge status={status} />
            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
              isAssigned ? 'bg-indigo-50 text-indigo-700' : 'bg-purple-50 text-purple-700'
            }`}>
              {PROJECT_DETAIL.collectionType}
            </span>
            <span className="text-xs text-gray-400">{PROJECT_DETAIL.startDate} – {PROJECT_DETAIL.endDate}</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 leading-tight">{PROJECT_DETAIL.name}</h1>
          {PROJECT_DETAIL.description && (
            <p className="text-sm text-gray-500 mt-1.5 max-w-2xl">{PROJECT_DETAIL.description}</p>
          )}
        </div>

        {/* Header actions */}
        <div className="flex items-center gap-2 shrink-0 pt-1">
          <button
            onClick={() => showToast({ message: 'Viewing survey...', variant: 'info' })}
            className="px-3 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            View Survey
          </button>
          <button
            onClick={() => showToast({ message: 'Edit project coming soon.', variant: 'info' })}
            className="px-3 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Edit Project
          </button>
          <WuButton
            variant={status === 'Active' ? 'secondary' : 'primary'}
            onClick={toggleStatus}
          >
            {status === 'Active' ? 'Pause Project' : 'Resume Project'}
          </WuButton>
        </div>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <MetricCard
          label="Total Contacts"
          value={total.toLocaleString()}
          icon={<IconUsers />}
          accent="bg-indigo-50 text-indigo-500"
          trend="neutral"
        />
        <MetricCard
          label="Responses Collected"
          value={completed.toLocaleString()}
          sub={`${completionPct}% of target`}
          icon={<IconCheckCircle />}
          accent="bg-green-50 text-green-500"
          trend="up"
        />
        <MetricCard
          label="Completion Rate"
          value={`${completionPct}%`}
          icon={<IconPercent />}
          accent="bg-blue-50 text-blue-500"
          trend="up"
        />
        <MetricCard
          label="Active Agents"
          value={activeAgents}
          sub={`of ${AGENT_STATS.length} total`}
          icon={<IconActivity />}
          accent="bg-purple-50 text-purple-500"
          trend="neutral"
        />
        <MetricCard
          label="Pending Contacts"
          value={(notStarted + inProgress).toLocaleString()}
          sub={`${notStarted} not started`}
          icon={<IconClock />}
          accent="bg-amber-50 text-amber-500"
          trend={notStarted > 80 ? 'down' : 'neutral'}
        />
      </div>

      {/* Progress overview */}
      <div className="bg-white border border-gray-200 rounded-xl px-6 py-5 mb-6">
        <div className="flex items-end justify-between mb-3">
          <div>
            <p className="text-sm font-semibold text-gray-900">Overall Progress</p>
            <p className="text-xs text-gray-400 mt-0.5">
              {completed.toLocaleString()} of {total.toLocaleString()} responses collected
            </p>
          </div>
          <span className="text-2xl font-bold text-gray-900">{completionPct}%</span>
        </div>
        {/* Stacked bar: completed / in-progress / not started */}
        <div className="h-3 bg-gray-100 rounded-full overflow-hidden flex">
          <div className="h-full bg-green-500 transition-all" style={{ width: `${(completed / total) * 100}%` }} />
          <div className="h-full bg-blue-400 transition-all" style={{ width: `${(inProgress / total) * 100}%` }} />
        </div>
        <div className="flex items-center gap-4 mt-2.5">
          {[
            { color: 'bg-green-500', label: `Completed (${completed})` },
            { color: 'bg-blue-400',  label: `In Progress (${inProgress})` },
            { color: 'bg-gray-200',  label: `Not Started (${notStarted})` },
          ].map(({ color, label }) => (
            <div key={label} className="flex items-center gap-1.5">
              <div className={`w-2.5 h-2.5 rounded-full ${color}`} />
              <span className="text-xs text-gray-500">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main two-column layout */}
      <div className="flex gap-6 items-start">

        {/* Left: tabbed tables */}
        <div className="flex-1 min-w-0">
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <WuTab
              items={[
                {
                  value: 'agents',
                  Trigger: 'Agent Performance',
                  Content: <AgentPerformanceContent />,
                },
                ...(isAssigned
                  ? [{
                      value: 'contacts',
                      Trigger: 'Contact Status',
                      Content: <ContactStatusContent />,
                    }]
                  : []),
              ]}
            />
          </div>
        </div>

        {/* Right: actions + activity */}
        <div className="w-72 shrink-0 sticky top-6 space-y-5">
          <ActionsPanel onAction={handleAction} />
          <RecentActivity />
        </div>
      </div>
    </div>
  );
}
