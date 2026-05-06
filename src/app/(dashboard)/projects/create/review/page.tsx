'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { ProjectStepper } from '@/components/projects/ProjectStepper';
import { WizardFooter } from '@/components/projects/WizardFooter';
import { MOCK_AGENTS } from '@/lib/mock-agents';
import { MOCK_SURVEYS } from '@/lib/mock-surveys';
import { useWuShowToast } from '@npm-questionpro/wick-ui-lib';
import { getStepNumber, getWizardSteps } from '@/lib/wizardFlow';
import { loadWizardState, type CollectionMode, type WizardStudyType } from '@/lib/wizardStorage';

const WuButton = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuButton })),
  { ssr: false }
);
const WuHeading = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuHeading })),
  { ssr: false }
);
const WuText = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuText })),
  { ssr: false }
);

interface ValidationIssue {
  field: string;
  message: string;
  href: string;
}

function EditLink({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded-md px-2.5 py-1 hover:bg-blue-100 transition-colors"
    >
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
        <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
      </svg>
      Edit
    </Link>
  );
}

interface SectionCardProps {
  title: string;
  editHref?: string;
  children: React.ReactNode;
  warning?: string;
  issue?: boolean;
  success?: string;
}

function SectionCard({ title, editHref, children, warning, issue, success }: SectionCardProps) {
  const hasSuccess = !!success && !issue;
  return (
    <div className={`bg-white rounded-lg border overflow-hidden ${issue ? 'border-amber-300' : hasSuccess ? 'border-green-300' : 'border-gray-200'}`}>
      <div className={`flex items-center justify-between px-6 py-4 border-b ${issue ? 'border-amber-200 bg-amber-50' : hasSuccess ? 'border-green-200 bg-green-50' : 'border-gray-100'}`}>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">{title}</p>
        <div className="flex items-center gap-2">
          {hasSuccess && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700 bg-green-100 border border-green-200 rounded-full px-2 py-0.5">
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path d="M1.5 5l2.5 2.5 4.5-4" stroke="#15803D" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Complete
            </span>
          )}
          {editHref && <EditLink href={editHref} />}
        </div>
      </div>
      <div className="px-6 py-5">
        {children}
        {success && !issue && (
          <div className="flex items-start gap-2.5 mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 mt-0.5">
              <path d="M20 6L9 17l-5-5" />
            </svg>
            <p className="text-xs text-green-700 leading-relaxed">{success}</p>
          </div>
        )}
        {warning && (
          <div className="flex items-start gap-2.5 mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 mt-0.5">
              <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            <p className="text-xs text-amber-700 leading-relaxed">{warning}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-gray-400 mb-0.5">{label}</p>
      <p className="text-sm font-medium text-gray-800">{value || '—'}</p>
    </div>
  );
}

function CheckBadge({ ok }: { ok: boolean }) {
  return ok ? (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700 bg-green-50 border border-green-200 rounded-full px-2 py-0.5">
      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
        <path d="M1.5 5l2.5 2.5 4.5-4" stroke="#15803D" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Ready
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-2 py-0.5">
      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
        <path d="M5 2v3M5 7.5v.5" stroke="#D97706" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      Needs attention
    </span>
  );
}

// ---------------------------------------------------------------------------
// Section components
// ---------------------------------------------------------------------------

const STUDY_TYPE_META: Record<'single' | 'longitudinal', { label: string; badge: string; badgeColor: string; detail: string }> = {
  single: {
    label: 'Single Survey Collection',
    badge: 'One-time',
    badgeColor: 'bg-purple-50 text-purple-700 border border-purple-200',
    detail: 'Each contact or respondent will have one completed response.',
  },
  longitudinal: {
    label: 'Longitudinal / Case-Based Study',
    badge: 'Multi-wave',
    badgeColor: 'bg-teal-50 text-teal-700 border border-teal-200',
    detail: 'Multiple responses collected per case across visits or waves.',
  },
};

function BasicDetailsSection({
  name,
  description,
  studyType,
  collectionMode,
}: {
  name: string;
  description?: string;
  studyType: WizardStudyType;
  collectionMode: CollectionMode;
}) {
  const study = STUDY_TYPE_META[studyType];
  const modeLabel = collectionMode === 'assigned' ? 'Assigned' : 'Open / Intercept';
  return (
    <SectionCard title="Basic Details" editHref="/projects/create">
      <div className="space-y-4">
        <Field label="Project Name" value={name} />
        {description && <Field label="Description" value={description} />}
        <Field label="Collection Mode" value={modeLabel} />

        {/* Study Type */}
        <div>
          <p className="text-xs text-gray-400 mb-1.5">Study Type</p>
          <div className="flex items-start gap-3 p-3 bg-gray-50 border border-gray-200 rounded-lg">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <p className="text-sm font-medium text-gray-900">{study.label}</p>
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${study.badgeColor}`}>
                  {study.badge}
                </span>
              </div>
              <p className="text-xs text-gray-400">{study.detail}</p>
            </div>
          </div>
        </div>

      </div>
    </SectionCard>
  );
}

function SurveySection({
  hasIssue,
  surveyName,
  surveyFolder,
  questionCount,
  estimatedMinutes,
}: {
  hasIssue: boolean;
  surveyName?: string;
  surveyFolder?: string;
  questionCount?: number;
  estimatedMinutes?: number;
}) {
  const warning = hasIssue ? 'Select a survey before creating this project.' : undefined;
  return (
    <SectionCard title="Survey" editHref="/projects/create/survey" issue={hasIssue} warning={warning}>
      {surveyName ? (
        <div className="flex items-center gap-5">
          <div className="w-11 h-11 rounded-lg bg-blue-100 flex items-center justify-center shrink-0 text-blue-600">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2M9 12h6M9 16h4" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900">{surveyName}</p>
            <p className="text-xs text-gray-400 mt-0.5">{surveyFolder}</p>
          </div>
          <div className="flex items-center gap-3 text-sm shrink-0">
            <div className="text-center border border-gray-200 rounded-md px-3 py-2 bg-gray-50 min-w-24">
              <p className="font-semibold text-gray-900">{questionCount ?? '—'}</p>
              <p className="text-xs text-gray-400">Questions</p>
            </div>
            <div className="text-center border border-gray-200 rounded-md px-3 py-2 bg-gray-50 min-w-24">
              <p className="font-semibold text-gray-900">~{estimatedMinutes ?? '—'} min</p>
              <p className="text-xs text-gray-400">Est. time</p>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm text-amber-600">No survey selected.</p>
      )}
    </SectionCard>
  );
}

function VisitsSection({
  hasIssue,
  visitsCount,
}: {
  hasIssue: boolean;
  visitsCount: number;
}) {
  const warning = hasIssue ? 'Define at least one valid visit/wave.' : undefined;
  return (
    <SectionCard title="Visits / Waves" editHref="/projects/create/survey" issue={hasIssue} warning={warning}>
      <p className="text-sm text-gray-700">{visitsCount} visit/wave definitions configured.</p>
    </SectionCard>
  );
}

function AgentsSection({ hasIssue, agentIds }: { hasIssue: boolean; agentIds: string[] }) {
  const agents = MOCK_AGENTS.filter((a) => agentIds.includes(a.id));
  const visible = agents.slice(0, 3);
  const overflow = agents.length - 3;
  const warning = hasIssue ? 'Add at least one agent before creating this project.' : undefined;

  return (
    <SectionCard title="Agents" editHref="/projects/create/agents" issue={hasIssue} warning={warning}>
      {agents.length === 0 ? (
        <p className="text-sm text-amber-600">No agents added.</p>
      ) : (
        <div className="flex items-center gap-3">
          <div className="flex items-center">
            {visible.map((agent, i) => (
              <div
                key={agent.id}
                className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white border-2 border-white shrink-0"
                style={{ backgroundColor: agent.avatarColor, marginLeft: i > 0 ? '-8px' : '0' }}
                title={agent.name}
              >
                {agent.initials}
              </div>
            ))}
            {overflow > 0 && (
              <div
                className="w-9 h-9 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center text-xs font-semibold text-gray-500 shrink-0"
                style={{ marginLeft: '-8px' }}
              >
                +{overflow}
              </div>
            )}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">{agents.length} agent{agents.length !== 1 ? 's' : ''} added</p>
            <p className="text-xs text-gray-400 mt-0.5">
              {visible.map((a) => a.name).join(', ')}{overflow > 0 ? ` and ${overflow} more` : ''}
            </p>
          </div>
        </div>
      )}
    </SectionCard>
  );
}

function ContactsSection({
  hasIssue,
  total,
  assigned,
  unassigned,
}: {
  hasIssue: boolean;
  total: number;
  assigned: number;
  unassigned: number;
}) {
  const pct = total === 0 ? 0 : Math.round((assigned / total) * 100);

  const warning = hasIssue && unassigned > 0
    ? `${unassigned} contact${unassigned !== 1 ? 's are' : ' is'} not assigned to any agent.`
    : hasIssue
    ? 'Add at least one contact for an Assigned collection.'
    : undefined;
  const success = !hasIssue && total > 0 && unassigned === 0
    ? 'All contacts assigned'
    : undefined;

  return (
    <SectionCard title="Contacts" editHref="/projects/create/contacts" issue={hasIssue} warning={warning} success={success}>
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="text-center p-3 bg-gray-50 rounded-lg">
          <p className="text-xl font-bold text-gray-900">{total}</p>
          <p className="text-xs text-gray-400 mt-0.5">Total</p>
        </div>
        <div className="text-center p-3 bg-green-50 rounded-lg">
          <p className="text-xl font-bold text-green-700">{assigned}</p>
          <p className="text-xs text-gray-400 mt-0.5">Assigned</p>
        </div>
        <div className={`text-center p-3 rounded-lg ${unassigned > 0 ? 'bg-amber-50' : 'bg-gray-50'}`}>
          <p className={`text-xl font-bold ${unassigned > 0 ? 'text-amber-600' : 'text-gray-400'}`}>{unassigned}</p>
          <p className="text-xs text-gray-400 mt-0.5">Unassigned</p>
        </div>
      </div>
      <div>
        <div className="flex items-center justify-between mb-1">
          <p className="text-xs text-gray-400">Assignment progress</p>
          <p className="text-xs font-medium text-gray-600">{pct}%</p>
        </div>
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${pct === 100 ? 'bg-green-500' : 'bg-blue-500'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </SectionCard>
  );
}

// ---------------------------------------------------------------------------
// Right panel: Summary + actions
// ---------------------------------------------------------------------------

interface RightPanelProps {
  issues: ValidationIssue[];
  isAssigned: boolean;
  totalAgents: number;
  totalContacts: number;
  assignedContacts: number;
  unassignedContacts: number;
  isLongitudinal: boolean;
  hasSurvey: boolean;
  hasVisits: boolean;
}

function RightPanel({
  issues,
  isAssigned,
  totalAgents,
  totalContacts,
  assignedContacts,
  unassignedContacts,
  isLongitudinal,
  hasSurvey,
  hasVisits,
}: RightPanelProps) {
  const agents = { length: totalAgents };
  const contacts = { total: totalContacts, assigned: assignedContacts, unassigned: unassignedContacts };
  const avgWorkload = isAssigned && agents.length > 0
    ? Math.ceil(contacts.total / agents.length)
    : null;
  const assignmentPct = contacts.total === 0 ? 0 : Math.round((contacts.assigned / contacts.total) * 100);
  const spread = contacts.unassigned === 0 ? 0 : Math.ceil(contacts.unassigned / Math.max(agents.length, 1));
  const workloadLabel = spread <= 1 ? 'balanced' : spread <= 3 ? 'slightly uneven' : 'overloaded';

  return (
    <div className="w-80 shrink-0 space-y-5 sticky top-6">
      {/* Summary metrics */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="px-5 pt-5 pb-4 border-b border-gray-100">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Summary</p>
        </div>
        <div className="px-5 py-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Total agents</span>
            <span className="text-sm font-semibold text-gray-900">{agents.length}</span>
          </div>
          {isAssigned && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Total contacts</span>
                <span className="text-sm font-semibold text-gray-900">{contacts.total}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Avg. per agent</span>
                <span className="text-sm font-semibold text-gray-900">
                  {avgWorkload !== null ? `~${avgWorkload} contacts` : '—'}
                </span>
              </div>
              <div className="pt-1">
                <p className="text-xs text-gray-500">
                  Avg: {avgWorkload !== null ? avgWorkload : '—'} contacts per agent ({workloadLabel})
                </p>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <p className="text-xs text-gray-400">Contact assignment</p>
                  <p className="text-xs font-medium text-gray-600">{assignmentPct}%</p>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${assignmentPct === 100 ? 'bg-green-500' : 'bg-blue-500'}`}
                    style={{ width: `${assignmentPct}%` }}
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Validation checklist */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="px-5 pt-5 pb-4 border-b border-gray-100">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Checklist</p>
        </div>
        <div className="px-5 py-4 space-y-2.5">
          {[
            { label: isLongitudinal ? 'Visits defined' : 'Survey selected', ok: isLongitudinal ? hasVisits : hasSurvey },
            { label: 'Agents added', ok: agents.length > 0 },
            ...(isAssigned ? [
              { label: 'Contacts added', ok: contacts.total > 0 },
              { label: 'All contacts assigned', ok: contacts.unassigned === 0 },
            ] : []),
          ].map(({ label, ok }) => (
            <div key={label} className="flex items-center justify-between">
              <span className="text-sm text-gray-600">{label}</span>
              <CheckBadge ok={ok} />
            </div>
          ))}
        </div>
      </div>

      {/* Inline issues */}
      {issues.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 space-y-2">
          {issues.map((issue) => (
            <div key={issue.field} className="flex items-start gap-2">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 mt-0.5">
                <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              <div>
                <p className="text-xs text-amber-700">{issue.message}</p>
                <Link href={issue.href} className="text-xs text-amber-600 underline hover:text-amber-800">
                  Fix this →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function CreateProjectReviewPage() {
  const router = useRouter();
  const { showToast } = useWuShowToast();
  const [creating, setCreating] = useState(false);
  const [studyType, setStudyType] = useState<WizardStudyType>('single');
  const [collectionMode, setCollectionMode] = useState<CollectionMode>('assigned');
  const [projectName, setProjectName] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [singleSurveyId, setSingleSurveyId] = useState<string | null>(null);
  const [visitCount, setVisitCount] = useState(0);
  const [selectedAgentIds, setSelectedAgentIds] = useState<string[]>([]);
  const [contactsSummary, setContactsSummary] = useState({ total: 0, assigned: 0, unassigned: 0 });

  useEffect(() => {
    const saved = loadWizardState();
    setTimeout(() => {
      setStudyType(saved.studyType ?? 'single');
      setCollectionMode(saved.collectionMode ?? 'assigned');
      setProjectName(saved.projectName ?? 'Untitled Project');
      setProjectDescription(saved.projectDescription ?? '');
      setSingleSurveyId(saved.singleSurveyId ?? null);
      const validVisits = (saved.visitWaves ?? []).filter(
        (v) =>
          v.name.trim().length > 0 &&
          !!v.surveyId &&
          v.timingValue !== null &&
          Number.isInteger(v.timingValue) &&
          v.timingValue >= 0
      );
      setVisitCount(validVisits.length);
      setSelectedAgentIds(saved.selectedAgentIds ?? []);
      const contacts = saved.contacts ?? [];
      const assigned = contacts.filter((c) => !!c.assignedAgentId).length;
      setContactsSummary({ total: contacts.length, assigned, unassigned: contacts.length - assigned });
    }, 0);
  }, []);

  const isAssigned = collectionMode === 'assigned';
  const isLongitudinal = studyType === 'longitudinal';
  const selectedSurvey = MOCK_SURVEYS.find((s) => s.id === singleSurveyId);

  const issues = useMemo(() => {
    const list: ValidationIssue[] = [];
    if (isLongitudinal) {
      if (visitCount === 0) {
        list.push({ field: 'visits', message: 'Define at least one visit/wave.', href: '/projects/create/survey' });
      }
    } else if (!singleSurveyId) {
      list.push({ field: 'survey', message: 'No survey selected.', href: '/projects/create/survey' });
    }
    if (selectedAgentIds.length === 0) {
      list.push({ field: 'agents', message: 'At least one agent is required.', href: '/projects/create/agents' });
    }
    if (isAssigned) {
      if (contactsSummary.total === 0) {
        list.push({ field: 'contacts', message: 'At least one contact is required for assigned collection.', href: '/projects/create/contacts' });
      } else if (contactsSummary.unassigned > 0) {
        list.push({ field: 'contacts', message: `${contactsSummary.unassigned} contact(s) are not assigned.`, href: '/projects/create/contacts' });
      }
    }
    return list;
  }, [isLongitudinal, visitCount, singleSurveyId, selectedAgentIds.length, isAssigned, contactsSummary]);

  const contactsIssue = issues.some((i) => i.field === 'contacts');
  const surveyIssue = issues.some((i) => i.field === 'survey' || i.field === 'visits');
  const agentsIssue = issues.some((i) => i.field === 'agents');
  const canCreate = issues.length === 0 && !creating;

  async function handleCreate() {
    if (issues.length > 0 || creating) return;
    setCreating(true);
    await new Promise((r) => setTimeout(r, 800));
    showToast({ message: `"${projectName}" created successfully!`, variant: 'success' });
    router.push('/projects');
  }

  return (
    <div className="px-8 py-8 pb-24 max-w-[1440px] mx-auto w-full">
      {/* Header */}
      <div className="mb-6">
        <WuHeading size="lg">Create Project</WuHeading>
        <WuText className="text-gray-500 mt-1">
          Review your project setup before creating it.
        </WuText>
      </div>

      {/* Stepper */}
      <div className="mb-8 overflow-x-auto pb-1">
        <ProjectStepper
          steps={getWizardSteps(studyType, collectionMode)}
          currentStep={getStepNumber('review', studyType, collectionMode)}
        />
      </div>

      {/* Two-column layout */}
      <div className="flex gap-6 items-start">

        {/* Left: section cards */}
        <div className="flex-1 min-w-0 space-y-5">
          <BasicDetailsSection
            name={projectName}
            description={projectDescription}
            studyType={studyType}
            collectionMode={collectionMode}
          />
          {isLongitudinal ? (
            <VisitsSection hasIssue={surveyIssue} visitsCount={visitCount} />
          ) : (
            <SurveySection
              hasIssue={surveyIssue}
              surveyName={selectedSurvey?.name}
              surveyFolder={selectedSurvey?.folder}
              questionCount={selectedSurvey?.questionCount}
              estimatedMinutes={selectedSurvey?.estimatedMinutes}
            />
          )}
          <AgentsSection hasIssue={agentsIssue} agentIds={selectedAgentIds} />
          {isAssigned && (
            <ContactsSection
              hasIssue={contactsIssue}
              total={contactsSummary.total}
              assigned={contactsSummary.assigned}
              unassigned={contactsSummary.unassigned}
            />
          )}
        </div>

        {/* Right: summary + checklist */}
        <RightPanel
          issues={issues}
          isAssigned={isAssigned}
          totalAgents={selectedAgentIds.length}
          totalContacts={contactsSummary.total}
          assignedContacts={contactsSummary.assigned}
          unassignedContacts={contactsSummary.unassigned}
          isLongitudinal={isLongitudinal}
          hasSurvey={!!singleSurveyId}
          hasVisits={visitCount > 0}
        />
      </div>

      <WizardFooter
        backHref={isAssigned ? '/projects/create/contacts' : '/projects/create/agents'}
        backLabel="Back"
        onContinue={handleCreate}
        continueLabel={creating ? 'Creating...' : 'Create Project'}
        continueDisabled={!canCreate}
      />
    </div>
  );
}
