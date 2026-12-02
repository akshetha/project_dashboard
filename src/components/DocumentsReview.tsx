import { useState } from "react";
import { Copy, FileOutput } from "lucide-react";
import type { Project } from "../types";
import {
  generateCharter,
  generateLssChecklist,
  generateRaci,
  generateRaid,
  generateSipoc,
  generateStakeholders,
} from "../documents";
import {
  exportCharterDocx,
  exportCommsDocx,
  exportLssChecklistWorkbook,
  exportLessonsTemplate,
  exportMaterialsDocx,
  exportRaciWorkbook,
  exportRasciTemplate,
  exportRaidTemplate,
  exportSipocTemplate,
  exportStakeholderTemplate,
} from "../templateDocs";
import { copyText } from "../utils";

function DocumentCard({
  title,
  content,
  copied,
  onCopy,
  onExport,
  exportLabel,
}: {
  title: string;
  content: string;
  copied: string | null;
  onCopy: (title: string, content: string) => void;
  onExport: () => Promise<void>;
  exportLabel: string;
}) {
  return (
    <section className="panel doc-card">
      <h3>{title}</h3>
      <div className="doc-actions">
        <button className="button" onClick={() => onCopy(title, content)}>
          <Copy size={15} /> {copied === title ? "Copied" : "Copy"}
        </button>
        <button className="button primary" onClick={onExport}>
          <FileOutput size={15} /> {exportLabel}
        </button>
      </div>
      <pre className="doc-preview">{content}</pre>
    </section>
  );
}

export default function DocumentsReview({ project }: { project: Project }) {
  const [copied, setCopied] = useState<string | null>(null);

  async function copyDoc(title: string, content: string) {
    const result = await copyText(content);
    if (result) {
      setCopied(title);
      window.setTimeout(() => setCopied(null), 1600);
    }
  }

  return (
    <div className="doc-grid">
      <DocumentCard
        title={project.projectType === "process" ? "DMAIC charter" : "Project charter"}
        content={generateCharter(project)}
        copied={copied}
        onCopy={copyDoc}
        onExport={() => exportCharterDocx(project)}
        exportLabel="Charter .docx"
      />
      <DocumentCard title="RACI matrix" content={generateRaci(project)} copied={copied} onCopy={copyDoc} onExport={() => exportRaciWorkbook(project)} exportLabel="RACI .xlsx" />
      <DocumentCard title="RASCI matrix" content={generateRaci(project)} copied={copied} onCopy={copyDoc} onExport={() => exportRasciTemplate(project)} exportLabel="RASCI .xlsx" />
      <DocumentCard title="RAID log" content={generateRaid(project)} copied={copied} onCopy={copyDoc} onExport={() => exportRaidTemplate(project)} exportLabel="RAID .xlsx" />
      <DocumentCard title="Stakeholder outreach log" content={generateStakeholders(project)} copied={copied} onCopy={copyDoc} onExport={() => exportStakeholderTemplate(project)} exportLabel="Stakeholders .xlsx" />
      <DocumentCard title="Communications plan" content={generateCharter(project)} copied={copied} onCopy={copyDoc} onExport={() => exportCommsDocx(project)} exportLabel="Comms .docx" />
      <DocumentCard title="Lessons learned" content={generateCharter(project)} copied={copied} onCopy={copyDoc} onExport={() => exportLessonsTemplate(project)} exportLabel="Lessons .xlsx" />
      <DocumentCard title="Project materials index" content={generateCharter(project)} copied={copied} onCopy={copyDoc} onExport={() => exportMaterialsDocx(project)} exportLabel="Index .docx" />
      {project.projectType === "process" && (
        <>
          <DocumentCard title="SIPOC" content={generateSipoc(project)} copied={copied} onCopy={copyDoc} onExport={() => exportSipocTemplate(project)} exportLabel="SIPOC .xlsx" />
          <DocumentCard title="LSS checklist" content={generateLssChecklist(project)} copied={copied} onCopy={copyDoc} onExport={() => exportLssChecklistWorkbook(project)} exportLabel="Checklist .xlsx" />
        </>
      )}
    </div>
  );
}
