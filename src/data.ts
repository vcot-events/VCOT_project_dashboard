import type { Project } from "./types";

export const placeholderProjects: Project[] = [createDemoProject()];

export type IntakeFocus =
  | "basics"
  | "sponsorship"
  | "sourceFiles"
  | "team"
  | "stakeholders"
  | "milestones"
  | "raci"
  | "raid"
  | "sipoc"
  | "dmaic"
  | "lss"
  | "lessons"
  | "notes";

export interface QualityFinding {
  id: string;
  severity: "blocker" | "warning";
  label: string;
  focus: IntakeFocus;
}

export interface QualityInfo {
  ready: boolean;
  findings: QualityFinding[];
  blockers: QualityFinding[];
  warnings: QualityFinding[];
}

export function getQualityInfo(project: Project): QualityInfo {
  const findings: QualityFinding[] = [];
  const add = (
    severity: QualityFinding["severity"],
    label: string,
    focus: IntakeFocus,
  ) => findings.push({ id: `${severity}-${focus}-${findings.length}`, severity, label, focus });

  if (!project.name) add("blocker", "Project name is missing", "basics");
  if (!project.unit) add("blocker", "Unit is missing", "basics");
  if (!project.goal) add("blocker", "Goal is missing", "basics");
  if (!project.deliverables) {
    add("blocker", "Deliverables are missing", "basics");
  }
  if (!project.businessCase) {
    add("blocker", "Business case is missing", "basics");
  }
  if (!project.measurableBenefit) {
    add("blocker", "Measurable benefit is missing", "basics");
  }
  if (!project.startDate) add("blocker", "Start date is missing", "sponsorship");
  if (!project.targetClose) {
    add("blocker", "Target close date is missing", "sponsorship");
  }
  if (!project.sponsor) add("blocker", "Sponsor is missing", "sponsorship");
  if (project.lessonsLearned.length === 0) {
    add("blocker", "Lessons learned are missing", "lessons");
  }

  if (project.sponsorEmail) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(project.sponsorEmail)) {
      add("warning", "Sponsor email format is invalid", "sponsorship");
    }
  } else {
    add("warning", "Sponsor email is missing", "sponsorship");
  }

  if (
    project.startDate &&
    project.targetClose &&
    project.targetClose < project.startDate
  ) {
    add("blocker", "Target close is earlier than start date", "sponsorship");
  }

  if (project.milestones.length < 2) {
    add("blocker", "Add at least two major milestones", "milestones");
  }
  project.milestones.forEach((milestone, index) => {
    if (!milestone.name || !milestone.owner || !milestone.startDate || !milestone.dueDate) {
      add(
        "blocker",
        `Milestone ${index + 1} needs name, owner, and dates`,
        "milestones",
      );
    }
  });

  if (project.raciRows.length === 0) {
    add("blocker", "Add RACI activities", "raci");
  }
  project.raciRows.forEach((row) => {
    const hasResponsible = row.assignments.some((a) => a.role === "R");
    const hasAccountable = row.assignments.some((a) => a.role === "A");
    if (!hasResponsible || !hasAccountable) {
      add(
        "blocker",
        `RACI activity "${row.activity || "Unnamed"}" needs Responsible and Accountable`,
        "raci",
      );
    }
  });

  if (project.teamMembers.length === 0) {
    add("blocker", "Add team members", "team");
  }
  if (project.stakeholders.length === 0) {
    add("blocker", "Add stakeholders", "stakeholders");
  }
  if (project.raidItems.length === 0) {
    add("blocker", "Add RAID items", "raid");
  }

  if (project.projectType === "process") {
    const sipocIncomplete =
      !project.sipoc.processName ||
      project.sipoc.suppliers.length === 0 ||
      project.sipoc.inputs.length === 0 ||
      project.sipoc.processSteps.length === 0 ||
      project.sipoc.outputs.length === 0 ||
      project.sipoc.customers.length === 0;
    if (sipocIncomplete) {
      add("blocker", "Complete SIPOC", "sipoc");
    }

    const dmaicIncomplete =
      !project.dmaicSummaries.define ||
      !project.dmaicSummaries.measure ||
      !project.dmaicSummaries.analyze ||
      !project.dmaicSummaries.improve ||
      !project.dmaicSummaries.control;
    if (dmaicIncomplete) {
      add("blocker", "Complete all five DMAIC summaries", "dmaic");
    }
  }

  return {
    ready: findings.every((finding) => finding.severity !== "blocker"),
    findings,
    blockers: findings.filter((finding) => finding.severity === "blocker"),
    warnings: findings.filter((finding) => finding.severity === "warning"),
  };
}

export const generatedDocumentNames = [
  "SIPOC",
  "Project Charter",
  "RASCI",
  "Comms Plan",
  "RAID Log",
  "Stakeholder Log",
  "Materials Index",
  "Lessons Learned",
  "DMAIC",
  "LSS Checklist",
];

