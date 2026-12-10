import { useEffect, useState } from "react";
import { SectionIntro } from "./SectionIntro";
import type {
  LessonLearned,
  LssChecklistItem,
  Milestone,
  Project,
  RaidCategory,
  RaidItem,
  RaidStatus,
  RaciRow,
  SourceFile,
  Stakeholder,
  TeamMember,
} from "../types";
import type { IntakeFocus } from "../data";

interface IntakeSectionProps {
  project: Project;
  focus: IntakeFocus | null;
  onBack: () => void;
  onUpdate: (project: Project) => void;
}

function useBriefHighlight(focus: IntakeFocus | null) {
  const [highlighted, setHighlighted] = useState<IntakeFocus | null>(null);

  useEffect(() => {
    if (!focus) return;
    setHighlighted(focus);
    const timer = window.setTimeout(() => setHighlighted(null), 1600);
    return () => window.clearTimeout(timer);
  }, [focus]);

  return highlighted;
}

const influenceOptions = ["low", "medium", "high"] as const;
const engagementOptions = [
  "champion",
  "supportive",
  "neutral",
  "resistant",
  "unknown",
] as const;
const raidCategories: RaidCategory[] = [
  "Risk",
  "Assumption",
  "Issue",
  "Dependency",
];
const raidStatuses: RaidStatus[] = [
  "open",
  "inProgress",
  "monitoring",
  "resolved",
  "closed",
];
const raciRoles = ["R", "A", "S", "C", "I"] as const;
const lssPhases = ["Define", "Measure", "Analyze", "Improve", "Control"] as const;
const lssStates = ["notStarted", "inProgress", "complete"] as const;

function labelFor(value: string): string {
  switch (value) {
    case "inPlanning":
      return "In planning";
    case "notStarted":
      return "Not started";
    case "inProgress":
      return "In progress";
    default:
      return value.charAt(0).toUpperCase() + value.slice(1);
  }
}

export function Field({
  label,
  children,
  wide,
}: {
  label: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <label className={`form-field${wide ? " form-wide" : ""}`}>
      <span>{label}</span>
      {children}
    </label>
  );
}

