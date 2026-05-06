// ---------------------------------------------------------------------------
// Agent contact records (30 contacts for detail view — e.g. Aisha Patel / a1)
// Distribution: 22 Completed · 4 In Progress · 4 Not Started
// ---------------------------------------------------------------------------

export type ContactStatus = 'Not Started' | 'In Progress' | 'Completed';

export interface AgentContact {
  id: string;
  name: string;
  phone: string;
  email: string;
  status: ContactStatus;
  lastActivity: string | null;
  responseTime: string | null; // e.g. "8 min" — only for Completed
}

export const AGENT_DETAIL_CONTACTS: AgentContact[] = [
  // ── Completed (22) ────────────────────────────────────────────────────────
  { id: 'ac1',  name: 'Samuel Adeyemi',   phone: '+1 512-334-9021', email: 'samuel.a@email.com',    status: 'Completed',   lastActivity: '2026-04-27T09:12:00Z', responseTime: '8 min'  },
  { id: 'ac2',  name: 'Mei Ling Chen',    phone: '+1 415-882-1147', email: 'mei.chen@email.com',    status: 'Completed',   lastActivity: '2026-04-27T10:44:00Z', responseTime: '11 min' },
  { id: 'ac3',  name: 'Ben Okafor',       phone: '+1 206-441-7823', email: 'ben.o@email.com',       status: 'Completed',   lastActivity: '2026-04-27T12:00:00Z', responseTime: '9 min'  },
  { id: 'ac4',  name: 'Sarah Mitchell',   phone: '+1 703-228-4410', email: 'sarah.m@email.com',     status: 'Completed',   lastActivity: '2026-04-26T14:20:00Z', responseTime: '14 min' },
  { id: 'ac5',  name: 'Amara Osei',       phone: '+1 312-501-3398', email: 'amara.osei@email.com',  status: 'Completed',   lastActivity: '2026-04-26T09:50:00Z', responseTime: '7 min'  },
  { id: 'ac6',  name: 'Diana Petrov',     phone: '+1 718-229-4450', email: 'diana.p@email.com',     status: 'Completed',   lastActivity: '2026-04-25T16:05:00Z', responseTime: '12 min' },
  { id: 'ac7',  name: 'Marcus Johnson',   phone: '+1 202-551-8812', email: 'marcus.j@email.com',    status: 'Completed',   lastActivity: '2026-04-25T11:30:00Z', responseTime: '10 min' },
  { id: 'ac8',  name: 'Raj Sharma',       phone: '+1 408-334-7721', email: 'raj.sharma@email.com',  status: 'Completed',   lastActivity: '2026-04-25T09:15:00Z', responseTime: '6 min'  },
  { id: 'ac9',  name: 'Nina Petrova',     phone: '+1 312-774-2201', email: 'nina.p@email.com',      status: 'Completed',   lastActivity: '2026-04-24T15:30:00Z', responseTime: '15 min' },
  { id: 'ac10', name: 'Chen Wei',         phone: '+1 650-882-3310', email: 'chen.wei@email.com',    status: 'Completed',   lastActivity: '2026-04-24T13:00:00Z', responseTime: '8 min'  },
  { id: 'ac11', name: 'Maria Gonzalez',   phone: '+1 305-774-6622', email: 'maria.g@email.com',     status: 'Completed',   lastActivity: '2026-04-23T16:40:00Z', responseTime: '13 min' },
  { id: 'ac12', name: 'Ibrahim Al-Farsi', phone: '+1 469-220-8845', email: 'ibrahim.af@email.com',  status: 'Completed',   lastActivity: '2026-04-23T11:00:00Z', responseTime: '9 min'  },
  { id: 'ac13', name: 'Lucas Ferreira',   phone: '+1 415-220-5567', email: 'lucas.f@email.com',     status: 'Completed',   lastActivity: '2026-04-22T14:30:00Z', responseTime: '11 min' },
  { id: 'ac14', name: 'Yuki Tanaka',      phone: '+1 213-774-5561', email: 'yuki.tanaka@email.com', status: 'Completed',   lastActivity: '2026-04-22T10:20:00Z', responseTime: '7 min'  },
  { id: 'ac15', name: 'Priya Nair',       phone: '+1 469-332-9910', email: 'priya.nair@email.com',  status: 'Completed',   lastActivity: '2026-04-21T15:00:00Z', responseTime: '10 min' },
  { id: 'ac16', name: "Kevin O'Brien",    phone: '+1 617-340-2290', email: 'kevin.ob@email.com',    status: 'Completed',   lastActivity: '2026-04-21T09:45:00Z', responseTime: '16 min' },
  { id: 'ac17', name: 'Lena Müller',      phone: '+1 212-334-8810', email: 'lena.m@email.com',      status: 'Completed',   lastActivity: '2026-04-20T14:00:00Z', responseTime: '8 min'  },
  { id: 'ac18', name: 'Sofia Kim',        phone: '+1 510-902-3347', email: 'sofia.kim@email.com',   status: 'Completed',   lastActivity: '2026-04-20T10:30:00Z', responseTime: '12 min' },
  { id: 'ac19', name: 'Ethan Brown',      phone: '+1 404-118-7733', email: 'ethan.b@email.com',     status: 'Completed',   lastActivity: '2026-04-19T15:15:00Z', responseTime: '9 min'  },
  { id: 'ac20', name: 'Fatou Diallo',     phone: '+1 510-223-8841', email: 'fatou.d@email.com',     status: 'Completed',   lastActivity: '2026-04-19T11:00:00Z', responseTime: '11 min' },
  { id: 'ac21', name: 'Anna Kowalski',    phone: '+1 773-882-1100', email: 'anna.k@email.com',      status: 'Completed',   lastActivity: '2026-04-18T14:45:00Z', responseTime: '7 min'  },
  { id: 'ac22', name: 'Zara Ahmed',       phone: '+1 213-551-4420', email: 'zara.a@email.com',      status: 'Completed',   lastActivity: '2026-04-18T10:00:00Z', responseTime: '13 min' },
  // ── In Progress (4) ───────────────────────────────────────────────────────
  { id: 'ac23', name: 'Roberto Alvarez',  phone: '+1 305-774-9901', email: 'r.alvarez@email.com',   status: 'In Progress', lastActivity: '2026-04-28T08:30:00Z', responseTime: null },
  { id: 'ac24', name: 'Sofia Hernandez',  phone: '+1 602-887-4412', email: 'sofia.h@email.com',     status: 'In Progress', lastActivity: '2026-04-28T11:00:00Z', responseTime: null },
  { id: 'ac25', name: 'Tom Fischer',      phone: '+1 617-112-3340', email: 'tom.fischer@email.com', status: 'In Progress', lastActivity: '2026-04-28T07:45:00Z', responseTime: null },
  { id: 'ac26', name: 'Eva Müller',       phone: '+1 718-553-6671', email: 'eva.m@email.com',       status: 'In Progress', lastActivity: '2026-04-28T09:20:00Z', responseTime: null },
  // ── Not Started (4) ───────────────────────────────────────────────────────
  { id: 'ac27', name: 'James Okonkwo',    phone: '+1 404-118-7733', email: 'james.o@email.com',     status: 'Not Started', lastActivity: null, responseTime: null },
  { id: 'ac28', name: 'Omar Farouq',      phone: '+1 469-332-9910', email: 'omar.f@email.com',      status: 'Not Started', lastActivity: null, responseTime: null },
  { id: 'ac29', name: 'Yara Nasser',      phone: '+1 415-220-5567', email: 'yara.n@email.com',      status: 'Not Started', lastActivity: null, responseTime: null },
  { id: 'ac30', name: 'David Park',       phone: '+1 617-112-3341', email: 'david.p@email.com',     status: 'Not Started', lastActivity: null, responseTime: null },
];

