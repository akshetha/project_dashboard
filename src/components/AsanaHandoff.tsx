import { AlertTriangle, ArrowUpRight, Bot, Copy, Download } from "lucide-react";
import type { Project } from "../types";
import type { Finding } from "../quality";
import { generateAsanaCsv, generateCharter, generateRaci } from "../documents";
import { copyText, downloadText, slug } from "../utils";

interface AsanaHandoffProps {
  project: Project;
  canSend: boolean;
  findings: Finding[];
  onSend: () => void;
}

export default function AsanaHandoff({ project, canSend, findings, onSend }: AsanaHandoffProps) {
  const csv = generateAsanaCsv(project);
  const template = project.projectType === "process" ? "DMAIC Asana template" : "General Asana template";
  const blockers = findings.filter((finding) => finding.severity === "blocking");
  const warnings = findings.filter((finding) => finding.severity === "warning");
  const agentPrompt = [
    `Review the ${project.projectType === "process" ? "DMAIC" : "general"} work plan for ${project.name || "this project"}.`,
    "Preserve the section structure, owners, and dates that are already correct.",
    blockers.length
      ? `Update or add draft placeholders for these blockers: ${blockers.map((finding) => `${finding.field}: ${finding.message}`).join("; ")}.`
      : "There are no blocking intake gaps, so refine task descriptions and dependencies where useful.",
    warnings.length
      ? `Flag these fields for PM follow-up without blocking kickoff: ${warnings.map((finding) => `${finding.field}: ${finding.message}`).join("; ")}.`
      : "Suggest any missing dependencies, handoffs, or control checks based on the charter.",
    "Return the revised task list in Asana import format and list the assumptions you made.",
  ].join(" ");

  async function copyPackage() {
    const payload = [
      `# ${project.name || "Untitled Project"} - Asana handoff package`,
      `Template: ${template}`,
      "",
      generateCharter(project),
      "",
      generateRaci(project),
      "",
      "## Asana task CSV",
      csv,
    ].join("\n");
    await copyText(payload);
  }

  return (
    <div className="asana-layout">
      <div className="side-panel">
        <section className="panel">
          <h3>Handoff</h3>
          <p className="metric"><span>Template</span><strong>{template}</strong></p>
          <div className="doc-actions">
            <button className="button primary" disabled={!canSend} onClick={onSend}>
              <ArrowUpRight size={15} /> Send to Asana
            </button>
            <button className="button" onClick={copyPackage}>
              <Copy size={15} /> Copy package
            </button>
            <button className="button" onClick={() => downloadText(`${slug(project.name)}-asana-tasks.csv`, csv)}>
              <Download size={15} /> CSV
            </button>
          </div>
          {!canSend && (
            <div className="pill blocking"><AlertTriangle size={13} /> {blockers.length} blockers remain</div>
          )}
        </section>

        <section className="panel">
          <h3>Work plan source</h3>
          <ul className="check-list">
            <li className="check-item"><span className="pill drafting">Charter</span> Project setup and kickoff</li>
            <li className="check-item"><span className="pill drafting">Milestones</span> {project.milestones.length} tracked tasks</li>
            {project.projectType === "process" && <li className="check-item"><span className="pill drafting">DMAIC</span> Five phase sections</li>}
          </ul>
        </section>

        <section className="panel">
          <h3>Asana AI update prompt</h3>
          <p className="panel-note">
            Paste this prompt after sending the handoff package to your Asana AI agent.
          </p>
          <div className="doc-actions">
            <button className="button" onClick={() => copyText(agentPrompt)}>
              <Bot size={15} /> Copy prompt
            </button>
          </div>
          <pre className="doc-preview prompt-preview">{agentPrompt}</pre>
        </section>
      </div>

      <section className="panel">
        <h3>Asana task package</h3>
        <pre className="doc-preview">{csv}</pre>
      </section>
    </div>
  );
}
