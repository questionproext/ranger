'use client';

import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ProjectStepper } from '@/components/projects/ProjectStepper';
import { AgentCard } from '@/components/projects/AgentCard';
import { WizardFooter } from '@/components/projects/WizardFooter';
import { CSV_MOCK_CONTACTS } from '@/lib/mock-contacts';
import type { Contact } from '@/lib/mock-contacts';
import { MOCK_AGENTS } from '@/lib/mock-agents';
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
const WuText = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuText })),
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
// Constants
// ---------------------------------------------------------------------------

const AGENTS = MOCK_AGENTS.slice(0, 5);

function makeId() {
  return `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

// ---------------------------------------------------------------------------
// Icons
// ---------------------------------------------------------------------------

function UploadCloudIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="16 16 12 12 8 16" />
      <line x1="12" y1="12" x2="12" y2="21" />
      <path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3" />
    </svg>
  );
}

function UserPlusIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
      <circle cx="8.5" cy="7" r="4" />
      <line x1="20" y1="8" x2="20" y2="14" />
      <line x1="23" y1="11" x2="17" y2="11" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" />
    </svg>
  );
}


function CheckIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
      <path d="M1.5 5.5l3 3 5-5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function UsersIllustration() {
  return (
    <svg width="72" height="72" viewBox="0 0 72 72" fill="none">
      <circle cx="36" cy="36" r="36" fill="#F3F4F6" />
      <circle cx="30" cy="28" r="9" fill="#D1D5DB" />
      <path d="M14 54c0-8.8 7.2-16 16-16h0c8.8 0 16 7.2 16 16" fill="#D1D5DB" />
      <circle cx="48" cy="26" r="7" fill="#E5E7EB" />
      <path d="M35 54c0-7.2 5.8-13 13-13h0c3.2 0 6 1.1 8.2 3" stroke="#E5E7EB" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Checkbox
// ---------------------------------------------------------------------------

interface CheckboxProps {
  checked: boolean;
  indeterminate?: boolean;
  onChange: () => void;
}

function Checkbox({ checked, indeterminate, onChange }: CheckboxProps) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = !!indeterminate;
  }, [indeterminate]);
  return (
    <label className="relative flex items-center cursor-pointer select-none">
      <input ref={ref} type="checkbox" checked={checked} onChange={onChange} className="sr-only" />
      <div
        className={`w-[17px] h-[17px] rounded border-2 flex items-center justify-center transition-colors ${
          checked || indeterminate
            ? 'bg-blue-600 border-blue-600'
            : 'bg-white border-gray-300 hover:border-gray-400'
        }`}
      >
        {checked && <CheckIcon />}
        {!checked && indeterminate && <div className="w-2 h-0.5 bg-white rounded-full" />}
      </div>
    </label>
  );
}

// ---------------------------------------------------------------------------
// Agent Avatar
// ---------------------------------------------------------------------------

function AgentAvatar({ agent, size = 'md' }: { agent: Agent; size?: 'sm' | 'md' | 'lg' }) {
  const dim = size === 'sm' ? 'w-7 h-7 text-xs' : size === 'lg' ? 'w-11 h-11 text-sm' : 'w-9 h-9 text-sm';
  return (
    <div
      className={`${dim} rounded-full flex items-center justify-center font-semibold text-white shrink-0`}
      style={{ backgroundColor: agent.avatarColor }}
    >
      {agent.initials}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Assign Agent Modal
// ---------------------------------------------------------------------------

interface AssignAgentModalProps {
  selectedCount: number;
  contacts: Contact[];
  selectedIds: Set<string>;
  onClose: () => void;
  onAssign: (agentId: string) => void;
}

function AssignAgentModal({ selectedCount, contacts, selectedIds, onClose, onAssign }: AssignAgentModalProps) {
  const [pickedId, setPickedId] = useState<string | null>(null);

  function currentlyAssigned(agentId: string) {
    return contacts.filter((c) => c.assignedAgentId === agentId).length;
  }

  function afterAssignment(agentId: string) {
    const retained = contacts.filter((c) => !selectedIds.has(c.id) && c.assignedAgentId === agentId).length;
    return retained + selectedIds.size;
  }

  return (
    <WuModal open onOpenChange={(v) => !v && onClose()} size="sm" maxWidth="480px">
      <WuModalHeader>
        <div className="px-1 pt-1">
          <p className="text-lg font-semibold text-gray-900">Assign to Agent</p>
          <p className="text-sm text-gray-400 mt-0.5">
            {selectedCount} contact{selectedCount !== 1 ? 's' : ''} selected
          </p>
        </div>
      </WuModalHeader>

      <WuModalContent>
        <div className="flex flex-col gap-2 px-1">
          {AGENTS.map((agent) => (
            <AgentCard
              key={agent.id}
              name={agent.name}
              initials={agent.initials}
              avatarColor={agent.avatarColor}
              assignedCount={currentlyAssigned(agent.id)}
              afterCount={afterAssignment(agent.id)}
              isSelected={pickedId === agent.id}
              onClick={() => setPickedId(agent.id)}
            />
          ))}
        </div>
      </WuModalContent>

      <WuModalFooter>
        <div className="flex items-center justify-end gap-3 px-1 pb-1 w-full">
          <WuButton variant="outline" onClick={onClose}>Cancel</WuButton>
          <WuButton
            variant="primary"
            onClick={() => pickedId && onAssign(pickedId)}
            disabled={!pickedId}
          >
            Assign Contacts
          </WuButton>
        </div>
      </WuModalFooter>
    </WuModal>
  );
}

// ---------------------------------------------------------------------------
// Add Contact Modal
// ---------------------------------------------------------------------------

interface AddContactModalProps {
  onClose: () => void;
  onSave: (contact: Contact) => void;
}

function AddContactModal({ onClose, onSave }: AddContactModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [nameError, setNameError] = useState('');

  function handleSave() {
    if (!name.trim()) { setNameError('Name is required.'); return; }
    onSave({
      id: makeId(),
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      assignedAgentId: null,
      status: 'Not Started',
    });
    onClose();
  }

  return (
    <WuModal open onOpenChange={(v) => !v && onClose()} size="sm" maxWidth="460px">
      <WuModalHeader>
        <p className="text-lg font-semibold text-gray-900 px-1 pt-1">Add Contact</p>
      </WuModalHeader>
      <WuModalContent>
        <div className="space-y-4 px-1">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">
              Full Name <span className="text-red-500">*</span>
            </label>
            <WuInput
              placeholder="e.g. Maria Garcia"
              value={name}
              onChange={(e) => { setName(e.target.value); setNameError(''); }}
              variant="outlined"
              invalid={!!nameError}
            />
            {nameError && <p className="text-xs text-red-500 mt-1">{nameError}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Phone</label>
            <WuInput placeholder="+1 555-000-1234" value={phone} onChange={(e) => setPhone(e.target.value)} variant="outlined" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Email</label>
            <WuInput placeholder="maria@example.com" value={email} onChange={(e) => setEmail(e.target.value)} variant="outlined" />
          </div>
        </div>
      </WuModalContent>
      <WuModalFooter>
        <div className="flex items-center justify-end gap-3 px-1 pb-1 w-full">
          <WuButton variant="outline" onClick={onClose}>Cancel</WuButton>
          <WuButton variant="primary" onClick={handleSave}>Add Contact</WuButton>
        </div>
      </WuModalFooter>
    </WuModal>
  );
}

// ---------------------------------------------------------------------------
// Empty State
// ---------------------------------------------------------------------------

function EmptyState({ onUpload, onAdd }: { onUpload: () => void; onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <UsersIllustration />
      <p className="mt-4 text-sm font-semibold text-gray-700">No contacts added yet</p>
      <p className="mt-1 text-sm text-gray-400 max-w-xs">
        Upload a CSV file or add contacts one by one to get started.
      </p>
      <div className="flex items-center gap-3 mt-5">
        <WuButton variant="outline" onClick={onUpload} Icon={<UploadCloudIcon />} iconPosition="left">
          Upload CSV
        </WuButton>
        <WuButton variant="primary" onClick={onAdd} Icon={<UserPlusIcon />} iconPosition="left">
          Add Contact
        </WuButton>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Per-row agent select
// ---------------------------------------------------------------------------

function AgentSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`text-xs rounded-md border px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full transition-colors ${
        !value
          ? 'border-amber-300 bg-amber-50 text-amber-700'
          : 'border-gray-200 bg-white text-gray-700'
      }`}
    >
      <option value="">Unassigned</option>
      {AGENTS.map((a) => (
        <option key={a.id} value={a.id}>{a.name}</option>
      ))}
    </select>
  );
}

// ---------------------------------------------------------------------------
// Distribution logic
// ---------------------------------------------------------------------------

interface AgentCount { agentId: string; count: number }

function computeDistribution(contacts: Contact[]): Map<string, string> {
  // Returns a map of contactId → agentId for unassigned contacts
  const unassigned = contacts.filter((c) => !c.assignedAgentId);
  if (unassigned.length === 0 || AGENTS.length === 0) return new Map();

  // Seed with current counts so distribution is truly balanced across the whole board
  const counts: AgentCount[] = AGENTS.map((a) => ({
    agentId: a.id,
    count: contacts.filter((c) => c.assignedAgentId === a.id).length,
  }));

  const result = new Map<string, string>();
  for (const contact of unassigned) {
    // Pick agent with the lowest current count (stable sort keeps insertion order on ties)
    counts.sort((a, b) => a.count - b.count);
    result.set(contact.id, counts[0].agentId);
    counts[0].count += 1;
  }
  return result;
}

function previewCounts(contacts: Contact[], distribution: Map<string, string>) {
  return AGENTS.map((agent) => {
    const current = contacts.filter((c) => c.assignedAgentId === agent.id).length;
    const incoming = [...distribution.values()].filter((id) => id === agent.id).length;
    return { agent, current, after: current + incoming };
  });
}

// ---------------------------------------------------------------------------
// Distribute Modal
// ---------------------------------------------------------------------------

interface DistributeModalProps {
  contacts: Contact[];
  onClose: () => void;
  onConfirm: (distribution: Map<string, string>) => void;
}

function DistributeModal({ contacts, onClose, onConfirm }: DistributeModalProps) {
  const unassignedCount = contacts.filter((c) => !c.assignedAgentId).length;
  const distribution = computeDistribution(contacts);
  const preview = previewCounts(contacts, distribution);

  return (
    <WuModal open onOpenChange={(v) => !v && onClose()} size="sm" maxWidth="460px">
      <WuModalHeader>
        <div className="px-1 pt-1">
          <p className="text-lg font-semibold text-gray-900">Distribute Contacts</p>
          <p className="text-sm text-gray-400 mt-0.5">
            {unassignedCount} unassigned contact{unassignedCount !== 1 ? 's' : ''} across {AGENTS.length} agents
          </p>
        </div>
      </WuModalHeader>

      <WuModalContent>
        <div className="divide-y divide-gray-100 -mx-6">
          {preview.map(({ agent, current, after }) => {
            const delta = after - current;
            return (
              <div key={agent.id} className="flex items-center gap-4 px-6 py-3.5">
                <AgentAvatar agent={agent} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{agent.name}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0 text-sm">
                  <span className="text-gray-400 tabular-nums">{current}</span>
                  {delta > 0 && (
                    <>
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="text-gray-300">
                        <path d="M3 7h8M8 4l3 3-3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span className="font-semibold text-blue-600 tabular-nums">{after}</span>
                      <span className="text-xs text-blue-400">(+{delta})</span>
                    </>
                  )}
                  {delta === 0 && <span className="text-xs text-gray-300">no change</span>}
                </div>
              </div>
            );
          })}
        </div>
      </WuModalContent>

      <WuModalFooter>
        <div className="flex items-center justify-end gap-3 px-1 pb-1 w-full">
          <WuButton variant="outline" onClick={onClose}>Cancel</WuButton>
          <WuButton variant="primary" onClick={() => onConfirm(distribution)}>
            Distribute {unassignedCount} Contact{unassignedCount !== 1 ? 's' : ''}
          </WuButton>
        </div>
      </WuModalFooter>
    </WuModal>
  );
}

// ---------------------------------------------------------------------------
// Agent Summary Panel
// ---------------------------------------------------------------------------

interface AgentSummaryPanelProps {
  contacts: Contact[];
  onDistribute: () => void;
}

function AgentSummaryPanel({ contacts, onDistribute }: AgentSummaryPanelProps) {
  const total = contacts.length;
  const unassigned = contacts.filter((c) => !c.assignedAgentId).length;

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden sticky top-6">
      {/* Header */}
      <div className="px-5 pt-5 pb-4 border-b border-gray-100">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Agents</p>
      </div>

      {/* Agent cards */}
      <div className="divide-y divide-gray-50">
        {AGENTS.map((agent) => {
          const count = contacts.filter((c) => c.assignedAgentId === agent.id).length;
          const pct = total === 0 ? 0 : Math.round((count / total) * 100);
          return (
            <div key={agent.id} className="px-5 py-3.5">
              <div className="flex items-center gap-3 mb-2">
                <AgentAvatar agent={agent} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate leading-tight">{agent.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{count} assigned</p>
                </div>
                <span className="text-xs font-medium text-gray-500 shrink-0 tabular-nums">{pct}%</span>
              </div>
              <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${pct}%`, backgroundColor: agent.avatarColor }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Auto-distribute section */}
      <div className="border-t border-gray-100 px-5 py-4 bg-gray-50">
        <p className="text-xs font-semibold text-gray-700 mb-1">Auto-distribute remaining</p>
        <p className="text-xs text-gray-400 leading-relaxed mb-3">
          Evenly distribute unassigned contacts across all agents.
        </p>
        <button
          type="button"
          onClick={onDistribute}
          disabled={unassigned === 0}
          className="w-full text-sm font-medium py-2 px-4 rounded-lg border border-blue-200 text-blue-700 bg-blue-50 hover:bg-blue-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Distribute {unassigned} contact{unassigned !== 1 ? 's' : ''}
        </button>
      </div>
    </div>
  );
}


// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function CreateProjectContactsPage() {
  const router = useRouter();
  const { showToast } = useWuShowToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [studyType, setStudyType] = useState<WizardStudyType>('single');
  const [collectionMode, setCollectionMode] = useState<CollectionMode>('assigned');

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showDistributeModal, setShowDistributeModal] = useState(false);
  const [csvUploaded, setCsvUploaded] = useState(false);

  useEffect(() => {
    const saved = loadWizardState();
    setTimeout(() => {
      if (saved.studyType) setStudyType(saved.studyType);
      if (saved.collectionMode) setCollectionMode(saved.collectionMode);
      if (saved.collectionMode === 'open') {
        router.push('/projects/create/review');
        return;
      }
      if (saved.contacts?.length) setContacts(saved.contacts as Contact[]);
    }, 0);
  }, [router]);

  useEffect(() => {
    saveWizardState({ contacts });
  }, [contacts]);

  const allSelected = contacts.length > 0 && contacts.every((c) => selectedIds.has(c.id));
  const someSelected = contacts.some((c) => selectedIds.has(c.id)) && !allSelected;
  const assignedCount = contacts.filter((c) => c.assignedAgentId).length;
  const canContinue = contacts.length > 0 && assignedCount === contacts.length;
  const selectionCount = selectedIds.size;

  function toggleAll() {
    setSelectedIds(allSelected ? new Set() : new Set(contacts.map((c) => c.id)));
  }

  function toggleOne(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function handlePerRowAssign(id: string, agentId: string) {
    setContacts((prev) =>
      prev.map((c) => c.id === id ? { ...c, assignedAgentId: agentId || null } : c)
    );
  }

  function handleBulkAssign(agentId: string) {
    const agent = AGENTS.find((a) => a.id === agentId);
    setContacts((prev) =>
      prev.map((c) => selectedIds.has(c.id) ? { ...c, assignedAgentId: agentId } : c)
    );
    setSelectedIds(new Set());
    setShowAssignModal(false);
    showToast({
      message: `${selectionCount} contact${selectionCount !== 1 ? 's' : ''} assigned to ${agent?.name ?? 'agent'}.`,
      variant: 'success',
    });
  }

  function handleRemove(id: string) {
    setContacts((prev) => prev.filter((c) => c.id !== id));
    setSelectedIds((prev) => { const n = new Set(prev); n.delete(id); return n; });
  }

  function handleAddContact(contact: Contact) {
    setContacts((prev) => [...prev, contact]);
    showToast({ message: 'Contact added.', variant: 'success' });
  }

  function simulateUpload() {
    if (csvUploaded) {
      showToast({ message: 'CSV already imported.', variant: 'warning' });
      return;
    }
    setContacts((prev) => {
      const existingIds = new Set(prev.map((c) => c.id));
      return [...prev, ...CSV_MOCK_CONTACTS.filter((c) => !existingIds.has(c.id))];
    });
    setCsvUploaded(true);
    showToast({ message: `${CSV_MOCK_CONTACTS.length} contacts imported from CSV.`, variant: 'success' });
  }

  function handleDistribute(distribution: Map<string, string>) {
    setContacts((prev) =>
      prev.map((c) => distribution.has(c.id) ? { ...c, assignedAgentId: distribution.get(c.id)! } : c)
    );
    setShowDistributeModal(false);
    const count = distribution.size;
    showToast({
      message: `${count} contact${count !== 1 ? 's' : ''} distributed across ${AGENTS.length} agents.`,
      variant: 'success',
    });
  }

  function handleContinue() {
    if (canContinue) router.push('/projects/create/review');
  }

  function handleSaveAsDraft() {
    showToast({ message: 'Project saved as draft.', variant: 'success' });
  }

  return (
    <>
      {/* Main page — extra bottom padding so sticky bar never covers content */}
      <div className="px-8 py-8 pb-24 max-w-[1440px] mx-auto w-full">
        {/* Header */}
        <div className="mb-6">
          <WuHeading size="lg">Create Project</WuHeading>
          <WuText className="text-gray-500 mt-1">Add and assign contacts for this project.</WuText>
        </div>

        {/* Stepper */}
        <div className="mb-8 overflow-x-auto pb-1">
          <ProjectStepper
            steps={getWizardSteps(studyType, collectionMode)}
            currentStep={getStepNumber('contacts', studyType, collectionMode)}
          />
        </div>

        {/* Two-column layout */}
        <div className="flex gap-6 items-start">

          {/* ── Left: main content ── */}
          <div className="flex-1 min-w-0 space-y-5">

            {/* Add contacts section */}
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Add Contacts</p>
              </div>
              <div className="p-5 grid grid-cols-2 gap-4">
                {/* Upload CSV */}
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="flex items-start gap-4 rounded-xl border-2 border-dashed border-gray-200 p-5 text-left hover:border-blue-300 hover:bg-blue-50 transition-colors group"
                >
                  <div className="mt-0.5 text-gray-400 group-hover:text-blue-500 transition-colors shrink-0">
                    <UploadCloudIcon />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800 group-hover:text-blue-700">Upload CSV</p>
                    <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">Upload a file with contact details</p>
                    <div className="flex gap-1.5 mt-2 flex-wrap">
                      {['Name', 'Phone', 'Email'].map((f) => (
                        <span key={f} className="px-1.5 py-0.5 text-[10px] rounded bg-gray-100 text-gray-500 font-mono">{f}</span>
                      ))}
                    </div>
                  </div>
                </button>
                <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={() => simulateUpload()} />

                {/* Add manually */}
                <button
                  type="button"
                  onClick={() => setShowAddModal(true)}
                  className="flex items-start gap-4 rounded-xl border-2 border-dashed border-gray-200 p-5 text-left hover:border-blue-300 hover:bg-blue-50 transition-colors group"
                >
                  <div className="mt-0.5 text-gray-400 group-hover:text-blue-500 transition-colors shrink-0">
                    <UserPlusIcon />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800 group-hover:text-blue-700">Add Contact</p>
                    <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">Manually enter one contact at a time</p>
                    <div className="flex gap-1.5 mt-2 flex-wrap">
                      {['Name', 'Phone', 'Email'].map((f) => (
                        <span key={f} className="px-1.5 py-0.5 text-[10px] rounded bg-gray-100 text-gray-500 font-mono">{f}</span>
                      ))}
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* Contacts table */}
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
                  Contacts
                  {contacts.length > 0 && (
                    <span className="ml-2 normal-case font-normal text-gray-500">— {contacts.length} total</span>
                  )}
                </p>
              </div>

              {contacts.length === 0 ? (
                <EmptyState onUpload={() => fileRef.current?.click()} onAdd={() => setShowAddModal(true)} />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-sm">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-200">
                        <th className="pl-5 pr-3 py-3 w-10">
                          <Checkbox checked={allSelected} indeterminate={someSelected} onChange={toggleAll} />
                        </th>
                        <th className="py-3 pr-5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Name</th>
                        <th className="py-3 pr-5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Phone / Email</th>
                        <th className="py-3 pr-5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide w-44">Assigned Agent</th>
                        <th className="py-3 pr-5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                        <th className="py-3 pr-4 w-8" />
                      </tr>
                    </thead>
                    <tbody>
                      {contacts.map((contact) => {
                        const isSelected = selectedIds.has(contact.id);
                        const unassigned = !contact.assignedAgentId;
                        return (
                          <tr
                            key={contact.id}
                            onClick={() => toggleOne(contact.id)}
                            className={`border-b border-gray-100 last:border-0 cursor-pointer transition-colors ${
                              isSelected
                                ? 'bg-blue-50 hover:bg-blue-50'
                                : unassigned
                                ? 'bg-amber-50/40 hover:bg-amber-50'
                                : 'hover:bg-gray-50'
                            }`}
                          >
                            <td className="pl-5 pr-3 py-3.5" onClick={(e) => e.stopPropagation()}>
                              <Checkbox checked={isSelected} onChange={() => toggleOne(contact.id)} />
                            </td>
                            <td className="py-3.5 pr-5">
                              <div className="flex items-center gap-2">
                                {unassigned && (
                                  <div className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                                )}
                                <span className="font-medium text-gray-900 whitespace-nowrap">{contact.name}</span>
                              </div>
                            </td>
                            <td className="py-3.5 pr-5">
                              <p className="text-gray-600 whitespace-nowrap">{contact.phone || '—'}</p>
                              <p className="text-xs text-gray-400 mt-0.5">{contact.email || ''}</p>
                            </td>
                            <td className="py-3.5 pr-5 w-44" onClick={(e) => e.stopPropagation()}>
                              <AgentSelect
                                value={contact.assignedAgentId ?? ''}
                                onChange={(v) => handlePerRowAssign(contact.id, v)}
                              />
                            </td>
                            <td className="py-3.5 pr-5">
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-500">
                                {contact.status}
                              </span>
                            </td>
                            <td className="py-3.5 pr-4 text-center" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                onClick={() => handleRemove(contact.id)}
                                className="text-gray-300 hover:text-red-400 transition-colors"
                              >
                                <TrashIcon />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* ── Right: agent summary panel ── */}
          <div className="w-72 shrink-0">
            <AgentSummaryPanel
              contacts={contacts}
              onDistribute={() => setShowDistributeModal(true)}
            />
          </div>
        </div>

        <WizardFooter
          backHref="/projects/create/agents"
          onContinue={handleContinue}
          continueDisabled={!canContinue}
          onSaveAsDraft={handleSaveAsDraft}
        />
      </div>

      {/* ── Sticky bulk action bar ── */}
      {selectionCount > 0 && (
        <div className="fixed left-0 right-0 z-50 flex justify-center pointer-events-none" style={{ bottom: '73px' }}>
          <div className="pointer-events-auto mb-6 flex items-center gap-4 bg-gray-900 text-white rounded-2xl px-6 py-3.5 shadow-2xl">
            <span className="text-sm font-medium">
              {selectionCount} contact{selectionCount !== 1 ? 's' : ''} selected
            </span>
            <div className="h-4 w-px bg-white/20" />
            <button
              type="button"
              onClick={() => setShowAssignModal(true)}
              className="text-sm font-semibold text-blue-400 hover:text-blue-300 transition-colors"
            >
              Assign to Agent
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              className="text-sm text-white/50 hover:text-white/80 transition-colors"
            >
              Clear selection
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      {showAssignModal && (
        <AssignAgentModal
          selectedCount={selectionCount}
          contacts={contacts}
          selectedIds={selectedIds}
          onClose={() => setShowAssignModal(false)}
          onAssign={handleBulkAssign}
        />
      )}
      {showAddModal && (
        <AddContactModal onClose={() => setShowAddModal(false)} onSave={handleAddContact} />
      )}
      {showDistributeModal && (
        <DistributeModal
          contacts={contacts}
          onClose={() => setShowDistributeModal(false)}
          onConfirm={handleDistribute}
        />
      )}
    </>
  );
}
