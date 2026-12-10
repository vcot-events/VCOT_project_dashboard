import { SectionIntro } from "./SectionIntro";
import type { Project } from "../types";
import { getQualityInfo, type IntakeFocus } from "../data";

interface ProjectDetailSectionProps {
  project: Project;
  onBack: () => void;
  onFillMissing: () => void;
  onGenerateDocuments: () => void;
  onFindingClick: (focus: IntakeFocus) => void;
  onViewAllFindings: () => void;
  onAsanaHandoff: () => void;
}

export function ProjectDetailSection({
  project,
  onBack,
  onFillMissing,
  onGenerateDocuments,
  onFindingClick,
  onViewAllFindings,
  onAsanaHandoff,
}: ProjectDetailSectionProps) {
  const quality = getQualityInfo(project);

  return (
    <section>
      <button type="button" className="back-button" onClick={onBack}>
        Back to Portfolio
      </button>
      <SectionIntro
        title={project.name}
        description={`${project.unit || "Unit not set"} · ${
          project.goal || "No goal set yet"
        }`}
      />

      <div className="detail-grid">
        <article className="detail-card quality-card">
          <h3>Quality status</h3>
          <span
            className={`status-pill ${
              quality.ready ? "status-ready" : "status-blocked"
            }`}
          >
            {quality.ready ? "Ready" : "Needs info"}
          </span>
          <p className="quality-counts">
            {quality.ready ? "Ready" : "Needs info"}
            {quality.blockers.length > 0 &&
              ` · ${quality.blockers.length} blockers`}
            {quality.warnings.length > 0 &&
              ` · ${quality.warnings.length} warning${
                quality.warnings.length === 1 ? "" : "s"
              }`}
          </p>
          {quality.findings.length > 0 ? (
            <ul className="finding-list">
              {quality.findings.slice(0, 3).map((finding) => (
                <li key={finding.id}>
                  <button
                    type="button"
                    className="finding-button"
                    onClick={() => onFindingClick(finding.focus)}
                  >
                    <span
                      className={`status-pill ${
                        finding.severity === "blocker"
                          ? "status-blocked"
                          : "status-warning"
                      }`}
                    >
                      {finding.severity === "blocker" ? "Blocker" : "Warning"}
                    </span>
                    <span>{finding.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p>No quality blockers. Ready for Asana handoff.</p>
          )}
          {quality.findings.length > 3 && (
            <button
              type="button"
              className="view-all-findings"
              onClick={onViewAllFindings}
            >
              View all findings
            </button>
          )}
        </article>

        <article className="detail-card actions-card">
          <h3>Actions</h3>
          <div className="action-row">
            <button type="button" onClick={onFillMissing}>
              Fill missing info
            </button>
            <button type="button" onClick={onGenerateDocuments}>
              Generate documents
            </button>
            <button
              type="button"
              onClick={onAsanaHandoff}
            >
              Asana Handoff
            </button>
          </div>
          {project.documentsGenerated.length > 0 && (
            <p className="generated-note">
              {project.documentsGenerated.length} documents generated
            </p>
          )}
        </article>
      </div>
    </section>
  );
}
