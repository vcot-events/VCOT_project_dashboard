export type ProjectType = "general" | "process";

export type ProjectStatus =
  | "draft"
  | "inPlanning"
  | "active"
  | "onHold"
  | "completed"
  | "cancelled";

export interface SourceFile {
  id: string;
  name: string;
  path?: string;
  sizeBytes?: number;
  mimeType?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  tasksManaged: string[];
  tasksSupported: string[];
}

export type EngagementLevel = "low" | "medium" | "high";

export type EngagementStance =
  | "champion"
  | "supportive"
  | "neutral"
  | "resistant"
  | "unknown";

export interface Stakeholder {
  id: string;
  name: string;
  group?: string;
  influence: EngagementLevel;
  interest: EngagementLevel;
  engagement: EngagementStance;
  contact?: string;
  notes?: string;
}

export interface Milestone {
  id: string;
  name: string;
  owner: string;
  startDate: string;
  dueDate: string;
}

export type RaciRole = "R" | "A" | "S" | "C" | "I";

export interface RaciAssignment {
  teamMemberId: string;
  role: RaciRole;
}

export interface RaciRow {
  id: string;
  activity: string;
  assignments: RaciAssignment[];
}

export type RaidCategory = "Risk" | "Assumption" | "Issue" | "Dependency";

export type RaidStatus =
  | "open"
  | "inProgress"
  | "monitoring"
  | "resolved"
  | "closed";

export interface RaidItem {
  id: string;
  category: RaidCategory;
  description: string;
  owner: string;
  status: RaidStatus;
  response?: string;
}

export interface SipocFields {
  processName: string;
  suppliers: string[];
  inputs: string[];
  processSteps: string[];
  outputs: string[];
  customers: string[];
}

export interface DmaicSummaries {
  define: string;
  measure: string;
  analyze: string;
  improve: string;
  control: string;
}

export type LssPhase =
  | "Define"
  | "Measure"
  | "Analyze"
  | "Improve"
  | "Control";

export type LssCompletionState =
  | "notStarted"
  | "inProgress"
  | "complete";

export interface LssChecklistItem {
  id: string;
  phase: LssPhase;
  description: string;
  completionState: LssCompletionState;
  notes?: string;
}

export type LessonPolarity = "positive" | "negative" | "neutral";

export interface LessonLearned {
  id: string;
  polarity: LessonPolarity;
  area?: string;
  category?: string;
  summary: string;
  impact?: string;
  recommendation?: string;
}

export interface DocumentGenerated {
  id: string;
  name: string;
  templateKey?: string;
  generatedAt?: string;
  location?: string;
}

export interface Project {
  id: string;
  name: string;
  unit: string;
  projectType: ProjectType;
  status: ProjectStatus;

  goal: string;
  deliverables: string;
  businessCase: string;
  measurableBenefit: string;

  startDate: string;
  targetClose: string;
  sponsor: string;
  sponsorEmail: string;

  sourceFiles: SourceFile[];

  teamMembers: TeamMember[];
  stakeholders: Stakeholder[];
  milestones: Milestone[];
  raciRows: RaciRow[];
  raidItems: RaidItem[];

  sipoc: SipocFields;
  dmaicSummaries: DmaicSummaries;
  lssChecklistItems: LssChecklistItem[];
  lessonsLearned: LessonLearned[];

  meetingNotes: string;
  additionalInfo: string;
  documentsGenerated: DocumentGenerated[];

  createdAt: string;
  updatedAt: string;
}
