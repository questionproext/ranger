export interface Contact {
  id: string;
  name: string;
  phone: string;
  email: string;
  assignedAgentId: string | null;
  status: 'Not Started' | 'In Progress' | 'Completed';
}

export const CSV_MOCK_CONTACTS: Contact[] = [
  { id: 'c1',  name: 'Samuel Adeyemi',    phone: '+1 512-334-9021', email: 'samuel.a@email.com',      assignedAgentId: null, status: 'Not Started' },
  { id: 'c2',  name: 'Mei Ling Chen',     phone: '+1 415-882-1147', email: 'mei.chen@email.com',       assignedAgentId: null, status: 'Not Started' },
  { id: 'c3',  name: 'Roberto Alvarez',   phone: '+1 305-774-6622', email: 'r.alvarez@email.com',      assignedAgentId: null, status: 'Not Started' },
  { id: 'c4',  name: 'Amara Osei',        phone: '+1 312-501-3398', email: 'amara.osei@email.com',     assignedAgentId: null, status: 'Not Started' },
  { id: 'c5',  name: 'Diana Petrov',      phone: '+1 718-229-4450', email: 'diana.p@email.com',        assignedAgentId: null, status: 'Not Started' },
  { id: 'c6',  name: 'James Okonkwo',     phone: '+1 404-118-7733', email: 'james.o@email.com',        assignedAgentId: null, status: 'Not Started' },
  { id: 'c7',  name: 'Sofia Hernandez',   phone: '+1 602-887-4412', email: 'sofia.h@email.com',        assignedAgentId: null, status: 'Not Started' },
  { id: 'c8',  name: 'Liam Nguyen',       phone: '+1 206-553-0191', email: 'liam.n@email.com',         assignedAgentId: null, status: 'Not Started' },
  { id: 'c9',  name: 'Priya Nair',        phone: '+1 469-220-8845', email: 'priya.nair@email.com',     assignedAgentId: null, status: 'Not Started' },
  { id: 'c10', name: 'Tom Fischer',       phone: '+1 617-340-2290', email: 'tom.fischer@email.com',    assignedAgentId: null, status: 'Not Started' },
  { id: 'c11', name: 'Yuki Tanaka',       phone: '+1 213-774-5561', email: 'yuki.tanaka@email.com',    assignedAgentId: null, status: 'Not Started' },
  { id: 'c12', name: 'Fatou Diallo',      phone: '+1 510-902-3347', email: 'fatou.d@email.com',        assignedAgentId: null, status: 'Not Started' },
];
