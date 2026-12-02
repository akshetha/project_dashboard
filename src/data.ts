import type { LssChecklist, Project } from "./types";

export const defaultSipoc = {
  supplier: "",
  input: "",
  process: "",
  output: "",
  customer: "",
};

export const defaultDmaic = {
  define: "",
  measure: "",
  analyze: "",
  improve: "",
  control: "",
};

const lssChecklistItems: Array<[LssChecklist["phase"], string]> = [
  ["Define", "Problem statement is specific, observable, and bounded"],
  ["Define", "Voice of customer and CTQs are documented"],
  ["Define", "Process owner and sponsor agree to scope"],
  ["Measure", "Current-state process map is validated"],
  ["Measure", "Baseline metrics and data source are defined"],
  ["Analyze", "Root causes are tested with data or direct observation"],
  ["Analyze", "Improvement hypotheses are prioritized"],
  ["Improve", "Pilot scope, controls, and owners are assigned"],
  ["Improve", "Implementation risks are reflected in RAID"],
  ["Control", "Sustaining metrics, review cadence, and handoff are defined"],
];

export function buildLssChecklist(): LssChecklist[] {
  return lssChecklistItems.map((entry, index) => ({
    id: `lss-${index + 1}`,
    phase: entry[0],
    item: entry[1],
    complete: false,
    notes: "",
  }));
}

export function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export function createProject(name = "", unit = "VCOT"): Project {
  const now = new Date().toISOString();
  return {
    id: uid("project"),
    name,
    unit,
    projectType: "general",
    status: "Intake",
    goal: "",
    deliverables: "",
    businessCase: "",
    measurableBenefit: "",
    startDate: "",
    targetClose: "",
    sponsor: "",
    sponsorEmail: "",
    team: [],
    stakeholders: [],
    milestones: [],
    raci: [],
    raid: [],
    lessonsLearned: "",
    meetingNotes: "",
    sipoc: { ...defaultSipoc },
    dmaic: { ...defaultDmaic },
    lssChecklist: buildLssChecklist(),
    sourceFiles: [],
    additionalInfo: "",
    sipocRequested: false,
    documentsGenerated: false,
    createdAt: now,
    updatedAt: now,
  };
}

function dateOnly(offsetDays: number): string {
  const value = new Date();
  value.setDate(value.getDate() + offsetDays);
  return value.toISOString().slice(0, 10);
}

export function demoProject(): Project {
  const base = createProject("Student Onboarding Packet Modernization", "VCOT");
  base.projectType = "process";
  base.status = "QC Review";
  base.goal =
    "Reduce onboarding-packet processing time by consolidating intake, review, and approval into one repeatable workflow.";
  base.deliverables =
    "Validated current-state map; standardized packet checklist; revised approval workflow; trained staff; measured baseline and post-pilot metrics.";
  base.businessCase =
    "Current onboarding uses email and manual handoffs, causing rework, missed checks, and inconsistent student experience.";
  base.measurableBenefit =
    "3 hours saved per onboarding cycle; 25% fewer correction requests; 95% checklist completion before approval.";
  base.startDate = dateOnly(-21);
  base.targetClose = dateOnly(105);
  base.sponsor = "Jordan Ramos";
  base.sponsorEmail = "jramos@ucsd.edu";
  base.team = [
    { id: "t1", name: "Alex Chen", role: "Process Analyst", taskTypes: "SIPOC, process mapping, baseline metrics", supports: "Data requests and documentation review" },
    { id: "t2", name: "Priya Shah", role: "PM", taskTypes: "Charter, RAID, milestone tracking", supports: "Escalations and sponsor communication" },
  ];
  base.stakeholders = [
    { id: "s1", name: "Jordan Ramos", group: "Leadership", influence: "High", interest: "High", engagement: "Champion", contact: "jramos@ucsd.edu", notes: "Approves process changes." },
    { id: "s2", name: "Registrar Support", group: "Student Services", influence: "Medium", interest: "High", engagement: "Neutral", contact: "service desk", notes: "Concerned about dual entry during transition." },
  ];
  base.milestones = [
    { id: "m1", name: "Current state mapped", startDate: dateOnly(-18), dueDate: dateOnly(-4), owner: "Alex Chen" },
    { id: "m2", name: "Root causes prioritized", startDate: dateOnly(3), dueDate: dateOnly(17), owner: "Alex Chen" },
    { id: "m3", name: "Pilot launched", startDate: dateOnly(24), dueDate: dateOnly(66), owner: "Priya Shah" },
  ];
  base.raci = [
    { id: "raci1", activity: "Map and validate current state", assignments: { "Alex Chen": "R", "Priya Shah": "C" } },
    { id: "raci2", activity: "Prioritize root causes", assignments: { "Alex Chen": "R", "Priya Shah": "A" } },
    { id: "raci3", activity: "Pilot and monitor improvements", assignments: { "Priya Shah": "A", "Alex Chen": "R" } },
  ];
  base.raid = [
    { id: "r1", type: "Risk", description: "Staff availability may delay process observations.", owner: "Priya Shah", status: "Open", response: "Reserve two backup observation windows." },
    { id: "r2", type: "Assumption", description: "Packet data can be sampled from the current quarter.", owner: "Alex Chen", status: "Open", response: "Confirm with Registrar Support." },
  ];
  base.lessonsLearned =
    "Similar packet-processing work succeeded when front-line staff reviewed the map before redesign; failures followed unclear approval ownership.";
  base.meetingNotes =
    "Intake meeting: goal confirmed. Packet volume is seasonal. Registrar wants one handoff point. Alex has access to recent cycle counts.";
  base.sipoc = {
    supplier: "Academic departments, Registrar",
    input: "Student data, signed requests, service tickets",
    process: "Receive packet, verify fields, route approvals, close ticket",
    output: "Approved onboarding packet and ticket record",
    customer: "Students and advising staff",
  };
  base.dmaic = {
    define: "High-variation packet processing causes 2-4 hours of manual reconciliation per cycle.",
    measure: "Baseline: 9.5 hours median cycle time; 18% correction rate.",
    analyze: "Review handoff delays, duplicate entry, and approval wait time.",
    improve: "Pilot standardized checklist and one approval path for two departments.",
    control: "Weekly metric review for 8 weeks, then monthly owner report.",
  };
  base.lssChecklist[0].complete = true;
  base.lssChecklist[1].complete = true;
  base.lssChecklist[2].complete = true;
  base.lssChecklist[3].complete = true;
  base.lssChecklist[4].complete = true;
  return base;
}
