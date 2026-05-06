// ---------------------------------------------------------------------------
// Agent performance records
// ---------------------------------------------------------------------------

export interface AgentStat {
  id: string;
  name: string;
  initials: string;
  avatarColor: string;
  email: string;
  assigned: number;
  completed: number;
  inProgress: number;
  notStarted: number;
}

export const AGENT_STATS: AgentStat[] = [
  { id: 'a1', name: 'Aisha Patel',    initials: 'AP', avatarColor: '#7C3AED', email: 'aisha.patel@org.com',    assigned: 30, completed: 22, inProgress: 4, notStarted: 4 },
  { id: 'a2', name: 'Carlos Mendez',  initials: 'CM', avatarColor: '#0891B2', email: 'carlos.mendez@org.com',  assigned: 30, completed: 19, inProgress: 5, notStarted: 6 },
  { id: 'a3', name: 'Dana Kim',       initials: 'DK', avatarColor: '#059669', email: 'dana.kim@org.com',       assigned: 30, completed: 18, inProgress: 3, notStarted: 9 },
  { id: 'a4', name: 'Ethan Brooks',   initials: 'EB', avatarColor: '#D97706', email: 'ethan.brooks@org.com',   assigned: 30, completed: 17, inProgress: 6, notStarted: 7 },
  { id: 'a5', name: 'Fatima Nasser',  initials: 'FN', avatarColor: '#DC2626', email: 'fatima.nasser@org.com',  assigned: 30, completed: 16, inProgress: 7, notStarted: 7 },
  { id: 'a6', name: 'George Okafor',  initials: 'GO', avatarColor: '#2563EB', email: 'george.okafor@org.com',  assigned: 30, completed: 14, inProgress: 8, notStarted: 8 },
  { id: 'a7', name: 'Hana Suzuki',    initials: 'HS', avatarColor: '#DB2777', email: 'hana.suzuki@org.com',    assigned: 30, completed: 5,  inProgress: 3, notStarted: 22 },
  { id: 'a8', name: 'Ivan Volkov',    initials: 'IV', avatarColor: '#65A30D', email: 'ivan.volkov@org.com',    assigned: 30, completed: 3,  inProgress: 2, notStarted: 25 },
];

// ---------------------------------------------------------------------------
// Contact records (sample of 20 for table display)
// ---------------------------------------------------------------------------

export type ContactStatus = 'Not Started' | 'In Progress' | 'Completed';

export interface ContactRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  agentId: string;
  agentName: string;
  status: ContactStatus;
  lastActivity: string | null;
}

export const CONTACT_RECORDS: ContactRecord[] = [
  { id: 'cr1',  name: 'Samuel Adeyemi',   phone: '+1 512-334-9021', email: 'samuel.a@email.com',    agentId: 'a1', agentName: 'Aisha Patel',   status: 'Completed',   lastActivity: '2026-04-27T09:12:00Z' },
  { id: 'cr2',  name: 'Mei Ling Chen',    phone: '+1 415-882-1147', email: 'mei.chen@email.com',     agentId: 'a1', agentName: 'Aisha Patel',   status: 'Completed',   lastActivity: '2026-04-27T10:44:00Z' },
  { id: 'cr3',  name: 'Roberto Alvarez',  phone: '+1 305-774-6622', email: 'r.alvarez@email.com',    agentId: 'a2', agentName: 'Carlos Mendez', status: 'In Progress', lastActivity: '2026-04-28T08:30:00Z' },
  { id: 'cr4',  name: 'Amara Osei',       phone: '+1 312-501-3398', email: 'amara.osei@email.com',   agentId: 'a2', agentName: 'Carlos Mendez', status: 'Completed',   lastActivity: '2026-04-26T14:20:00Z' },
  { id: 'cr5',  name: 'Diana Petrov',     phone: '+1 718-229-4450', email: 'diana.p@email.com',      agentId: 'a3', agentName: 'Dana Kim',      status: 'Completed',   lastActivity: '2026-04-25T16:05:00Z' },
  { id: 'cr6',  name: 'James Okonkwo',    phone: '+1 404-118-7733', email: 'james.o@email.com',      agentId: 'a3', agentName: 'Dana Kim',      status: 'Not Started', lastActivity: null },
  { id: 'cr7',  name: 'Sofia Hernandez',  phone: '+1 602-887-4412', email: 'sofia.h@email.com',      agentId: 'a4', agentName: 'Ethan Brooks',  status: 'In Progress', lastActivity: '2026-04-28T11:00:00Z' },
  { id: 'cr8',  name: 'Liam Nguyen',      phone: '+1 206-553-0191', email: 'liam.n@email.com',       agentId: 'a4', agentName: 'Ethan Brooks',  status: 'Completed',   lastActivity: '2026-04-27T13:15:00Z' },
  { id: 'cr9',  name: 'Priya Nair',       phone: '+1 469-220-8845', email: 'priya.nair@email.com',   agentId: 'a5', agentName: 'Fatima Nasser', status: 'Completed',   lastActivity: '2026-04-26T09:50:00Z' },
  { id: 'cr10', name: 'Tom Fischer',      phone: '+1 617-340-2290', email: 'tom.fischer@email.com',  agentId: 'a5', agentName: 'Fatima Nasser', status: 'Not Started', lastActivity: null },
  { id: 'cr11', name: 'Yuki Tanaka',      phone: '+1 213-774-5561', email: 'yuki.tanaka@email.com',  agentId: 'a6', agentName: 'George Okafor', status: 'In Progress', lastActivity: '2026-04-28T07:20:00Z' },
  { id: 'cr12', name: 'Fatou Diallo',     phone: '+1 510-902-3347', email: 'fatou.d@email.com',      agentId: 'a6', agentName: 'George Okafor', status: 'Not Started', lastActivity: null },
  { id: 'cr13', name: 'Marcus Johnson',   phone: '+1 202-551-8812', email: 'marcus.j@email.com',     agentId: 'a7', agentName: 'Hana Suzuki',   status: 'Not Started', lastActivity: null },
  { id: 'cr14', name: 'Nina Petrova',     phone: '+1 312-774-2201', email: 'nina.p@email.com',       agentId: 'a7', agentName: 'Hana Suzuki',   status: 'Completed',   lastActivity: '2026-04-24T15:30:00Z' },
  { id: 'cr15', name: 'Omar Farouq',      phone: '+1 469-332-9910', email: 'omar.f@email.com',       agentId: 'a8', agentName: 'Ivan Volkov',   status: 'Not Started', lastActivity: null },
  { id: 'cr16', name: 'Leila Hassan',     phone: '+1 415-220-5567', email: 'leila.h@email.com',      agentId: 'a8', agentName: 'Ivan Volkov',   status: 'In Progress', lastActivity: '2026-04-28T06:45:00Z' },
  { id: 'cr17', name: 'Ben Okafor',       phone: '+1 206-441-7823', email: 'ben.o@email.com',        agentId: 'a1', agentName: 'Aisha Patel',   status: 'Completed',   lastActivity: '2026-04-27T12:00:00Z' },
  { id: 'cr18', name: 'Chloe Martin',     phone: '+1 512-883-4490', email: 'chloe.m@email.com',      agentId: 'a2', agentName: 'Carlos Mendez', status: 'Completed',   lastActivity: '2026-04-27T08:10:00Z' },
  { id: 'cr19', name: 'David Park',       phone: '+1 617-112-3340', email: 'david.p@email.com',      agentId: 'a3', agentName: 'Dana Kim',      status: 'In Progress', lastActivity: '2026-04-28T10:05:00Z' },
  { id: 'cr20', name: 'Eva Müller',       phone: '+1 718-553-6671', email: 'eva.m@email.com',        agentId: 'a4', agentName: 'Ethan Brooks',  status: 'Not Started', lastActivity: null },
];

