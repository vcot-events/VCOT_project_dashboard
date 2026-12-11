import { useEffect, useState } from "react";
import {
  placeholderProjects,
  getQualityInfo,
  createEmptyProject,
  createDemoProject,
  type IntakeFocus,
} from "./data";
import { availableDocumentsFor } from "./utils/projectDocuments";
import type { Project } from "./types";
import { PortfolioSection } from "./components/PortfolioSection";
import { ProjectDetailSection } from "./components/ProjectDetailSection";
import { IntakeSection } from "./components/IntakeSection";
import { DocumentsSection } from "./components/DocumentsSection";
import { ProjectFormSection } from "./components/ProjectFormSection";
import { ProjectQualitySection } from "./components/ProjectQualitySection";
import { AsanaHandoffSection } from "./components/AsanaHandoffSection";
import "./App.css";

const STORAGE_KEY = "vcot-project-dashboard-v1";

type View =
  | { name: "portfolio" }
  | { name: "project"; projectId: string }
  | { name: "intake"; projectId: string; focus: IntakeFocus | null }
  | { name: "documents"; projectId: string }
  | { name: "form" }
  | { name: "quality"; projectId: string }
  | { name: "handoff"; projectId: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asArray<T>(value: unknown, fallback: T[] = []): T[] {
  return Array.isArray(value) ? (value as T[]) : fallback;
}

function normalizeProject(value: unknown): Project | null {
  if (!isRecord(value) || typeof value.id !== "string" || typeof value.name !== "string") {
    return null;
  }

  const defaults = createEmptyProject();
  const project = { ...defaults, ...value } as Project;
  project.sourceFiles = asArray(value.sourceFiles, defaults.sourceFiles);
  project.teamMembers = asArray<Record<string, unknown>>(value.teamMembers).map((member) => ({
    ...member,
    tasksManaged: asArray<string>(member.tasksManaged),
    tasksSupported: asArray<string>(member.tasksSupported),
  })) as Project["teamMembers"];
  project.stakeholders = asArray(value.stakeholders, defaults.stakeholders);
  project.milestones = asArray(value.milestones, defaults.milestones);
  project.raciRows = asArray<Record<string, unknown>>(value.raciRows).map((row) => ({
    ...row,
    assignments: asArray(row.assignments),
  })) as Project["raciRows"];
  project.raidItems = asArray(value.raidItems, defaults.raidItems);
  project.lssChecklistItems = asArray(value.lssChecklistItems, defaults.lssChecklistItems);
  project.lessonsLearned = asArray(value.lessonsLearned, defaults.lessonsLearned);
  project.documentsGenerated = asArray(value.documentsGenerated, defaults.documentsGenerated);
  project.sipoc = {
    ...defaults.sipoc,
    ...(isRecord(value.sipoc) ? value.sipoc : {}),
    suppliers: asArray(isRecord(value.sipoc) ? value.sipoc.suppliers : undefined),
    inputs: asArray(isRecord(value.sipoc) ? value.sipoc.inputs : undefined),
    processSteps: asArray(isRecord(value.sipoc) ? value.sipoc.processSteps : undefined),
    outputs: asArray(isRecord(value.sipoc) ? value.sipoc.outputs : undefined),
    customers: asArray(isRecord(value.sipoc) ? value.sipoc.customers : undefined),
  };
  project.dmaicSummaries = {
    ...defaults.dmaicSummaries,
    ...(isRecord(value.dmaicSummaries) ? value.dmaicSummaries : {}),
  };
  return project;
}

function loadProjects(): Project[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return placeholderProjects;
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      const savedProjects = parsed
        .map(normalizeProject)
        .filter((project): project is Project => project !== null);
      const seenExample = new Set<string>();
      return savedProjects.filter((project) => {
        const isBuiltInExample =
          project.id === "example-intake-onboarding-cycle-time" ||
          project.id === "project-001" ||
          project.id === "project-002" ||
          /^example intake:/i.test(project.name);
        if (!isBuiltInExample) return true;
        if (seenExample.size > 0) return false;
        seenExample.add(project.id || project.name);
        return true;
      }).map((project) =>
        project.id === "project-001" &&
        !project.name.toLowerCase().startsWith("example intake:")
          ? { ...project, name: "Example Intake: Onboarding Cycle Time" }
          : project,
      );
    }
  } catch {
    // fall through to defaults
  }
  return placeholderProjects;
}