// ---------------------------------------------------------------------------
// Activity timeline (grouped by Today / Yesterday)
// ---------------------------------------------------------------------------

export type TimelineGroup = 'Today' | 'Yesterday';
export type TimelineEventType = 'submission' | 'draft' | 'start';

export interface TimelineEvent {
  id: string;
  contactName: string;
  description: string;
  timestamp: string;
  type: TimelineEventType;
  group: TimelineGroup;
}

export const AGENT_TIMELINE: TimelineEvent[] = [
  // Today (2026-04-28) ──────────────────────────────────────
  { id: 'tl1', contactName: 'Sofia Hernandez', description: 'Started survey for Sofia Hernandez',  timestamp: '2026-04-28T11:00:00Z', type: 'start',      group: 'Today' },
  { id: 'tl2', contactName: 'Eva Müller',       description: 'Saved draft for Eva Müller',          timestamp: '2026-04-28T09:20:00Z', type: 'draft',      group: 'Today' },
  { id: 'tl3', contactName: 'Roberto Alvarez',  description: 'Started survey for Roberto Alvarez',  timestamp: '2026-04-28T08:30:00Z', type: 'start',      group: 'Today' },
  { id: 'tl4', contactName: 'Tom Fischer',      description: 'Started survey for Tom Fischer',      timestamp: '2026-04-28T07:45:00Z', type: 'start',      group: 'Today' },
  // Yesterday (2026-04-27) ──────────────────────────────────
  { id: 'tl5', contactName: 'Ben Okafor',       description: 'Completed survey for Ben Okafor',     timestamp: '2026-04-27T12:00:00Z', type: 'submission', group: 'Yesterday' },
  { id: 'tl6', contactName: 'Mei Ling Chen',    description: 'Completed survey for Mei Ling Chen',  timestamp: '2026-04-27T10:44:00Z', type: 'submission', group: 'Yesterday' },
  { id: 'tl7', contactName: 'Samuel Adeyemi',   description: 'Completed survey for Samuel Adeyemi', timestamp: '2026-04-27T09:12:00Z', type: 'submission', group: 'Yesterday' },
];
