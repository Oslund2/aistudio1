export type Stage =
  | 'L0 (Idea)'
  | 'L1 (Identified)'
  | 'L2 (Validated)'
  | 'L3 (Planned)'
  | 'L4 (Executed)'
  | 'L5 (Realised)'
  | 'Return to L0 (Idea)'
  | 'Submit for L2 (Validated) approval';

export type WeeklyStatus =
  | 'On track'
  | 'Some issues'
  | 'Leadership attention'
  | 'On hold'
  | 'Cancelled';

export type Workstream =
  | 'Ad Sales and Ad Ops'
  | 'Marketing'
  | 'News'
  | 'Programming'
  | 'Sports'
  | 'Media Operations'
  | 'Product, Software Development / Engineering, Cybersecurity, and Data & Analytics'
  | 'Finance'
  | 'HR'
  | 'Comms'
  | 'Legal'
  | 'Facilities'
  | 'Procured spend'
  | 'Culture';

export type Access = 'General' | 'Confidential' | 'Limited';

export type ImpactType =
  | ''
  | 'Business improvement – P&L impact'
  | 'Cost avoidance of future uncertain costs'
  | 'Budget reallocation'
  | 'Enabler';

export type CrossFunctionalSupport =
  | 'None'
  | 'HR'
  | 'Tech'
  | 'Legal / Regulatory'
  | 'Procured Spend'
  | 'Comms'
  | 'News'
  | 'Revenue'
  | 'Marketing'
  | 'Finance'
  | 'Distribution'
  | 'Sports';

export type BaselineMeasure = '' | '$k' | '$m' | '%';

export type TimelineState = 'Completed' | 'Current' | 'Not started';

export type TimelineStageName =
  | 'L0 (Idea)'
  | 'Submitted for L1 approval'
  | 'L1 (Identified)'
  | 'Submitted for L2 approval'
  | 'L2 (Validated)'
  | 'Submitted for L3 approval'
  | 'L3 (Planned)'
  | 'Submitted for L4 approval'
  | 'L4 (Executed)'
  | 'Submitted for return to L3 approval'
  | 'Submitted for L5 approval'
  | 'L5 (Realised)';

export interface TimelineEntry {
  id: string;
  stage: TimelineStageName;
  state: TimelineState;
  date: string;
  dateType: 'actual' | 'forecast';
}

export interface Impact {
  id: string;
  title: string;
  type: ImpactType;
  value: string;
  measure: BaselineMeasure;
  description: string;
}

export interface Milestone {
  id: string;
  title: string;
  dueDate: string;
  status: 'Not started' | 'In progress' | 'Completed' | 'Delayed';
  owner: string;
  description: string;
}

export interface KPI {
  id: string;
  name: string;
  baseline: string;
  target: string;
  current: string;
  measure: BaselineMeasure;
  description: string;
}

export interface Attachment {
  id: string;
  slot: number;
  fileName: string;
  url: string;
  uploadedAt: string;
}

export interface Initiative {
  id: string;
  createdAt: string;
  updatedAt: string;

  // Overview
  name: string;
  stage: Stage;
  weeklyStatus: WeeklyStatus;
  accountableWorkstream: Workstream | '';
  access: Access;
  initiativeOwner: string;
  initiativeOwnerBackup: string;
  crossFunctionalSupport: CrossFunctionalSupport[];
  typeForInitiativeImpact: ImpactType;
  netRecurringBenefitsIdeation: string;
  oneTimeBenefitsIdeation: string;
  l3LatestEstimatedDate: string;
  l4LatestEstimatedDate: string;
  isRevenueInitiative: '' | 'Yes' | 'No';
  description: string;

  // Timeline
  timeline: TimelineEntry[];

  // Weekly Status
  planningSummary: string;
  selectedForIOMeeting: boolean;
  statusRationale: string;
  rationaleForDiscussion: string;
  actionsFromLastWeek: string;
  actionsForNextWeek: string;
  criticalDecision: string;
  transformationTeamComments: string;
  dataHygieneExemptions: string;

  // Business Case
  baselineValue: string;
  baselineTargetValue: string;
  baselineMeasureUnit: BaselineMeasure;
  netRecurringBenefitsPlanned: string;
  oneTimeBenefitsPlanned: string;
  implementationCosts: string;
  keyAssumptions: string;
  moneyStep: string;

  // Collections
  impacts: Impact[];
  milestones: Milestone[];
  kpis: KPI[];
  attachments: Attachment[];
  otherAttachmentLinks: string;
}

export type TabName =
  | 'overview'
  | 'timeline'
  | 'weekly-status'
  | 'impacts'
  | 'business-case'
  | 'milestones'
  | 'kpis'
  | 'attachments';

export interface AIEnhanceRequest {
  fieldName: string;
  fieldLabel: string;
  currentValue: string;
  initiativeContext: {
    name: string;
    stage: string;
    workstream: string;
    description: string;
  };
  enhanceType: 'improve' | 'expand' | 'summarize' | 'suggest';
}

export interface AIEnhanceResult {
  suggestions: string[];
  explanation: string;
}
