import { SectionIntro } from "./SectionIntro";
import type { Project } from "../types";
import { getQualityInfo, type IntakeFocus } from "../data";

interface ProjectQualitySectionProps {
  project: Project;
  onBack: () => void;
  onFindingClick: (focus: IntakeFocus) => void;
}

export function ProjectQualitySection({
  project,
  onBack,
  onFindingClick,
}: ProjectQualitySectionProps) {
  const quality = getQualityInfo(project);

  return (
    <section>
      <button type="button" className="back-button" onClick={onBack}>
        Back to project
      </button>
      <SectionIntro
        title="Quality & Follow-ups"
        description={`${project.name} - all findings and follow-ups.`}
      />

      <div className="detail-grid">
        <article className="detail-card">
          <h3>Quality status</h3>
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
              {quality.findings.map((finding) => (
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
        </article>
      </div>
    </section>
  );
}
