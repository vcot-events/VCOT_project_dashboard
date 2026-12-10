import { useState } from "react";
import { SectionIntro } from "./SectionIntro";
import {
  DmaicEditor,
  Field,
  LessonsEditor,
  LssChecklistEditor,
  MilestonesEditor,
  RaidEditor,
  RaciEditor,
  SipocEditor,
  SourceFilesEditor,
  StakeholdersEditor,
  TeamMembersEditor,
  TextInput,
} from "./IntakeSection";
import type { Project, ProjectStatus } from "../types";

interface ProjectFormSectionProps {
  initialProject: Project;
  onSubmit: (project: Project) => void;
  onCancel: () => void;
}

const statusOptions: ProjectStatus[] = [
  "draft",
  "inPlanning",
  "active",
  "onHold",
  "completed",
  "cancelled",
];

const statusLabels: Record<ProjectStatus, string> = {
  draft: "Draft",
  inPlanning: "In planning",
  active: "Active",
  onHold: "On hold",
  completed: "Completed",
  cancelled: "Cancelled",
};

export function ProjectFormSection({
  initialProject,
  onSubmit,
  onCancel,
}: ProjectFormSectionProps) {
  const [draft, setDraft] = useState<Project>(initialProject);
  const [errors, setErrors] = useState<{ name?: string }>({});

  const set = <K extends keyof Project>(field: K, value: Project[K]) =>
    setDraft((current) => ({ ...current, [field]: value }));

  const targetCloseInvalid =
    Boolean(draft.startDate) &&
    Boolean(draft.targetClose) &&
    draft.targetClose < draft.startDate;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: { name?: string } = {};
    if (!draft.name.trim()) {
      nextErrors.name = "Project name is required.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || targetCloseInvalid) return;

    onSubmit({
      ...draft,
      name: draft.name.trim(),
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <section>
      <button type="button" className="back-button" onClick={onCancel}>
        Back to Portfolio
      </button>
      <SectionIntro
        title="Add Project"
        description="Enter the full project intake before creating it."
      />

      <form className="project-form" onSubmit={handleSubmit} noValidate>
        <div className="intake-section">
          <h3>Project type</h3>
          <div
            className="type-choice"
            data-selected={draft.projectType}
            role="radiogroup"
            aria-label="Project type"
          >
            <button
              type="button"
              role="radio"
              aria-checked={draft.projectType === "general"}
              className={draft.projectType === "general" ? "selected" : ""}
              onClick={() => set("projectType", "general")}
            >
              New Deliverable
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={draft.projectType === "process"}
              className={draft.projectType === "process" ? "selected" : ""}
              onClick={() => set("projectType", "process")}
            >
              Process Improvement
            </button>
          </div>
        </div>

        <div className="intake-section">
          <h3>Project basics</h3>
          <div className="form-grid">
            <Field label="Project name">
              <TextInput
                value={draft.name}
                onChange={(value) => set("name", value)}
                placeholder="Enter project title"
              />
            </Field>
            <Field label="Unit">
              <TextInput
                value={draft.unit}
                onChange={(value) => set("unit", value)}
                placeholder="Owning unit"
              />
            </Field>
            <Field label="Status">
              <select
                value={draft.status}
                onChange={(event) =>
                  set("status", event.target.value as ProjectStatus)
                }
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {statusLabels[status]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Goal" wide>
              <textarea
                value={draft.goal}
                onChange={(event) => set("goal", event.target.value)}
                placeholder="What should this project achieve?"
                rows={2}
              />
            </Field>
            <Field label="Deliverables" wide>
              <textarea
                value={draft.deliverables}
                onChange={(event) => set("deliverables", event.target.value)}
                placeholder="Key deliverables"
                rows={2}
              />
            </Field>
            <Field label="Business case" wide>
              <textarea
                value={draft.businessCase}
                onChange={(event) => set("businessCase", event.target.value)}
                placeholder="Why this project matters"
                rows={2}
              />
            </Field>
            <Field label="Measurable benefit" wide>
              <textarea
                value={draft.measurableBenefit}
                onChange={(event) =>
                  set("measurableBenefit", event.target.value)
                }
                placeholder="How the benefit will be measured"
                rows={2}
              />
            </Field>
          </div>
          {errors.name && <p className="inline-error">{errors.name}</p>}
        </div>

        <div className="intake-section">
          <h3>Dates & sponsorship</h3>
          <div className="form-grid">
            <Field label="Start date">
              <input
                type="date"
                value={draft.startDate}
                onChange={(event) => set("startDate", event.target.value)}
              />
            </Field>
            <Field label="Target close">
              <input
                type="date"
                value={draft.targetClose}
                min={draft.startDate || undefined}
                onChange={(event) => set("targetClose", event.target.value)}
              />
            </Field>
            <Field label="Sponsor">
              <TextInput
                value={draft.sponsor}
                onChange={(value) => set("sponsor", value)}
                placeholder="Sponsor name"
              />
            </Field>
            <Field label="Sponsor email">
              <TextInput
                type="email"
                value={draft.sponsorEmail}
                onChange={(value) => set("sponsorEmail", value)}
                placeholder="sponsor@example.edu"
              />
            </Field>
          </div>
          {targetCloseInvalid && (
            <p className="inline-error" role="alert">
              Target close must be on or after the start date.
            </p>
          )}
        </div>

        <div className="intake-section">
          <h3>Source files</h3>
          <SourceFilesEditor
            files={draft.sourceFiles}
            onChange={(sourceFiles) => set("sourceFiles", sourceFiles)}
          />
        </div>

        <div className="intake-section">
          <h3>Team & stakeholders</h3>
          <TeamMembersEditor
            members={draft.teamMembers}
            onChange={(teamMembers) => set("teamMembers", teamMembers)}
          />
          <StakeholdersEditor
            stakeholders={draft.stakeholders}
            onChange={(stakeholders) => set("stakeholders", stakeholders)}
          />
        </div>

        <div className="intake-section">
          <h3>Delivery plan</h3>
          <MilestonesEditor
            milestones={draft.milestones}
            onChange={(milestones) => set("milestones", milestones)}
          />
          <RaciEditor
            rows={draft.raciRows}
            teamMembers={draft.teamMembers}
            onChange={(raciRows) => set("raciRows", raciRows)}
          />
          <RaidEditor
            items={draft.raidItems}
            onChange={(raidItems) => set("raidItems", raidItems)}
          />
        </div>

        {draft.projectType === "process" && (
          <div className="process-reveal">
            <div className="intake-section">
              <h3>Process improvement details</h3>
              <SipocEditor project={draft} onUpdate={setDraft} />
            </div>
            <div className="intake-section">
              <DmaicEditor project={draft} onUpdate={setDraft} />
            </div>
            <div className="intake-section">
              <LssChecklistEditor
                items={draft.lssChecklistItems}
                onChange={(lssChecklistItems) =>
                  set("lssChecklistItems", lssChecklistItems)
                }
              />
            </div>
          </div>
        )}

        <div className="intake-section">
          <h3>Lessons & notes</h3>
          <LessonsEditor
            lessons={draft.lessonsLearned}
            onChange={(lessonsLearned) => set("lessonsLearned", lessonsLearned)}
          />
          <Field label="Meeting notes" wide>
            <textarea
              value={draft.meetingNotes}
              onChange={(event) => set("meetingNotes", event.target.value)}
              rows={4}
            />
          </Field>
          <Field label="Additional information" wide>
            <textarea
              value={draft.additionalInfo}
              onChange={(event) => set("additionalInfo", event.target.value)}
              rows={4}
            />
          </Field>
        </div>

        <div className="form-actions">
          <button type="submit">Create project</button>
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}