export default function App() {
  const [projects, setProjects] = useState<Project[]>(loadProjects);
  const [view, setView] = useState<View>({ name: "portfolio" });

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  }, [projects]);

  const findProject = (projectId: string) =>
    projects.find((project) => project.id === projectId);

  const handleOpen = (projectId: string) =>
    setView({ name: "project", projectId });

  const handleFillMissing = (projectId: string) => {
    const project = findProject(projectId);
    if (!project) return;
    setView({
      name: "intake",
      projectId,
      focus: getQualityInfo(project).blockers[0]?.focus ?? null,
    });
  };

  const handleGenerate = (projectId: string) => {
    const now = new Date().toISOString();
    setProjects((current) =>
      current.map((project) =>
        project.id === projectId
          ? {
              ...project,
              documentsGenerated: availableDocumentsFor(project).map(
                (template) => ({
                  id: `${projectId}-${template.key}`,
                  name: template.title,
                  generatedAt: now,
                }),
              ),
            }
          : project,
      ),
    );
    setView({ name: "documents", projectId });
  };

  const handleExampleIntake = () => {
    const existingExample = projects.find(
      (project) => project.id === "example-intake-onboarding-cycle-time",
    );
    if (existingExample) {
      setView({ name: "project", projectId: existingExample.id });
      return;
    }
    const demo = createDemoProject();
    setProjects((current) => [...current, demo]);
    setView({ name: "project", projectId: demo.id });
  };

  const handleCreateProject = (project: Project) => {
    setProjects((current) => [...current, project]);
    setView({ name: "portfolio" });
  };

  const handleHandoffReady = (projectId: string) => {
    setProjects((current) =>
      current.map((project) =>
        project.id === projectId
          ? {
              ...project,
              status: "active",
              updatedAt: new Date().toISOString(),
            }
          : project,
      ),
    );
  };

  const renderView = () => {
    switch (view.name) {
      case "portfolio":
        return (
          <PortfolioSection
            projects={projects}
            onOpen={handleOpen}
            onFillMissing={handleFillMissing}
            onGenerate={handleGenerate}
            onAddProject={() => setView({ name: "form" })}
            onExampleIntake={handleExampleIntake}
          />
        );
      case "form":
        return (
          <ProjectFormSection
            initialProject={createEmptyProject()}
            onSubmit={handleCreateProject}
            onCancel={() => setView({ name: "portfolio" })}
          />
        );
      case "project": {
        const project = findProject(view.projectId);
        if (!project) return null;
        return (
          <ProjectDetailSection
            project={project}
            onBack={() => setView({ name: "portfolio" })}
            onFillMissing={() => handleFillMissing(project.id)}
            onGenerateDocuments={() => handleGenerate(project.id)}
            onFindingClick={(focus) =>
              setView({ name: "intake", projectId: project.id, focus })
            }
            onViewAllFindings={() =>
              setView({ name: "quality", projectId: project.id })
            }
            onAsanaHandoff={() =>
              setView({ name: "handoff", projectId: project.id })
            }
          />
        );
      }
      case "quality": {
        const project = findProject(view.projectId);
        if (!project) return null;
        return (
          <ProjectQualitySection
            project={project}
            onBack={() => setView({ name: "project", projectId: project.id })}
            onFindingClick={(focus) =>
              setView({ name: "intake", projectId: project.id, focus })
            }
          />
        );
      }
      case "intake": {
        const project = findProject(view.projectId);
        if (!project) return null;
        return (
          <IntakeSection
            project={project}
            focus={view.focus}
            onBack={() => setView({ name: "project", projectId: project.id })}
            onUpdate={(updated) =>
              setProjects((current) =>
                current.map((item) =>
                  item.id === updated.id ? updated : item,
                ),
              )
            }
          />
        );
      }
      case "documents": {
        const project = findProject(view.projectId);
        if (!project) return null;
        return (
          <DocumentsSection
            project={project}
            onBack={() => setView({ name: "project", projectId: project.id })}
          />
        );
      }
      case "handoff": {
        const project = findProject(view.projectId);
        if (!project) return null;
        return (
          <AsanaHandoffSection
            project={project}
            onBack={() => setView({ name: "project", projectId: project.id })}
            onConfirm={() => handleHandoffReady(project.id)}
          />
        );
      }
    }
  };

  return (
    <div className="app">
      <img
        className="banner"
        src={`${import.meta.env.BASE_URL}transformational-light-burst-banner.png`}
        alt="Transformational light burst banner"
      />
      <main className="section-panel" key={view.name}>
        {renderView()}
      </main>
    </div>
  );
}
