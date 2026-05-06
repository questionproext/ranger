'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useState, useMemo, useRef, useEffect } from 'react';
import { AGENT_STATS, PROJECT_DETAIL } from '@/lib/mock-project-detail';
import { AgentCard } from '@/components/projects/AgentCard';
import { AGENT_DETAIL_CONTACTS, AGENT_TIMELINE } from '@/lib/mock-agent-detail';
import type { AgentContact, TimelineEvent } from '@/lib/mock-agent-detail';
import { useWuShowToast } from '@npm-questionpro/wick-ui-lib';

// ---------------------------------------------------------------------------
// Dynamic imports
// ---------------------------------------------------------------------------

const WuButton = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuButton })),
  { ssr: false }
);
const WuInput = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuInput })),
  { ssr: false }
);
const WuModal = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuModal })),
  { ssr: false }
);
const WuModalHeader = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuModalHeader })),
  { ssr: false }
);
const WuModalContent = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuModalContent })),
  { ssr: false }
);
const WuModalFooter = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuModalFooter })),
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

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function computeAvgResponseTime(contacts: AgentContact[]): string {
  const times = contacts
    .filter((c) => c.responseTime !== null)
    .map((c) => parseInt(c.responseTime!));
  if (!times.length) return '—';
  const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
  return `${avg} min`;
}

// ---------------------------------------------------------------------------
// Status config
// ---------------------------------------------------------------------------

type ContactStatus = 'Not Started' | 'In Progress' | 'Completed';

const STATUS_BADGE: Record<ContactStatus, string> = {
  'Not Started': 'bg-gray-100 text-gray-600',
  'In Progress': 'bg-blue-50 text-blue-700',
  'Completed':   'bg-green-50 text-green-700',
};

const STATUS_ORDER: Record<ContactStatus, number> = {
  'In Progress': 0,
  'Not Started': 1,
  'Completed':   2,
};

// Filter tabs
const FILTERS = ['All', 'In Progress', 'Not Started', 'Completed'] as const;
type FilterKey = typeof FILTERS[number];

// Sort options
type SortKey = 'activity' | 'status' | 'name';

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

function IconMail() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2" /><path d="M2 8l10 6 10-6" />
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

function IconTimer() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="13" r="8" /><path d="M12 9v4l2 2" /><path d="M9.5 3h5M12 3v2" />
    </svg>
  );
}

function IconArrowSwap() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4" />
    </svg>
  );
}

function IconEye() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Avatar
// ---------------------------------------------------------------------------

