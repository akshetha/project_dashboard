import type { Project } from "./types";

const MISSING = "[MISSING]";

function value(input: string | undefined, fallback = MISSING): string {
  return input?.trim() ? input.trim() : fallback;
}

function table(headers: string[], rows: string[][]): string {
  return [
    `| ${headers.join(" | ")} |`,
    `| ${headers.map(() => "---").join(" | ")} |`,
    ...rows.map((row) => `| ${row.map((cell) => cell || MISSING).join(" | ")} |`),
  ].join("\n");
}

function csv(rows: (string | number | boolean)[][]): string {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const output = String(cell ?? MISSING).replace(/"/g, '""');
          return /[",\n]/.test(output) ? `"${output}"` : output;
        })
        .join(","),
    )
    .join("\n");
}

export function generateCharter(project: Project): string {
  const processTitle =
    project.projectType === "process"
      ? "DMAIC Project Charter"
      : "General Project Charter";

  return `# ${project.name || "Untitled Project"} - ${processTitle}

**Unit:** ${value(project.unit)}  
**Project type:** ${project.projectType === "process" ? "Process improvement / Lean Six Sigma" : "General project"}  
**Start date:** ${value(project.startDate)}  
**Target close:** ${value(project.targetClose)}  
**Sponsor:** ${value(project.sponsor)}${project.sponsorEmail ? ` (${project.sponsorEmail})` : ""}

## Business case and purpose
${value(project.businessCase)}

## Overall goal
${value(project.goal)}

## Deliverables
${value(project.deliverables)}

## Measurable benefit
${value(project.measurableBenefit)}

## Major milestones
${
  project.milestones.length
    ? table(["Milestone", "Start", "Due", "Owner"], project.milestones.map((m) => [m.name, m.startDate, m.dueDate, m.owner]))
    : MISSING
}

## Team and role boundaries
${
  project.team.length
    ? table(["Name", "Role", "Tasks managed", "Supports"], project.team.map((t) => [t.name, t.role, t.taskTypes, t.supports]))
    : MISSING
}

## Lessons learned from similar work
${value(project.lessonsLearned)}

${project.projectType === "process" ? charterDmaic(project) : ""}
`;
}

function charterDmaic(project: Project): string {
  return `
## DMAIC summary
| Phase | Draft summary |
| --- | --- |
| Define | ${value(project.dmaic.define)} |
| Measure | ${value(project.dmaic.measure)} |
| Analyze | ${value(project.dmaic.analyze)} |
| Improve | ${value(project.dmaic.improve)} |
| Control | ${value(project.dmaic.control)} |
`;
}

export function generateRaci(project: Project): string {
  const headers = ["Activity", ...project.team.map((t) => `${t.name || "Unassigned"} (${t.role || MISSING})`)];
  const rows = project.raci.map((row) => [
    row.activity,
    ...project.team.map((member) => row.assignments[member.name] || "-"),
  ]);

  return `# RACI Matrix
${table(headers, rows)}
`;
}

export function generateRaid(project: Project): string {
  return `# RAID Log
${table(
  ["Type", "Description", "Owner", "Status", "Response / mitigation"],
  project.raid.map((item) => [item.type, item.description, item.owner, item.status, item.response]),
)}
`;
}

export function generateStakeholders(project: Project): string {
  return `# Stakeholder Outreach Log
${table(
  ["Name / group", "Function", "Influence", "Interest", "Engagement", "Contact", "Outreach notes / next step"],
  project.stakeholders.map((s) => [s.name, s.group, s.influence, s.interest, s.engagement, s.contact, s.notes]),
)}
`;
}

export function generateSipoc(project: Project): string {
  return `# SIPOC
${table(
  ["Supplier", "Input", "Process", "Output", "Customer"],
  [[project.sipoc.supplier, project.sipoc.input, project.sipoc.process, project.sipoc.output, project.sipoc.customer]],
)}
`;
}

export function generateLssChecklist(project: Project): string {
  return `# LSS Project Checklist
${table(
  ["Phase", "Checklist item", "Complete", "Notes"],
  project.lssChecklist.map((item) => [item.phase, item.item, item.complete ? "Yes" : "No", item.notes]),
)}
`;
}

export function generateAsanaCsv(project: Project): string {
  const rows: (string | number | boolean)[][] = [
    ["Task Name", "Section", "Assignee", "Start Date", "Due Date", "Notes"],
  ];

  rows.push([
    "Finalize project charter",
    "Project setup",
    project.team.find((t) => t.role.toLowerCase().includes("pm"))?.name || project.team[0]?.name || "",
    project.startDate,
    project.targetClose,
    "QC charter against intake form and kick off with team.",
  ]);

  project.milestones.forEach((milestone) => {
    rows.push([milestone.name, "Milestones", milestone.owner, milestone.startDate, milestone.dueDate, "Created from dashboard intake."]);
  });

  if (project.projectType === "process") {
    const dmaicNames: Array<[string, keyof Project["dmaic"]]> = [
      ["Define", "define"],
      ["Measure", "measure"],
      ["Analyze", "analyze"],
      ["Improve", "improve"],
      ["Control", "control"],
    ];
    dmaicNames.forEach(([name, key]) => {
      rows.push([`DMAIC: ${name}`, "DMAIC work plan", "", "", "", project.dmaic[key]]);
    });
  }

  return csv(rows);
}
