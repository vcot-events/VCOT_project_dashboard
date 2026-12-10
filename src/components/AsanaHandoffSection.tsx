import { useState } from "react";
import { SectionIntro } from "./SectionIntro";
import type { Project } from "../types";
import { getQualityInfo } from "../data";

interface AsanaHandoffSectionProps {
  project: Project;
  onBack: () => void;
  onConfirm: () => void;
}

const projectTypeLabels: Record<Project["projectType"], string> = {
  general: "New Deliverable",
  process: "Process Improvement",
};

const statusLabels: Record<Project["status"], string> = {
  draft: "Draft",
  inPlanning: "In planning",
  active: "Active",
  onHold: "On hold",
  completed: "Completed",
  cancelled: "Cancelled",
};

function formatCount(label: string, value: number) {
  return `${value} ${label}${value === 1 ? "" : "s"}`;
}

function formatShortDate(value: string) {
  if (!value) return "Not set";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
}

export function AsanaHandoffSection({
  project,
  onBack,
  onConfirm,
}: AsanaHandoffSectionProps) {
  const quality = getQualityInfo(project);
  const [confirmed, setConfirmed] = useState(false);

  const handleConfirm = () => {
    onConfirm();
    setConfirmed(true);
  };

  const details = [
    ["Name", project.name || "Not set"],
    ["Unit", project.unit || "Not set"],
    ["Type", projectTypeLabels[project.projectType]],
    ["Goal", project.goal || "Not set"],
    ["Deliverables", project.deliverables || "Not set"],
    ["Business case", project.businessCase || "Not set"],
    ["Measurable benefit", project.measurableBenefit || "Not set"],
    ["Start date", formatShortDate(project.startDate)],
    ["Target close", formatShortDate(project.targetClose)],
    ["Sponsor", project.sponsor || "Not set"],
    ["Sponsor email", project.sponsorEmail || "Not set"],
    ["Status", statusLabels[project.status]],
  ];

  return (
    <section>
      <button type="button" className="back-button" onClick={onBack}>
        Back to project
      </button>
      <SectionIntro
        title="Asana Handoff Review"
        description={`Review ${project.name} before confirming handoff readiness.`}
      />

      <div className="handoff-grid">
        <article className="detail-card">
          <h3>Project details</h3>
          <dl className="handoff-details">
            {details.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </article>

        <article className="detail-card">
          <h3>Generated documents</h3>
          {project.documentsGenerated.length > 0 ? (
            <ul className="handoff-document-list">
              {project.documentsGenerated.map((document) => (
                <li key={document.id}>{document.name}</li>
              ))}
            </ul>
          ) : (
            <p className="handoff-note">No generated documents yet.</p>
          )}

          <h3>Team and delivery items</h3>
          <ul className="handoff-count-list">
            <li>{formatCount("team member", project.teamMembers.length)}</li>
            <li>{formatCount("stakeholder", project.stakeholders.length)}</li>
            <li>{formatCount("milestone", project.milestones.length)}</li>
            <li>{formatCount("RACI activity", project.raciRows.length)}</li>
            <li>{formatCount("RAID item", project.raidItems.length)}</li>
            <li>{formatCount("source file", project.sourceFiles.length)}</li>
          </ul>
        </article>
      </div>

      <article className="detail-card handoff-actions">
        <h3>Handoff confirmation</h3>
        <p className="quality-counts">
          {quality.ready ? "Quality checks passed" : "Quality blockers remain"}
          {quality.blockers.length > 0 && ` · ${quality.blockers.length} blockers`}
          {quality.warnings.length > 0 &&
            ` · ${quality.warnings.length} warning${
              quality.warnings.length === 1 ? "" : "s"
            }`}
        </p>

        {confirmed ? (
          <p className="handoff-success" role="status">
            Handoff-ready confirmation recorded. This project is now Active. No
            data was sent to Asana because no integration is configured.
          </p>
        ) : (
          <p className="handoff-note">
            {quality.ready
              ? "Confirming will mark the project Active and record a handoff-ready confirmation."
              : "Resolve quality blockers before confirming handoff readiness."}
          </p>
        )}

        <div className="action-row">
          <button
            type="button"
            disabled={!quality.ready}
            title={
              quality.ready
                ? "Record a handoff-ready confirmation"
                : "Resolve quality blockers to enable Send to Asana"
            }
            onClick={handleConfirm}
          >
            Send to Asana
          </button>
        </div>
      </article>
    </section>
  );
}