function Avatar({
  initials,
  color,
  size = 'md',
}: {
  initials: string;
  color: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const cls = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-14 h-14 text-xl' }[size];
  return (
    <div
      className={`${cls} rounded-full flex items-center justify-center font-bold text-white shrink-0`}
      style={{ backgroundColor: color }}
    >
      {initials}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Metric card
// ---------------------------------------------------------------------------

function MetricCard({
  label,
  value,
  sub,
  icon,
  accent,
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ReactNode;
  accent: string;
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-3">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${accent}`}>
        {icon}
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
// Reassign modal
// ---------------------------------------------------------------------------

function ReassignModal({
  open,
  onClose,
  contactCount,
  currentAgentId,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  contactCount: number;
  currentAgentId: string;
  onConfirm: (targetAgentId: string, targetAgentName: string) => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const otherAgents = AGENT_STATS.filter((a) => a.id !== currentAgentId);

  function handleConfirm() {
    const target = otherAgents.find((a) => a.id === selected);
    if (target) {
      onConfirm(target.id, target.name);
      setSelected(null);
    }
  }

  function handleClose() {
    setSelected(null);
    onClose();
  }

  return (
    <WuModal open={open} onOpenChange={(v: boolean) => !v && handleClose()} size="sm" maxWidth="480px">
      <WuModalHeader>
        Reassign {contactCount} {contactCount === 1 ? 'Contact' : 'Contacts'}
      </WuModalHeader>
      <WuModalContent>
        <p className="text-sm text-gray-500 mb-4">Select the agent you want to move these contacts to.</p>
        <div className="flex flex-col gap-2 max-h-72 overflow-y-auto pr-1">
          {otherAgents.map((agent) => (
            <AgentCard
              key={agent.id}
              name={agent.name}
              initials={agent.initials}
              avatarColor={agent.avatarColor}
              assignedCount={agent.assigned}
              afterCount={agent.assigned + contactCount}
              isSelected={selected === agent.id}
              onClick={() => setSelected(agent.id)}
            />
          ))}
        </div>
      </WuModalContent>
      <WuModalFooter>
        <div className="flex gap-2 justify-end">
          <button
            onClick={handleClose}
            className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <WuButton variant="primary" disabled={!selected} onClick={handleConfirm}>
            Confirm Reassignment
          </WuButton>
        </div>
      </WuModalFooter>
    </WuModal>
  );
}

// ---------------------------------------------------------------------------
// Performance insights
// ---------------------------------------------------------------------------

type InsightType = 'positive' | 'warning' | 'info';

interface Insight {
  type: InsightType;
  title: string;
  detail: string;
}

const INSIGHT_STYLES: Record<InsightType, { border: string; bg: string; icon: string; iconColor: string }> = {
  positive: { border: 'border-green-200', bg: 'bg-green-50',  icon: '✓', iconColor: 'text-green-600' },
  warning:  { border: 'border-amber-200', bg: 'bg-amber-50',  icon: '!', iconColor: 'text-amber-600' },
  info:     { border: 'border-blue-200',  bg: 'bg-blue-50',   icon: 'i', iconColor: 'text-blue-600'  },
};

function PerformanceInsights({
  contacts,
  agentCompletionPct,
  avgResponseTime,
}: {
  contacts: AgentContact[];
  agentCompletionPct: number;
  avgResponseTime: string;
}) {
  const PROJECT_AVG_PCT = 56; // 134 / 240 ≈ 56%

  const insights: Insight[] = [];

  if (agentCompletionPct >= PROJECT_AVG_PCT + 10) {
    insights.push({
      type: 'positive',
      title: 'Above average performance',
      detail: `${agentCompletionPct}% completion vs ${PROJECT_AVG_PCT}% project average.`,
    });
  } else if (agentCompletionPct <= PROJECT_AVG_PCT - 10) {
    insights.push({
      type: 'warning',
      title: 'Below average performance',
      detail: `${agentCompletionPct}% completion vs ${PROJECT_AVG_PCT}% project average.`,
    });
  } else {
    insights.push({
      type: 'info',
      title: 'On track',
      detail: `${agentCompletionPct}% completion is near the ${PROJECT_AVG_PCT}% project average.`,
    });
  }

  const notStartedCount = contacts.filter((c) => c.status === 'Not Started').length;
  if (notStartedCount > 3) {
    insights.push({
      type: 'warning',
      title: `${notStartedCount} contacts not yet started`,
      detail: 'Consider following up or redistributing these contacts.',
    });
  } else if (notStartedCount > 0) {
    insights.push({
      type: 'info',
      title: `${notStartedCount} contacts not yet started`,
      detail: 'These contacts are queued and not yet engaged.',
    });
  }

  const today = '2026-04-28';
  const activeToday = contacts.filter(
    (c) => c.lastActivity && c.lastActivity.startsWith(today)
  ).length;
  if (activeToday > 0) {
    insights.push({
      type: 'positive',
      title: `${activeToday} contacts engaged today`,
      detail: 'Agent is actively working on surveys.',
    });
  }

  if (avgResponseTime !== '—') {
    const mins = parseInt(avgResponseTime);
    if (mins <= 10) {
      insights.push({ type: 'positive', title: 'Fast response time', detail: `Avg ${avgResponseTime} per survey — well within benchmark.` });
    } else {
      insights.push({ type: 'info', title: 'Response time', detail: `Avg ${avgResponseTime} per survey.` });
    }
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100">
        <p className="text-sm font-semibold text-gray-900">Performance Insights</p>
      </div>
      <div className="p-4 space-y-3">
        {insights.map((ins, i) => {
          const s = INSIGHT_STYLES[ins.type];
          return (
            <div key={i} className={`flex gap-3 p-3 rounded-lg border ${s.border} ${s.bg}`}>
              <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${s.iconColor} bg-white`}>
                {s.icon}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">{ins.title}</p>
                <p className="text-xs text-gray-500 mt-0.5">{ins.detail}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Activity timeline
// ---------------------------------------------------------------------------

const TIMELINE_STYLES: Record<string, { bg: string; label: string; color: string }> = {
  submission: { bg: 'bg-green-100',  label: 'Done',  color: 'text-green-700'  },
  draft:      { bg: 'bg-amber-100',  label: 'Draft', color: 'text-amber-700'  },
  start:      { bg: 'bg-blue-100',   label: 'Start', color: 'text-blue-700'   },
};

function ActivityTimeline({ events }: { events: TimelineEvent[] }) {
  const groups: TimelineEvent['group'][] = ['Today', 'Yesterday'];

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100">
        <p className="text-sm font-semibold text-gray-900">Activity Timeline</p>
      </div>
      <div className="divide-y divide-gray-50">
        {groups.map((group) => {
          const groupEvents = events.filter((e) => e.group === group);
          if (!groupEvents.length) return null;
          return (
            <div key={group}>
              <div className="px-5 py-2 bg-gray-50">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{group}</p>
              </div>
              <div className="divide-y divide-gray-50">
                {groupEvents.map((event) => {
                  const s = TIMELINE_STYLES[event.type] ?? TIMELINE_STYLES.draft;
                  return (
                    <div key={event.id} className="flex items-start gap-3 px-5 py-3.5">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5 ${s.bg} ${s.color}`}>
                        {s.label[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-800 leading-snug">{event.description}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{formatTime(event.timestamp)}</p>
                      </div>
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full shrink-0 ${s.bg} ${s.color}`}>
                        {s.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function AgentDetailPage({
  params,
}: {
  params: { id: string; agentId: string };
}) {
  const { showToast } = useWuShowToast();

  // Look up agent (fall back to first agent for prototype demo)
  const agent = AGENT_STATS.find((a) => a.id === params.agentId) ?? AGENT_STATS[0];
  const projectId = params.id ?? PROJECT_DETAIL.id;

  // ── Filters & sort ──────────────────────────────────────────────────────
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterKey>('All');
  const [sort, setSort] = useState<SortKey>('activity');

  // ── Selection ───────────────────────────────────────────────────────────
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const selectAllRef = useRef<HTMLInputElement>(null);

  // ── Reassign modal ──────────────────────────────────────────────────────
  const [reassignOpen, setReassignOpen] = useState(false);
  const [reassignContactIds, setReassignContactIds] = useState<string[]>([]);

  // ── Derived values ──────────────────────────────────────────────────────
  const contacts = AGENT_DETAIL_CONTACTS;
  const totalContacts  = agent.assigned;
  const completedCount = agent.completed;
  const inProgCount    = agent.inProgress;
  const notStartCount  = agent.notStarted;
  const completionPct  = Math.round((completedCount / totalContacts) * 100);
  const avgResponseTime = computeAvgResponseTime(contacts);

  // ── Filtered + sorted display list ─────────────────────────────────────
  const displayed = useMemo<AgentContact[]>(() => {
    const q = search.trim().toLowerCase();
    const list = contacts.filter((c) => {
      const matchSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.includes(q);
      const matchFilter = filter === 'All' || c.status === filter;
      return matchSearch && matchFilter;
    });

    return [...list].sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name);
      if (sort === 'status') return STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
      // activity: most recent first; nulls last
      if (!a.lastActivity && !b.lastActivity) return 0;
      if (!a.lastActivity) return 1;
      if (!b.lastActivity) return -1;
      return new Date(b.lastActivity).getTime() - new Date(a.lastActivity).getTime();
    });
  }, [contacts, search, filter, sort]);

  // ── Select-all checkbox indeterminate state ─────────────────────────────
  const allSelected = displayed.length > 0 && displayed.every((c) => selectedIds.has(c.id));
  const someSelected = !allSelected && displayed.some((c) => selectedIds.has(c.id));

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someSelected;
    }
  }, [someSelected]);

  function toggleSelectAll() {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(displayed.map((c) => c.id)));
    }
  }

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  // ── Reassign handlers ───────────────────────────────────────────────────
  function openReassignForSelected() {
    setReassignContactIds([...selectedIds]);
    setReassignOpen(true);
  }

  function openReassignForOne(contactId: string) {
    setReassignContactIds([contactId]);
    setReassignOpen(true);
  }

  function openReassignAll() {
    setReassignContactIds(contacts.map((c) => c.id));
    setReassignOpen(true);
  }

  function handleReassignConfirm(_targetId: string, targetName: string) {
    const count = reassignContactIds.length;
    showToast({
      message: `${count} ${count === 1 ? 'contact' : 'contacts'} reassigned to ${targetName}.`,
      variant: 'success',
    });
    setSelectedIds(new Set());
    setReassignOpen(false);
    setReassignContactIds([]);
  }

  // ── Filter counts ───────────────────────────────────────────────────────
  const filterCounts: Record<FilterKey, number> = {
    'All':         contacts.length,
    'Completed':   contacts.filter((c) => c.status === 'Completed').length,
    'In Progress': contacts.filter((c) => c.status === 'In Progress').length,
    'Not Started': contacts.filter((c) => c.status === 'Not Started').length,
  };

  // ── Progress bar segment click ──────────────────────────────────────────
  function setFilterFromBar(status: ContactStatus) {
    setFilter((prev) => (prev === status ? 'All' : status));
  }

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <div className="px-8 py-8 max-w-[1440px] mx-auto w-full">

      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-gray-400 mb-5">
        <Link href="/projects" className="hover:text-gray-600 transition-colors">Projects</Link>
        <ChevronRight />
        <Link href={`/projects/${projectId}`} className="hover:text-gray-600 transition-colors">
          {PROJECT_DETAIL.name}
        </Link>
        <ChevronRight />
        <span className="text-gray-600 font-medium">{agent.name}</span>
      </nav>

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-6 mb-8">
        <div className="flex items-center gap-4">
          <Avatar initials={agent.initials} color={agent.avatarColor} size="lg" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 leading-tight">{agent.name}</h1>
            <div className="flex items-center gap-1.5 mt-1 text-sm text-gray-500">
              <IconMail />
              <span>{agent.email}</span>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                Active Agent
              </span>
              <span className="text-xs text-gray-400">on {PROJECT_DETAIL.name}</span>
            </div>
          </div>
        </div>

        {/* Header actions */}
        <div className="flex items-center gap-2 shrink-0 pt-1">
          <button
            onClick={() => showToast({ message: 'Message Agent — coming soon.', variant: 'info' })}
            className="px-3 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Message Agent
          </button>
          <button
            onClick={openReassignAll}
            className="px-3 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-1.5"
          >
            <IconArrowSwap />
            Reassign Contacts
          </button>
          <button
            onClick={() =>
              showToast({ message: 'Remove from project — confirmation required.', variant: 'warning' })
            }
            className="px-3 py-2 text-sm font-medium text-red-600 bg-white border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
          >
            Remove from Project
          </button>
        </div>
      </div>

      {/* ── Metric cards ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <MetricCard
          label="Assigned Contacts"
          value={totalContacts}
          icon={<IconUsers />}
          accent="bg-indigo-50 text-indigo-500"
        />
        <MetricCard
          label="Completed"
          value={completedCount}
          sub={`${completionPct}% of assigned`}
          icon={<IconCheckCircle />}
          accent="bg-green-50 text-green-500"
        />
        <MetricCard
          label="In Progress"
          value={inProgCount}
          icon={<IconClock />}
          accent="bg-blue-50 text-blue-500"
        />
        <MetricCard
          label="Not Started"
          value={notStartCount}
          icon={<IconPercent />}
          accent={notStartCount > 5 ? 'bg-amber-50 text-amber-500' : 'bg-gray-50 text-gray-400'}
        />
        <MetricCard
          label="Avg Response Time"
          value={avgResponseTime}
          sub="per completed survey"
          icon={<IconTimer />}
          accent="bg-purple-50 text-purple-500"
        />
      </div>

      {/* ── Progress overview ────────────────────────────────────────────── */}
      <div className="bg-white border border-gray-200 rounded-xl px-6 py-5 mb-6">
        <div className="flex items-end justify-between mb-3">
          <div>
            <p className="text-sm font-semibold text-gray-900">Progress Overview</p>
            <p className="text-xs text-gray-400 mt-0.5">
              {completedCount} of {totalContacts} contacts completed · click a segment to filter
            </p>
          </div>
          <span className="text-2xl font-bold text-gray-900">{completionPct}%</span>
        </div>

        {/* Stacked clickable progress bar */}
        <div className="h-4 bg-gray-100 rounded-full overflow-hidden flex cursor-pointer mb-3">
          <div
            title={`Completed: ${completedCount}`}
            className={`h-full bg-green-500 transition-all hover:brightness-110 ${filter === 'Completed' ? 'ring-2 ring-green-400 ring-inset' : ''}`}
            style={{ width: `${(completedCount / totalContacts) * 100}%` }}
            onClick={() => setFilterFromBar('Completed')}
          />
          <div
            title={`In Progress: ${inProgCount}`}
            className={`h-full bg-blue-400 transition-all hover:brightness-110 ${filter === 'In Progress' ? 'ring-2 ring-blue-400 ring-inset' : ''}`}
            style={{ width: `${(inProgCount / totalContacts) * 100}%` }}
            onClick={() => setFilterFromBar('In Progress')}
          />
          <div
            title={`Not Started: ${notStartCount}`}
            className={`h-full bg-gray-200 flex-1 hover:brightness-95 ${filter === 'Not Started' ? 'ring-2 ring-gray-400 ring-inset' : ''}`}
            onClick={() => setFilterFromBar('Not Started')}
          />
        </div>

        {/* Legend */}
        <div className="flex items-center gap-5">
          {[
            { color: 'bg-green-500', label: 'Completed', count: completedCount, status: 'Completed' as ContactStatus },
            { color: 'bg-blue-400',  label: 'In Progress', count: inProgCount,  status: 'In Progress' as ContactStatus },
            { color: 'bg-gray-200',  label: 'Not Started', count: notStartCount, status: 'Not Started' as ContactStatus },
          ].map(({ color, label, count, status }) => (
            <button
              key={label}
              onClick={() => setFilterFromBar(status)}
              className={`flex items-center gap-1.5 group transition-opacity ${
                filter !== 'All' && filter !== status ? 'opacity-40' : 'opacity-100'
              }`}
            >
              <div className={`w-2.5 h-2.5 rounded-full ${color}`} />
              <span className="text-xs text-gray-500 group-hover:text-gray-800 transition-colors">
                {label} <span className="font-semibold text-gray-700">({count})</span>
              </span>
            </button>
          ))}
          {filter !== 'All' && (
            <button
              onClick={() => setFilter('All')}
              className="ml-auto text-xs text-blue-600 hover:text-blue-700 transition-colors underline underline-offset-2"
            >
              Clear filter
            </button>
          )}
        </div>
      </div>

      {/* ── Main content: table + right panel ───────────────────────────── */}
      <div className="flex gap-6 items-start">

        {/* Left: Contact table */}
        <div className="flex-1 min-w-0">
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">

            {/* Table header: search + filters + sort */}
            <div className="px-6 py-4 border-b border-gray-100">
              <div className="flex items-center gap-3 flex-wrap">
                <div className="w-64">
                  <WuInput
                    placeholder="Search contacts..."
                    value={search}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
                    variant="outlined"
                  />
                </div>

                {/* Filter tabs */}
                <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
                  {FILTERS.map((f) => (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                        filter === f ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      {f}
                      <span className={`px-1.5 rounded-full text-[10px] font-semibold ${
                        filter === f ? 'bg-blue-100 text-blue-700' : 'bg-gray-200 text-gray-500'
                      }`}>
                        {filterCounts[f]}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Sort */}
                <div className="ml-auto flex items-center gap-1.5 text-xs text-gray-500">
                  <span className="font-medium">Sort:</span>
                  {([['activity', 'Last Activity'], ['status', 'Status'], ['name', 'Name']] as [SortKey, string][]).map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => setSort(key)}
                      className={`px-2.5 py-1 rounded-md transition-colors ${
                        sort === key ? 'bg-blue-50 text-blue-700 font-medium' : 'hover:bg-gray-100'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="pl-6 pr-3 py-3 w-10">
                      <input
                        ref={selectAllRef}
                        type="checkbox"
                        checked={allSelected}
                        onChange={toggleSelectAll}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                      />
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Contact</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Last Activity</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Response Time</th>
                    <th className="pl-4 pr-6 py-3 text-right text-xs font-semibold text-gray-400 uppercase tracking-wide">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {displayed.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-16 text-center text-sm text-gray-400">
                        No contacts match your search or filter.
                      </td>
                    </tr>
                  ) : (
                    displayed.map((contact) => {
                      const isSelected = selectedIds.has(contact.id);
                      return (
                        <tr
                          key={contact.id}
                          className={`border-b border-gray-50 last:border-0 transition-colors ${
                            isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'
                          }`}
                        >
                          {/* Checkbox */}
                          <td className="pl-6 pr-3 py-3.5 w-10">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleSelect(contact.id)}
                              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                            />
                          </td>

                          {/* Contact info */}
                          <td className="px-4 py-3.5">
                            <p className="font-medium text-gray-900">{contact.name}</p>
                            <p className="text-xs text-gray-400 mt-0.5">{contact.phone}</p>
                            <p className="text-xs text-gray-400">{contact.email}</p>
                          </td>

                          {/* Status */}
                          <td className="px-4 py-3.5">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[contact.status]}`}>
                              {contact.status}
                            </span>
                          </td>

                          {/* Last activity */}
                          <td className="px-4 py-3.5 text-xs text-gray-400">
                            {contact.lastActivity ? formatRelative(contact.lastActivity) : '—'}
                          </td>

                          {/* Response time */}
                          <td className="px-4 py-3.5 text-xs text-gray-500 tabular-nums">
                            {contact.responseTime ?? '—'}
                          </td>

                          {/* Row actions */}
                          <td className="pl-4 pr-6 py-3.5">
                            <div className="flex items-center gap-2 justify-end">
                              {contact.status === 'Completed' && (
                                <button
                                  onClick={() =>
                                    showToast({ message: `Viewing response for ${contact.name}.`, variant: 'info' })
                                  }
                                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
                                >
                                  <IconEye />
                                  View
                                </button>
                              )}
                              <button
                                onClick={() => openReassignForOne(contact.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
                              >
                                <IconArrowSwap />
                                Reassign
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Table footer */}
            <div className="px-6 py-3 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
              <p className="text-xs text-gray-400">
                Showing {displayed.length} of {contacts.length} contacts
                {selectedIds.size > 0 && ` · ${selectedIds.size} selected`}
              </p>
              {selectedIds.size > 0 && (
                <button
                  onClick={() => setSelectedIds(new Set())}
                  className="text-xs text-gray-400 hover:text-gray-600 underline underline-offset-2 transition-colors"
                >
                  Clear selection
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right: Insights + Timeline */}
        <div className="w-72 shrink-0 space-y-5">
          <PerformanceInsights
            contacts={contacts}
            agentCompletionPct={completionPct}
            avgResponseTime={avgResponseTime}
          />
          <ActivityTimeline events={AGENT_TIMELINE} />
        </div>
      </div>

      {/* ── Floating bulk action bar ─────────────────────────────────────── */}
      {selectedIds.size > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
          <div className="pointer-events-auto flex items-center gap-3 bg-gray-900 text-white px-5 py-3 rounded-2xl shadow-2xl">
            <span className="text-sm font-medium tabular-nums">{selectedIds.size} selected</span>
            <div className="w-px h-4 bg-white/20" />
            <button
              onClick={openReassignForSelected}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-white hover:text-blue-300 transition-colors"
            >
              <IconArrowSwap />
              Reassign Selected
            </button>
            <div className="w-px h-4 bg-white/20" />
            <button
              onClick={() => setSelectedIds(new Set())}
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* ── Reassign modal ───────────────────────────────────────────────── */}
      {reassignOpen && (
        <ReassignModal
          open={reassignOpen}
          onClose={() => { setReassignOpen(false); setReassignContactIds([]); }}
          contactCount={reassignContactIds.length}
          currentAgentId={agent.id}
          onConfirm={handleReassignConfirm}
        />
      )}
    </div>
  );
}
