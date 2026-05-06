export type SurveyStatus = 'Active' | 'Draft';

export interface Survey {
  id: string;
  name: string;
  folder: string;
  questionCount: number;
  estimatedMinutes: number;
  status: SurveyStatus;
  lastModified: string;
}

export const MOCK_SURVEYS: Survey[] = [
  {
    id: 's1',
    name: 'Customer Satisfaction Survey 2026',
    folder: 'Customer Experience',
    questionCount: 18,
    estimatedMinutes: 6,
    status: 'Active',
    lastModified: '2026-04-20T10:00:00Z',
  },
  {
    id: 's2',
    name: 'Net Promoter Score (NPS) — Quarterly',
    folder: 'Customer Experience',
    questionCount: 5,
    estimatedMinutes: 2,
    status: 'Active',
    lastModified: '2026-04-15T14:30:00Z',
  },
  {
    id: 's3',
    name: 'Employee Engagement & Wellbeing',
    folder: 'HR & Employee',
    questionCount: 32,
    estimatedMinutes: 12,
    status: 'Active',
    lastModified: '2026-03-28T09:00:00Z',
  },
  {
    id: 's4',
    name: 'New Hire Onboarding Feedback',
    folder: 'HR & Employee',
    questionCount: 14,
    estimatedMinutes: 5,
    status: 'Draft',
    lastModified: '2026-04-01T11:20:00Z',
  },
  {
    id: 's5',
    name: 'Product Experience Feedback',
    folder: 'Product',
    questionCount: 22,
    estimatedMinutes: 8,
    status: 'Active',
    lastModified: '2026-04-18T16:45:00Z',
  },
  {
    id: 's6',
    name: 'Feature Prioritization Survey',
    folder: 'Product',
    questionCount: 9,
    estimatedMinutes: 3,
    status: 'Draft',
    lastModified: '2026-04-22T08:10:00Z',
  },
  {
    id: 's7',
    name: 'Market Opportunity Assessment',
    folder: 'Market Research',
    questionCount: 28,
    estimatedMinutes: 10,
    status: 'Active',
    lastModified: '2026-04-10T13:00:00Z',
  },
  {
    id: 's8',
    name: 'Brand Perception & Recall Survey',
    folder: 'Market Research',
    questionCount: 16,
    estimatedMinutes: 6,
    status: 'Active',
    lastModified: '2026-04-05T10:30:00Z',
  },
  {
    id: 's9',
    name: 'Healthcare Access & Barriers Survey',
    folder: 'Healthcare',
    questionCount: 42,
    estimatedMinutes: 15,
    status: 'Active',
    lastModified: '2026-03-15T09:00:00Z',
  },
  {
    id: 's10',
    name: 'Retail Outlet Census Survey',
    folder: 'Operations',
    questionCount: 36,
    estimatedMinutes: 13,
    status: 'Draft',
    lastModified: '2026-04-25T15:00:00Z',
  },
];

export const SURVEY_FOLDERS = ['All Folders', ...Array.from(new Set(MOCK_SURVEYS.map((s) => s.folder)))];
