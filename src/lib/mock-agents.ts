export interface Agent {
  id: string;
  name: string;
  email: string;
  initials: string;
  avatarColor: string;
  region: string;
}

export const MOCK_AGENTS: Agent[] = [
  { id: 'a1',  name: 'Aisha Patel',      email: 'aisha.patel@org.com',      initials: 'AP', avatarColor: '#7C3AED', region: 'South' },
  { id: 'a2',  name: 'Carlos Mendez',    email: 'carlos.mendez@org.com',    initials: 'CM', avatarColor: '#0891B2', region: 'West' },
  { id: 'a3',  name: 'Dana Kim',         email: 'dana.kim@org.com',         initials: 'DK', avatarColor: '#059669', region: 'North' },
  { id: 'a4',  name: 'Ethan Brooks',     email: 'ethan.brooks@org.com',     initials: 'EB', avatarColor: '#D97706', region: 'East' },
  { id: 'a5',  name: 'Fatima Nasser',    email: 'fatima.nasser@org.com',    initials: 'FN', avatarColor: '#DC2626', region: 'South' },
  { id: 'a6',  name: 'George Okafor',    email: 'george.okafor@org.com',    initials: 'GO', avatarColor: '#2563EB', region: 'West' },
  { id: 'a7',  name: 'Hana Suzuki',      email: 'hana.suzuki@org.com',      initials: 'HS', avatarColor: '#DB2777', region: 'North' },
  { id: 'a8',  name: 'Ivan Volkov',      email: 'ivan.volkov@org.com',      initials: 'IV', avatarColor: '#65A30D', region: 'East' },
  { id: 'a9',  name: 'Julia Santos',     email: 'julia.santos@org.com',     initials: 'JS', avatarColor: '#9333EA', region: 'South' },
  { id: 'a10', name: 'Kevin Tran',       email: 'kevin.tran@org.com',       initials: 'KT', avatarColor: '#0D9488', region: 'West' },
  { id: 'a11', name: 'Layla Hassan',     email: 'layla.hassan@org.com',     initials: 'LH', avatarColor: '#EA580C', region: 'North' },
  { id: 'a12', name: 'Marcus Johnson',   email: 'marcus.johnson@org.com',   initials: 'MJ', avatarColor: '#4F46E5', region: 'East' },
  { id: 'a13', name: 'Nina Petrova',     email: 'nina.petrova@org.com',     initials: 'NP', avatarColor: '#BE123C', region: 'South' },
  { id: 'a14', name: 'Omar Farouq',      email: 'omar.farouq@org.com',      initials: 'OF', avatarColor: '#1D4ED8', region: 'West' },
  { id: 'a15', name: 'Priya Sharma',     email: 'priya.sharma@org.com',     initials: 'PS', avatarColor: '#15803D', region: 'North' },
];

export const AGENT_REGIONS = ['All Regions', ...Array.from(new Set(MOCK_AGENTS.map((a) => a.region))).sort()];