export function createEmptyProject(): Project {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    name: "",
    unit: "",
    projectType: "general",
    status: "draft",
    goal: "",
    deliverables: "",
    businessCase: "",
    measurableBenefit: "",
    startDate: "",
    targetClose: "",
    sponsor: "",
    sponsorEmail: "",
    sourceFiles: [],
    teamMembers: [],
    stakeholders: [],
    milestones: [],
    raciRows: [],
    raidItems: [],
    sipoc: {
      processName: "",
      suppliers: [],
      inputs: [],
      processSteps: [],
      outputs: [],
      customers: [],
    },
    dmaicSummaries: {
      define: "",
      measure: "",
      analyze: "",
      improve: "",
      control: "",
    },
    lssChecklistItems: [],
    lessonsLearned: [],
    meetingNotes: "",
    additionalInfo: "",
    documentsGenerated: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function createDemoProject(): Project {
  const now = new Date().toISOString();
  const pmId = "demo-pm-1";
  const leadId = "demo-lead-1";
  const analystId = "demo-analyst-1";

  return {
    id: "example-intake-onboarding-cycle-time",
    name: "Example Intake: Onboarding Cycle Time",
    unit: "VCOT",
    projectType: "process",
    status: "active",
    goal: "Reduce onboarding cycle time for new teams.",
    deliverables:
      "Updated onboarding workflow, checklist, and handoff guide.",
    businessCase: "Slow onboarding delays first deliverables and team capacity.",
    measurableBenefit: "Onboarding cycle time reduced from 21 to 14 days.",
    startDate: "2026-11-02",
    targetClose: "2027-02-27",
    sponsor: "Becky Petitt",
    sponsorEmail: "bpetitt@example.edu",
    sourceFiles: [],
    teamMembers: [
      {
        id: pmId,
        name: "Vanessa Haro",
        role: "Project Manager",
        tasksManaged: ["Schedule kickoff", "Track milestones"],
        tasksSupported: ["Stakeholder interviews"],
      },
      {
        id: leadId,
        name: "Frank Silva",
        role: "Process Lead",
        tasksManaged: ["Map current process"],
        tasksSupported: ["Data collection"],
      },
      {
        id: analystId,
        name: "Angela Song",
        role: "Analyst",
        tasksManaged: ["Baseline metrics"],
        tasksSupported: ["Root cause analysis"],
      },
    ],
    stakeholders: [
      {
        id: "demo-sh-1",
        name: "Shaun Travers",
        group: "Leadership",
        influence: "high",
        interest: "high",
        engagement: "supportive",
        contact: "stravers@example.edu",
        notes: "Wants weekly updates during Measure phase.",
      },
      {
        id: "demo-sh-2",
        name: "Team Leads",
        group: "Operations",
        influence: "medium",
        interest: "high",
        engagement: "neutral",
        contact: "",
        notes: "Concerned about checklist overhead.",
      },
    ],
    milestones: [
      {
        id: "demo-ms-1",
        name: "Define complete",
        owner: "Vanessa Haro",
        startDate: "2026-11-02",
        dueDate: "2026-11-20",
      },
      {
        id: "demo-ms-2",
        name: "Baseline measured",
        owner: "Angela Song",
        startDate: "2026-11-23",
        dueDate: "2026-12-18",
      },
      {
        id: "demo-ms-3",
        name: "Pilot improvements",
        owner: "Frank Silva",
        startDate: "2027-01-04",
        dueDate: "2027-02-06",
      },
    ],
    raciRows: [
      {
        id: "demo-raci-1",
        activity: "Schedule kickoff",
        assignments: [
          { teamMemberId: pmId, role: "R" },
          { teamMemberId: leadId, role: "A" },
          { teamMemberId: leadId, role: "C" },
        ],
      },
      {
        id: "demo-raci-2",
        activity: "Baseline metrics",
        assignments: [
          { teamMemberId: analystId, role: "R" },
          { teamMemberId: pmId, role: "A" },
        ],
      },
    ],
    raidItems: [
      {
        id: "demo-raid-1",
        category: "Risk",
        description: "Interview scheduling may slip during holidays.",
        owner: "Vanessa Haro",
        status: "monitoring",
        response: "Book interviews two weeks in advance.",
      },
      {
        id: "demo-raid-2",
        category: "Assumption",
        description: "Existing onboarding records are complete enough for baseline.",
        owner: "Angela Song",
        status: "open",
      },
    ],
    sipoc: {
      processName: "Team onboarding",
      suppliers: ["HR", "Hiring manager", "IT"],
      inputs: ["New hire record", "Access request", "Equipment order"],
      processSteps: [
        "Create accounts",
        "Assign buddy",
        "Complete first-week checklist",
      ],
      outputs: ["Activated accounts", "Completed onboarding checklist"],
      customers: ["New team member", "Hiring manager"],
    },
    dmaicSummaries: {
      define: "Onboarding takes 21 days on average; target is 14 days.",
      measure: "Baseline collected from 12 recent onboardings.",
      analyze: "Main delays are access requests and buddy assignment.",
      improve: "Pilot a standard access request and buddy checklist.",
      control: "Weekly onboarding dashboard with cycle-time target.",
    },
    lssChecklistItems: [
      {
        id: "demo-lss-1",
        phase: "Define",
        description: "Confirm problem aligns with business priority.",
        completionState: "complete",
      },
      {
        id: "demo-lss-2",
        phase: "Measure",
        description: "Define baseline metrics with operational definitions.",
        completionState: "complete",
      },
      {
        id: "demo-lss-3",
        phase: "Analyze",
        description: "Verify root causes with data.",
        completionState: "inProgress",
        notes: "Access request delay confirmed by timestamps.",
      },
    ],
    lessonsLearned: [
      {
        id: "demo-lesson-1",
        polarity: "positive",
        area: "Data collection",
        category: "Process",
        summary: "Timestamps gave a reliable baseline.",
        impact: "Reduced debate about the starting point.",
        recommendation: "Keep timestamp export in the standard checklist.",
      },
    ],
    meetingNotes: "Kickoff held Nov 4. Sponsors confirmed the 14-day target.",
    additionalInfo: "Example project generated by the dashboard for exploration.",
    documentsGenerated: [],
    createdAt: now,
    updatedAt: now,
  };
}
