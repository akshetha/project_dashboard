import type { Project, ProjectStatus } from "./types";

export type Severity = "blocking" | "warning";

export interface Finding {
  severity: Severity;
  section: string;
  message: string;
  field?: string;
}

export interface QualityResult {
  findings: Finding[];
  score: number;
  canSendToAsana: boolean;
  status: ProjectStatus;
}

function filled(input: string | undefined): boolean {
  return Boolean(input?.trim());
}

export function projectQuality(project: Project): QualityResult {
  const findings: Finding[] = [];

  const requiredFields: Array<[string, string, string, string]> = [
    ["name", "Project basics", "Project name is missing.", "Project name"],
    ["unit", "Project basics", "Unit or service area is missing.", "Unit"],
    ["goal", "Project basics", "Overall goal is missing.", "Overall goal"],
    ["deliverables", "Project basics", "Deliverables are missing.", "Deliverables"],
    ["businessCase", "Project basics", "Business case or purpose is missing.", "Business case"],
    ["measurableBenefit", "Project basics", "Measurable benefit is missing.", "Measurable benefit"],
    ["startDate", "Schedule", "Start date is missing.", "Start date"],
    ["targetClose", "Schedule", "Target close date is missing.", "Target close"],
    ["sponsor", "Sponsorship", "Team sponsor is missing.", "Team sponsor"],
    ["lessonsLearned", "Lessons learned", "No lessons learned from previous or similar projects were recorded.", "Lessons learned"],
  ];

  requiredFields.forEach(([key, section, message, field]) => {
    if (!filled(project[key as keyof Project] as string)) {
      findings.push({ severity: "blocking", section, message, field });
    }
  });

  if (project.startDate && project.targetClose && project.targetClose < project.startDate) {
    findings.push({
      severity: "blocking",
      section: "Schedule",
      message: "Target close date is before the start date.",
      field: "Target close",
    });
  }

  if (!project.sponsorEmail) {
    findings.push({
      severity: "warning",
      section: "Sponsorship",
      message: "Sponsor email is missing; outreach may need a direct contact.",
      field: "Sponsor email",
    });
  }

  if (project.team.length === 0) {
    findings.push({ severity: "blocking", section: "Team", message: "No team members were added.", field: "Team" });
  }

  project.team.forEach((member) => {
    if (!filled(member.name) || !filled(member.role)) {
      findings.push({
        severity: "blocking",
        section: "Team",
        message: "A team member is missing a name or role.",
        field: "Team",
      });
    }
    if (!filled(member.taskTypes) || !filled(member.supports)) {
      findings.push({
        severity: "warning",
        section: "Team",
        message: `${member.name || "A team member"} has incomplete task ownership details.`,
        field: "Team",
      });
    }
  });

  if (project.stakeholders.length === 0) {
    findings.push({ severity: "blocking", section: "Stakeholders", message: "No known stakeholders were added.", field: "Stakeholders" });
  }

  if (project.milestones.length < 2) {
    findings.push({ severity: "blocking", section: "Schedule", message: "At least two major milestones are expected.", field: "Milestones" });
  }

  project.milestones.forEach((milestone) => {
    if (!milestone.name || !milestone.startDate || !milestone.dueDate || !milestone.owner) {
      findings.push({
        severity: "blocking",
        section: "Schedule",
        message: "A milestone is missing its name, dates, or owner.",
        field: "Milestones",
      });
    }
  });

  if (project.raci.length === 0) {
    findings.push({ severity: "blocking", section: "RACI", message: "No RACI activities were mapped.", field: "RACI" });
  }

  if (project.raid.length === 0) {
    findings.push({ severity: "blocking", section: "RAID", message: "No risks, assumptions, issues, or dependencies were recorded.", field: "RAID" });
  }

  project.raid.forEach((item) => {
    if (!filled(item.description) || !filled(item.owner) || !filled(item.response)) {
      findings.push({
        severity: "warning",
        section: "RAID",
        message: `A ${item.type.toLowerCase()} has incomplete description, owner, or response.`,
        field: "RAID",
      });
    }
  });

  if (project.projectType === "process") {
    const sipocFields: Array<[keyof Project["sipoc"], string]> = [
      ["supplier", "Supplier"],
      ["input", "Input"],
      ["process", "Process"],
      ["output", "Output"],
      ["customer", "Customer"],
    ];
    sipocFields.forEach(([key, label]) => {
      if (!filled(project.sipoc[key])) {
        findings.push({ severity: "blocking", section: "SIPOC", message: `SIPOC ${label.toLowerCase()} is missing.`, field: label });
      }
    });

    if (!filled(project.dmaic.define)) {
      findings.push({ severity: "blocking", section: "DMAIC", message: "DMAIC Define summary is missing.", field: "Define" });
    }
    if (!filled(project.dmaic.measure)) {
      findings.push({ severity: "warning", section: "DMAIC", message: "DMAIC Measure baseline is missing.", field: "Measure" });
    }
  }

  const blocked = findings.filter((f) => f.severity === "blocking").length;
  const warnings = findings.length - blocked;
  const score = Math.max(0, Math.min(100, 100 - blocked * 8 - warnings * 3));

  return {
    findings,
    score,
    canSendToAsana: blocked === 0,
    status: blocked === 0 ? "Asana Ready" : "QC Review",
  };
}
