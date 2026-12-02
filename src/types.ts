export type ProjectType = "general" | "process";
export type ProjectStatus = "Intake" | "Drafting" | "QC Review" | "Asana Ready" | "Active";

export type RaidType = "Risk" | "Assumption" | "Issue" | "Dependency";

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  taskTypes: string;
  supports: string;
}

export interface Stakeholder {
  id: string;
  name: string;
  group: string;
  influence: "High" | "Medium" | "Low" | "";
  interest: "High" | "Medium" | "Low" | "";
  engagement: "Champion" | "Supportive" | "Neutral" | "Skeptical" | "Unknown";
  contact: string;
  notes: string;
}

export interface Milestone {
  id: string;
  name: string;
  startDate: string;
  dueDate: string;
  owner: string;
}

export interface RaciRow {
  id: string;
  activity: string;
  assignments: Record<string, string>;
}

export interface RaidItem {
  id: string;
  type: RaidType;
  description: string;
  owner: string;
  status: "Open" | "Mitigating" | "Closed" | "";
  response: string;
}

export interface Sipoc {
  supplier: string;
  input: string;
  process: string;
  output: string;
  customer: string;
}

export interface Dmaic {
  define: string;
  measure: string;
  analyze: string;
  improve: string;
  control: string;
}

export interface LssChecklist {
  id: string;
  phase: "Define" | "Measure" | "Analyze" | "Improve" | "Control";
  item: string;
  complete: boolean;
  notes: string;
}

export interface SourceFile {
  id: string;
  name: string;
  size: number;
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
  team: TeamMember[];
  stakeholders: Stakeholder[];
  milestones: Milestone[];
  raci: RaciRow[];
  raid: RaidItem[];
  lessonsLearned: string;
  meetingNotes: string;
  sipoc: Sipoc;
  dmaic: Dmaic;
  lssChecklist: LssChecklist[];
  sourceFiles: SourceFile[];
  additionalInfo: string;
  sipocRequested: boolean;
  documentsGenerated: boolean;
  createdAt: string;
  updatedAt: string;
}
