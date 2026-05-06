export type ProjectStatus = 'Draft' | 'Active' | 'Completed' | 'Paused';
export type ProjectType = 'Open' | 'Assigned';

export interface Project {
  id: string;
  name: string;
  surveyName: string;
  type: ProjectType;
  totalContacts: number;
  assignedAgents: number;
  completedSubmissions: number;
  status: ProjectStatus;
  lastUpdated: string;
}