export function TextInput({
  value,
  onChange,
  placeholder,
  type = "text",
  min,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  min?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      placeholder={placeholder}
      min={min}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

export function TextArea({
  value,
  onChange,
  placeholder,
  rows = 2,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <textarea
      value={value}
      placeholder={placeholder}
      rows={rows}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

export function Select<T extends string>({
  value,
  options,
  onChange,
  includeBlank,
  blankLabel = "Not set",
}: {
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
  includeBlank?: boolean;
  blankLabel?: string;
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value as T)}
    >
      {includeBlank && <option value="">{blankLabel}</option>}
      {options.map((option) => (
        <option key={option} value={option}>
          {labelFor(option)}
        </option>
      ))}
    </select>
  );
}

function StringListEditor({
  label,
  items,
  onChange,
  placeholder = "Add an entry",
}: {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
}) {
  return (
    <div className="string-list">
      <div className="list-head">
        <span>{label}</span>
        <button
          type="button"
          onClick={() => onChange([...items, ""])}
          aria-label={`Add ${label}`}
        >
          Add
        </button>
      </div>
      {items.length === 0 && <p className="empty-note">No entries yet.</p>}
      {items.map((item, index) => (
        <div key={index} className="item-row">
          <input
            value={item}
            placeholder={placeholder}
            onChange={(event) => {
              const next = [...items];
              next[index] = event.target.value;
              onChange(next);
            }}
          />
          <button
            type="button"
            className="remove-button"
            onClick={() => onChange(items.filter((_, i) => i !== index))}
            aria-label={`Remove ${label} entry ${index + 1}`}
          >
            Remove
          </button>
        </div>
      ))}
    </div>
  );
}

export function SourceFilesEditor({
  files,
  onChange,
}: {
  files: SourceFile[];
  onChange: (files: SourceFile[]) => void;
}) {
  const add = () =>
    onChange([
      ...files,
      { id: crypto.randomUUID(), name: "", path: "", mimeType: "" },
    ]);

  const update = (index: number, patch: Partial<SourceFile>) => {
    onChange(
      files.map((file, i) => (i === index ? { ...file, ...patch } : file)),
    );
  };

  return (
    <div className="editor-list">
      <div className="list-head">
        <h4>Source files</h4>
        <button type="button" onClick={add}>
          Add source file
        </button>
      </div>
      {files.length === 0 && (
        <p className="empty-note">No source files linked yet.</p>
      )}
      {files.map((file, index) => (
        <div key={file.id} className="item-card">
          <div className="form-grid">
            <Field label="File name">
              <TextInput
                value={file.name}
                onChange={(value) => update(index, { name: value })}
                placeholder="Requirements brief"
              />
            </Field>
            <Field label="Path or link">
              <TextInput
                value={file.path ?? ""}
                onChange={(value) => update(index, { path: value })}
                placeholder="Shared drive path or URL"
              />
            </Field>
            <Field label="Size (bytes)">
              <TextInput
                type="number"
                value={file.sizeBytes?.toString() ?? ""}
                onChange={(value) =>
                  update(index, {
                    sizeBytes: value === "" ? undefined : Number(value),
                  })
                }
              />
            </Field>
            <Field label="Type">
              <TextInput
                value={file.mimeType ?? ""}
                onChange={(value) => update(index, { mimeType: value })}
                placeholder="application/pdf"
              />
            </Field>
          </div>
          <button
            type="button"
            className="remove-button"
            onClick={() => onChange(files.filter((_, i) => i !== index))}
          >
            Remove
          </button>
        </div>
      ))}
    </div>
  );
}

export function TeamMembersEditor({
  members,
  onChange,
}: {
  members: TeamMember[];
  onChange: (members: TeamMember[]) => void;
}) {
  const add = () =>
    onChange([
      ...members,
      {
        id: crypto.randomUUID(),
        name: "",
        role: "",
        tasksManaged: [],
        tasksSupported: [],
      },
    ]);

  const update = (index: number, patch: Partial<TeamMember>) => {
    onChange(
      members.map((member, i) =>
        i === index ? { ...member, ...patch } : member,
      ),
    );
  };

  return (
    <div className="editor-list">
      <div className="list-head">
        <h4>Team members</h4>
        <button type="button" onClick={add}>
          Add team member
        </button>
      </div>
      {members.length === 0 && (
        <p className="empty-note">No team members added yet.</p>
      )}
      {members.map((member, index) => (
        <div key={member.id} className="item-card">
          <div className="form-grid">
            <Field label="Name">
              <TextInput
                value={member.name}
                onChange={(value) => update(index, { name: value })}
                placeholder="Full name"
              />
            </Field>
            <Field label="Role">
              <TextInput
                value={member.role}
                onChange={(value) => update(index, { role: value })}
                placeholder="Role on project"
              />
            </Field>
          </div>
          <StringListEditor
            label="Tasks managed"
            items={member.tasksManaged}
            onChange={(tasksManaged) => update(index, { tasksManaged })}
            placeholder="Task they manage"
          />
          <StringListEditor
            label="Tasks supported"
            items={member.tasksSupported}
            onChange={(tasksSupported) => update(index, { tasksSupported })}
            placeholder="Task they support"
          />
          <button
            type="button"
            className="remove-button"
            onClick={() => onChange(members.filter((_, i) => i !== index))}
          >
            Remove
          </button>
        </div>
      ))}
    </div>
  );
}

export function StakeholdersEditor({
  stakeholders,
  onChange,
}: {
  stakeholders: Stakeholder[];
  onChange: (stakeholders: Stakeholder[]) => void;
}) {
  const add = () =>
    onChange([
      ...stakeholders,
      {
        id: crypto.randomUUID(),
        name: "",
        influence: "medium",
        interest: "medium",
        engagement: "unknown",
      },
    ]);

  const update = (index: number, patch: Partial<Stakeholder>) => {
    onChange(
      stakeholders.map((stakeholder, i) =>
        i === index ? { ...stakeholder, ...patch } : stakeholder,
      ),
    );
  };

  return (
    <div className="editor-list">
      <div className="list-head">
        <h4>Stakeholders</h4>
        <button type="button" onClick={add}>
          Add stakeholder
        </button>
      </div>
      {stakeholders.length === 0 && (
        <p className="empty-note">No stakeholders added yet.</p>
      )}
      {stakeholders.map((stakeholder, index) => (
        <div key={stakeholder.id} className="item-card">
          <div className="form-grid">
            <Field label="Name or group">
              <TextInput
                value={stakeholder.name}
                onChange={(value) => update(index, { name: value })}
                placeholder="Name or group"
              />
            </Field>
            <Field label="Group">
              <TextInput
                value={stakeholder.group ?? ""}
                onChange={(value) => update(index, { group: value })}
                placeholder="Affiliation"
              />
            </Field>
            <Field label="Influence">
              <Select
                value={stakeholder.influence}
                options={influenceOptions}
                onChange={(influence) => update(index, { influence })}
              />
            </Field>
            <Field label="Interest">
              <Select
                value={stakeholder.interest}
                options={influenceOptions}
                onChange={(interest) => update(index, { interest })}
              />
            </Field>
            <Field label="Engagement">
              <Select
                value={stakeholder.engagement}
                options={engagementOptions}
                onChange={(engagement) => update(index, { engagement })}
              />
            </Field>
            <Field label="Contact">
              <TextInput
                value={stakeholder.contact ?? ""}
                onChange={(value) => update(index, { contact: value })}
                placeholder="Email or phone"
              />
            </Field>
            <Field label="Notes" wide>
              <TextArea
                value={stakeholder.notes ?? ""}
                onChange={(value) => update(index, { notes: value })}
                placeholder="Context, concerns, or strategy"
              />
            </Field>
          </div>
          <button
            type="button"
            className="remove-button"
            onClick={() => onChange(stakeholders.filter((_, i) => i !== index))}
          >
            Remove
          </button>
        </div>
      ))}
    </div>
  );
}

export function MilestonesEditor({
  milestones,
  onChange,
}: {
  milestones: Milestone[];
  onChange: (milestones: Milestone[]) => void;
}) {
  const add = () =>
    onChange([
      ...milestones,
      {
        id: crypto.randomUUID(),
        name: "",
        owner: "",
        startDate: "",
        dueDate: "",
      },
    ]);

  const update = (index: number, patch: Partial<Milestone>) => {
    onChange(
      milestones.map((milestone, i) =>
        i === index ? { ...milestone, ...patch } : milestone,
      ),
    );
  };

  return (
    <div className="editor-list">
      <div className="list-head">
        <h4>Major milestones</h4>
        <button type="button" onClick={add}>
          Add milestone
        </button>
      </div>
      {milestones.length === 0 && (
        <p className="empty-note">No milestones added yet.</p>
      )}
      {milestones.map((milestone, index) => (
        <div key={milestone.id} className="item-card">
          <div className="form-grid">
            <Field label="Name">
              <TextInput
                value={milestone.name}
                onChange={(value) => update(index, { name: value })}
                placeholder="Milestone name"
              />
            </Field>
            <Field label="Owner">
              <TextInput
                value={milestone.owner}
                onChange={(value) => update(index, { owner: value })}
                placeholder="Owner"
              />
            </Field>
            <Field label="Start date">
              <TextInput
                type="date"
                value={milestone.startDate}
                onChange={(value) => update(index, { startDate: value })}
              />
            </Field>
            <Field label="Due date">
              <TextInput
                type="date"
                value={milestone.dueDate}
                onChange={(value) => update(index, { dueDate: value })}
              />
            </Field>
          </div>
          <button
            type="button"
            className="remove-button"
            onClick={() => onChange(milestones.filter((_, i) => i !== index))}
          >
            Remove
          </button>
        </div>
      ))}
    </div>
  );
}

export function RaciEditor({
  rows,
  teamMembers,
  onChange,
}: {
  rows: RaciRow[];
  teamMembers: TeamMember[];
  onChange: (rows: RaciRow[]) => void;
}) {
  const add = () =>
    onChange([
      ...rows,
      { id: crypto.randomUUID(), activity: "", assignments: [] },
    ]);

  const updateRow = (index: number, patch: Partial<RaciRow>) => {
    onChange(rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  };

  const setAssignment = (rowIndex: number, memberId: string, role: string) => {
    const row = rows[rowIndex];
    const others = row.assignments.filter(
      (assignment) => assignment.teamMemberId !== memberId,
    );
    const next =
      role === ""
        ? others
        : [
            ...others,
            {
              teamMemberId: memberId,
              role: role as (typeof raciRoles)[number],
            },
          ];
    updateRow(rowIndex, { assignments: next });
  };

  return (
    <div className="editor-list">
      <div className="list-head">
        <h4>RACI</h4>
        <button type="button" onClick={add}>
          Add activity
        </button>
      </div>
      {teamMembers.length === 0 && (
        <p className="empty-note">
          Add team members above to assign RACI roles.
        </p>
      )}
      {rows.length === 0 && (
        <p className="empty-note">No RACI activities added yet.</p>
      )}
      {rows.map((row, rowIndex) => (
        <div key={row.id} className="item-card">
          <Field label="Activity">
            <TextInput
              value={row.activity}
              onChange={(value) => updateRow(rowIndex, { activity: value })}
              placeholder="Activity or task"
            />
          </Field>
          <div className="raci-grid">
            {teamMembers.map((member) => {
              const assignment = row.assignments.find(
                (item) => item.teamMemberId === member.id,
              );
              return (
                <label key={member.id} className="raci-cell">
                  <span>{member.name || "Unnamed member"}</span>
                  <select
                    value={assignment?.role ?? ""}
                    onChange={(event) =>
                      setAssignment(rowIndex, member.id, event.target.value)
                    }
                  >
                    <option value="">Not assigned</option>
                    {raciRoles.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </label>
              );
            })}
          </div>
          <button
            type="button"
            className="remove-button"
            onClick={() => onChange(rows.filter((_, i) => i !== rowIndex))}
          >
            Remove
          </button>
        </div>
      ))}
    </div>
  );
}

export function RaidEditor({
  items,
  onChange,
}: {
  items: RaidItem[];
  onChange: (items: RaidItem[]) => void;
}) {
  const add = (category: RaidCategory) =>
    onChange([
      ...items,
      {
        id: crypto.randomUUID(),
        category,
        description: "",
        owner: "",
        status: "open",
      },
    ]);

  const update = (index: number, patch: Partial<RaidItem>) => {
    onChange(
      items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );
  };

  return (
    <div className="editor-list">
      <div className="list-head">
        <h4>RAID</h4>
        <div className="add-cluster">
          {raidCategories.map((category) => (
            <button key={category} type="button" onClick={() => add(category)}>
              Add {category}
            </button>
          ))}
        </div>
      </div>
      {items.length === 0 && <p className="empty-note">No RAID items yet.</p>}
      {items.map((item, index) => (
        <div key={item.id} className="item-card">
          <div className="form-grid">
            <Field label="Category">
              <Select
                value={item.category}
                options={raidCategories}
                onChange={(category) => update(index, { category })}
              />
            </Field>
            <Field label="Status">
              <Select
                value={item.status}
                options={raidStatuses}
                onChange={(status) => update(index, { status })}
              />
            </Field>
            <Field label="Owner">
              <TextInput
                value={item.owner}
                onChange={(value) => update(index, { owner: value })}
                placeholder="Owner"
              />
            </Field>
            <Field label="Response" wide>
              <TextInput
                value={item.response ?? ""}
                onChange={(value) => update(index, { response: value })}
                placeholder="Response or mitigation"
              />
            </Field>
            <Field label="Description" wide>
              <TextArea
                value={item.description}
                onChange={(value) => update(index, { description: value })}
                placeholder="Describe the item"
              />
            </Field>
          </div>
          <button
            type="button"
            className="remove-button"
            onClick={() => onChange(items.filter((_, i) => i !== index))}
          >
            Remove
          </button>
        </div>
      ))}
    </div>
  );
}

export function LessonsEditor({
  lessons,
  onChange,
}: {
  lessons: LessonLearned[];
  onChange: (lessons: LessonLearned[]) => void;
}) {
  const add = () =>
    onChange([
      ...lessons,
      {
        id: crypto.randomUUID(),
        polarity: "positive",
        summary: "",
      },
    ]);

  const update = (index: number, patch: Partial<LessonLearned>) => {
    onChange(
      lessons.map((lesson, i) =>
        i === index ? { ...lesson, ...patch } : lesson,
      ),
    );
  };

  return (
    <div className="editor-list">
      <div className="list-head">
        <h4>Lessons learned</h4>
        <button type="button" onClick={add}>
          Add lesson
        </button>
      </div>
      {lessons.length === 0 && (
        <p className="empty-note">No lessons captured yet.</p>
      )}
      {lessons.map((lesson, index) => (
        <div key={lesson.id} className="item-card">
          <div className="form-grid">
            <Field label="Polarity">
              <Select
                value={lesson.polarity}
                options={["positive", "negative", "neutral"] as const}
                onChange={(polarity) => update(index, { polarity })}
              />
            </Field>
            <Field label="Area">
              <TextInput
                value={lesson.area ?? ""}
                onChange={(value) => update(index, { area: value })}
                placeholder="Area"
              />
            </Field>
            <Field label="Category">
              <TextInput
                value={lesson.category ?? ""}
                onChange={(value) => update(index, { category: value })}
                placeholder="Category"
              />
            </Field>
            <Field label="Impact">
              <TextInput
                value={lesson.impact ?? ""}
                onChange={(value) => update(index, { impact: value })}
                placeholder="Impact"
              />
            </Field>
            <Field label="Summary" wide>
              <TextArea
                value={lesson.summary}
                onChange={(value) => update(index, { summary: value })}
                placeholder="What was learned"
              />
            </Field>
            <Field label="Recommendation" wide>
              <TextArea
                value={lesson.recommendation ?? ""}
                onChange={(value) => update(index, { recommendation: value })}
                placeholder="What to do differently"
              />
            </Field>
          </div>
          <button
            type="button"
            className="remove-button"
            onClick={() => onChange(lessons.filter((_, i) => i !== index))}
          >
            Remove
          </button>
        </div>
      ))}
    </div>
  );
}

export function SipocEditor({
  project,
  onUpdate,
}: {
  project: Project;
  onUpdate: (project: Project) => void;
}) {
  const sipoc = project.sipoc;
  const setList = (field: keyof Project["sipoc"], items: string[]) =>
    onUpdate({
      ...project,
      sipoc: { ...sipoc, [field]: items },
    });

  return (
    <div className="process-block">
      <h4>SIPOC</h4>
      <Field label="Process name">
        <TextInput
          value={sipoc.processName}
          onChange={(value) =>
            onUpdate({ ...project, sipoc: { ...sipoc, processName: value } })
          }
          placeholder="Process being improved"
        />
      </Field>
      <StringListEditor
        label="Suppliers"
        items={sipoc.suppliers}
        onChange={(items) => setList("suppliers", items)}
      />
      <StringListEditor
        label="Inputs"
        items={sipoc.inputs}
        onChange={(items) => setList("inputs", items)}
      />
      <StringListEditor
        label="Process steps"
        items={sipoc.processSteps}
        onChange={(items) => setList("processSteps", items)}
      />
      <StringListEditor
        label="Outputs"
        items={sipoc.outputs}
        onChange={(items) => setList("outputs", items)}
      />
      <StringListEditor
        label="Customers"
        items={sipoc.customers}
        onChange={(items) => setList("customers", items)}
      />
    </div>
  );
}

export function DmaicEditor({
  project,
  onUpdate,
}: {
  project: Project;
  onUpdate: (project: Project) => void;
}) {
  const summaries = project.dmaicSummaries;
  const fields: Array<keyof typeof summaries> = [
    "define",
    "measure",
    "analyze",
    "improve",
    "control",
  ];

  return (
    <div className="process-block">
      <h4>DMAIC summaries</h4>
      {fields.map((field) => (
        <Field key={field} label={labelFor(field)}>
          <TextArea
            value={summaries[field]}
            onChange={(value) =>
              onUpdate({
                ...project,
                dmaicSummaries: { ...summaries, [field]: value },
              })
            }
          />
        </Field>
      ))}
    </div>
  );
}

export function LssChecklistEditor({
  items,
  onChange,
}: {
  items: LssChecklistItem[];
  onChange: (items: LssChecklistItem[]) => void;
}) {
  const add = () =>
    onChange([
      ...items,
      {
        id: crypto.randomUUID(),
        phase: "Define",
        description: "",
        completionState: "notStarted",
      },
    ]);

  const update = (index: number, patch: Partial<LssChecklistItem>) => {
    onChange(
      items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );
  };

  return (
    <div className="process-block">
      <h4>LSS checklist</h4>
      <div className="list-head">
        <span>Checklist items</span>
        <button type="button" onClick={add}>
          Add item
        </button>
      </div>
      {items.length === 0 && (
        <p className="empty-note">No checklist items yet.</p>
      )}
      {items.map((item, index) => (
        <div key={item.id} className="item-card">
          <div className="form-grid">
            <Field label="Phase">
              <Select
                value={item.phase}
                options={lssPhases}
                onChange={(phase) => update(index, { phase })}
              />
            </Field>
            <Field label="Completion">
              <Select
                value={item.completionState}
                options={lssStates}
                onChange={(completionState) => update(index, { completionState })}
              />
            </Field>
            <Field label="Description" wide>
              <TextInput
                value={item.description}
                onChange={(value) => update(index, { description: value })}
                placeholder="Checklist item"
              />
            </Field>
            <Field label="Notes" wide>
              <TextArea
                value={item.notes ?? ""}
                onChange={(value) => update(index, { notes: value })}
              />
            </Field>
          </div>
          <button
            type="button"
            className="remove-button"
            onClick={() => onChange(items.filter((_, i) => i !== index))}
          >
            Remove
          </button>
        </div>
      ))}
    </div>
  );
}

export function IntakeSection({
  project,
  focus,
  onBack,
  onUpdate,
}: IntakeSectionProps) {
  const highlighted = useBriefHighlight(focus);

  useEffect(() => {
    if (!focus) return;
    const target = document.getElementById(`intake-${focus}`);
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [focus]);

  const set = <K extends keyof Project>(field: K, value: Project[K]) =>
    onUpdate({ ...project, [field]: value });

  return (
    <section>
      <button type="button" className="back-button" onClick={onBack}>
        Back to project
      </button>
      <SectionIntro
        title="Project Intake"
        description={`Capture and complete intake for ${project.name}.`}
      />

      <div
        id="intake-basics"
        className={`intake-section${highlighted === "basics" ? " focus-card" : ""}`}
      >
        <h3>Project basics</h3>
        <div className="type-field">
          <span className="type-label">Project type</span>
          <div
            className="type-choice"
            data-selected={project.projectType}
            role="radiogroup"
            aria-label="Project type"
          >
            <button
              type="button"
              role="radio"
              aria-checked={project.projectType === "general"}
              className={project.projectType === "general" ? "selected" : ""}
              onClick={() => set("projectType", "general")}
            >
              New Deliverable
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={project.projectType === "process"}
              className={project.projectType === "process" ? "selected" : ""}
              onClick={() => set("projectType", "process")}
            >
              Process Improvement
            </button>
          </div>
        </div>
        <div className="form-grid">
          <Field label="Project name">
            <TextInput
              value={project.name}
              onChange={(value) => set("name", value)}
            />
          </Field>
          <Field label="Unit">
            <TextInput
              value={project.unit}
              onChange={(value) => set("unit", value)}
            />
          </Field>
          <Field label="Status">
            <Select
              value={project.status}
              options={[
                "draft",
                "inPlanning",
                "active",
                "onHold",
                "completed",
                "cancelled",
              ] as const}
              onChange={(status) => set("status", status)}
            />
          </Field>
          <Field label="Goal" wide>
            <TextArea
              value={project.goal}
              onChange={(value) => set("goal", value)}
            />
          </Field>
          <Field label="Deliverables" wide>
            <TextArea
              value={project.deliverables}
              onChange={(value) => set("deliverables", value)}
            />
          </Field>
          <Field label="Business case" wide>
            <TextArea
              value={project.businessCase}
              onChange={(value) => set("businessCase", value)}
            />
          </Field>
          <Field label="Measurable benefit" wide>
            <TextArea
              value={project.measurableBenefit}
              onChange={(value) => set("measurableBenefit", value)}
            />
          </Field>
        </div>

      </div>

      <div
        id="intake-sponsorship"
        className={`intake-section${highlighted === "sponsorship" ? " focus-card" : ""}`}
      >
        <h3>Dates & sponsorship</h3>
        <div className="form-grid">
          <Field label="Start date">
            <TextInput
              type="date"
              value={project.startDate}
              onChange={(value) => set("startDate", value)}
            />
          </Field>
          <Field label="Target close">
            <TextInput
              type="date"
              value={project.targetClose}
              min={project.startDate || undefined}
              onChange={(value) => set("targetClose", value)}
            />
          </Field>
          {project.startDate &&
            project.targetClose &&
            project.targetClose < project.startDate && (
              <p className="inline-error" role="alert">
                Target close must be on or after the start date.
              </p>
            )}
          <Field label="Sponsor">
            <TextInput
              value={project.sponsor}
              onChange={(value) => set("sponsor", value)}
            />
          </Field>
          <Field label="Sponsor email">
            <TextInput
              type="email"
              value={project.sponsorEmail}
              onChange={(value) => set("sponsorEmail", value)}
            />
          </Field>
        </div>
      </div>

      <div
        id="intake-sourceFiles"
        className={`intake-section${highlighted === "sourceFiles" ? " focus-card" : ""}`}
      >
        <h3>Source files</h3>
        <SourceFilesEditor
          files={project.sourceFiles}
          onChange={(sourceFiles) => set("sourceFiles", sourceFiles)}
        />
      </div>

      <div
        id="intake-team"
        className={`intake-section${highlighted === "team" ? " focus-card" : ""}`}
      >
        <h3>Team & stakeholders</h3>
        <TeamMembersEditor
          members={project.teamMembers}
          onChange={(teamMembers) => set("teamMembers", teamMembers)}
        />
        <div id="intake-stakeholders">
          <StakeholdersEditor
            stakeholders={project.stakeholders}
            onChange={(stakeholders) => set("stakeholders", stakeholders)}
          />
        </div>
      </div>

      <div
        id="intake-delivery"
        className="intake-section"
      >
        <h3>Delivery plan</h3>
        <div
          id="intake-milestones"
          className={highlighted === "milestones" ? " focus-card" : ""}
        >
          <MilestonesEditor
            milestones={project.milestones}
            onChange={(milestones) => set("milestones", milestones)}
          />
        </div>
        <div id="intake-raci" className={highlighted === "raci" ? " focus-card" : ""}>
          <RaciEditor
            rows={project.raciRows}
            teamMembers={project.teamMembers}
            onChange={(raciRows) => set("raciRows", raciRows)}
          />
        </div>
        <div id="intake-raid" className={highlighted === "raid" ? " focus-card" : ""}>
          <RaidEditor
            items={project.raidItems}
            onChange={(raidItems) => set("raidItems", raidItems)}
          />
        </div>
      </div>

      {project.projectType === "process" && (
        <div className="process-reveal">
          <div className="intake-section">
            <div id="intake-sipoc" className={highlighted === "sipoc" ? " focus-card" : ""}>
              <SipocEditor project={project} onUpdate={onUpdate} />
            </div>
          </div>
          <div
            id="intake-dmaic"
            className={`intake-section${highlighted === "dmaic" ? " focus-card" : ""}`}
          >
            <DmaicEditor project={project} onUpdate={onUpdate} />
          </div>
          <div
            id="intake-lss"
            className={`intake-section${highlighted === "lss" ? " focus-card" : ""}`}
          >
            <LssChecklistEditor
              items={project.lssChecklistItems}
              onChange={(lssChecklistItems) =>
                set("lssChecklistItems", lssChecklistItems)
              }
            />
          </div>
        </div>
      )}

      <div
        id="intake-lessons"
        className={`intake-section${highlighted === "lessons" ? " focus-card" : ""}`}
      >
        <h3>Lessons & notes</h3>
        <LessonsEditor
          lessons={project.lessonsLearned}
          onChange={(lessonsLearned) => set("lessonsLearned", lessonsLearned)}
        />
        <Field label="Meeting notes" wide>
          <TextArea
            value={project.meetingNotes}
            onChange={(value) => set("meetingNotes", value)}
            rows={4}
          />
        </Field>
        <Field label="Additional information" wide>
          <TextArea
            value={project.additionalInfo}
            onChange={(value) => set("additionalInfo", value)}
            rows={4}
          />
        </Field>
      </div>

      <button type="button" className="back-button" onClick={onBack}>
        Back to project
      </button>
    </section>
  );
}