// ---------------------------------------------------------------------------
// Activity feed
// ---------------------------------------------------------------------------

export interface ActivityEvent {
  id: string;
  agentName: string;
  agentInitials: string;
  agentColor: string;
  description: string;
  timestamp: string;
  type: 'submission' | 'assignment' | 'draft';
}

export const ACTIVITY_FEED: ActivityEvent[] = [
  { id: 'ev1', agentName: 'Aisha Patel',    agentInitials: 'AP', agentColor: '#7C3AED', description: 'Completed survey for Mei Ling Chen',   timestamp: '2026-04-28T10:44:00Z', type: 'submission' },
  { id: 'ev2', agentName: 'Carlos Mendez',  agentInitials: 'CM', agentColor: '#0891B2', description: 'Started survey for Roberto Alvarez',    timestamp: '2026-04-28T10:30:00Z', type: 'draft' },
  { id: 'ev3', agentName: 'George Okafor',  agentInitials: 'GO', agentColor: '#2563EB', description: 'Started survey for Yuki Tanaka',        timestamp: '2026-04-28T09:20:00Z', type: 'draft' },
  { id: 'ev4', agentName: 'Ethan Brooks',   agentInitials: 'EB', agentColor: '#D97706', description: 'Started survey for Sofia Hernandez',    timestamp: '2026-04-28T09:00:00Z', type: 'draft' },
  { id: 'ev5', agentName: 'Ivan Volkov',    agentInitials: 'IV', agentColor: '#65A30D', description: 'Started survey for Leila Hassan',       timestamp: '2026-04-28T08:45:00Z', type: 'draft' },
  { id: 'ev6', agentName: 'Aisha Patel',    agentInitials: 'AP', agentColor: '#7C3AED', description: 'Completed survey for Ben Okafor',       timestamp: '2026-04-27T12:00:00Z', type: 'submission' },
  { id: 'ev7', agentName: 'Carlos Mendez',  agentInitials: 'CM', agentColor: '#0891B2', description: 'Completed survey for Chloe Martin',     timestamp: '2026-04-27T10:10:00Z', type: 'submission' },
  { id: 'ev8', agentName: 'Aisha Patel',    agentInitials: 'AP', agentColor: '#7C3AED', description: 'Completed survey for Samuel Adeyemi',   timestamp: '2026-04-27T09:12:00Z', type: 'submission' },
];

// ---------------------------------------------------------------------------
// Project detail
// ---------------------------------------------------------------------------

export type ProjectStatus = 'Draft' | 'Active' | 'Paused' | 'Completed';

export interface ProjectDetail {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  collectionType: 'Open' | 'Assigned';
  surveyName: string;
  startDate: string;
  endDate: string;
  totalContacts: number;
  totalCompleted: number;
  totalInProgress: number;
}

export const PROJECT_DETAIL: ProjectDetail = {
  id: '1',
  name: 'Urban Customer Satisfaction Q1',
  description: 'Collecting customer satisfaction data across urban retail centers in Q1 2026.',
  status: 'Active',
  collectionType: 'Assigned',
  surveyName: 'Customer Satisfaction Survey 2026',
  startDate: 'Jan 15, 2026',
  endDate: 'Apr 30, 2026',
  totalContacts: 240,
  totalCompleted: 134,
  totalInProgress: 38,
};
