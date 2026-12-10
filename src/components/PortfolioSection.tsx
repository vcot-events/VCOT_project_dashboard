import { SectionIntro } from "./SectionIntro";
import type { Project } from "../types";
import { getQualityInfo } from "../data";

const statusLabels: Record<string, string> = {
  draft: "Draft",
  inPlanning: "In planning",
  active: "Active",
  onHold: "On hold",
  completed: "Completed",
  cancelled: "Cancelled",
};

interface PortfolioSectionProps {
  projects: Project[];
  onOpen: (projectId: string) => void;
  onFillMissing: (projectId: string) => void;
  onGenerate: (projectId: string) => void;
  onAddProject: () => void;
  onExampleIntake: () => void;
}

export function PortfolioSection({
  projects,
  onOpen,
  onFillMissing,
  onGenerate,
  onAddProject,
  onExampleIntake,
}: PortfolioSectionProps) {
  return (
    <section>
      <SectionIntro
        title="Project Portfolio"
        description="All active and planned projects in one view."
      />
      <div className="portfolio-actions">
        <button type="button" className="button-primary" onClick={onAddProject}>
          Add Project
        </button>
        <button
          type="button"
          className="button-secondary"
          onClick={onExampleIntake}
        >
          Example intake
        </button>
      </div>
      <div className="card-grid portfolio-grid">
        {projects.map((project) => (
          <article
            key={project.id}
            className={`project-card accent-${
              project.projectType === "process" ? "green" : "blue"
            }`}
          >
            <h3>{project.name}</h3>
            <p className="project-meta">
              {project.unit || "Unit not set"} ·{" "}
              {statusLabels[project.status] ?? project.status}
            </p>
            <p className="project-goal">
              {project.goal || "No goal set yet."}
            </p>
            <div className="card-actions">
              <button type="button" onClick={() => onOpen(project.id)}>
                Open
              </button>
              <button
                type="button"
                onClick={() => onFillMissing(project.id)}
                aria-label={`Fill missing info for ${project.name}`}
              >
                {getQualityInfo(project).blockers.length > 0
                  ? "Fill missing info"
                  : "No missing info"}
              </button>
              <button type="button" onClick={() => onGenerate(project.id)}>
                Generate
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
