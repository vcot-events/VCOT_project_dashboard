import JSZip from "jszip";
import type { Project } from "../types";

const SPREADSHEET_NS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const WORD_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";

export type DocumentTemplateKey =
  | "charter"
  | "rasci"
  | "commsPlan"
  | "raid"
  | "stakeholdersLog"
  | "materialsIndex"
  | "lessonsLearned"
  | "sipoc"
  | "dmaic"
  | "dmaicSteps"
  | "lssChecklist";

export interface DocumentTemplate {
  key: DocumentTemplateKey;
  title: string;
  fileName: string;
  processOnly?: boolean;
  unsupported?: boolean;
  isComplete: (project: Project) => boolean;
}

const hasText = (value?: string | null) => Boolean(value && value.trim());
const listHasText = (values: string[]) => values.some(hasText);

function milestoneComplete(project: Project) {
  return (
    project.milestones.length > 0 &&
    project.milestones.every(
      (milestone) =>
        hasText(milestone.name) &&
        hasText(milestone.owner) &&
        hasText(milestone.startDate) &&
        hasText(milestone.dueDate),
    )
  );
}

function raciComplete(project: Project) {
  return (
    project.teamMembers.length > 0 &&
    project.raciRows.length > 0 &&
    project.raciRows.every(
      (row) =>
        hasText(row.activity) &&
        row.assignments.length > 0 &&
        row.assignments.some((assignment) => assignment.role === "R") &&
        row.assignments.some((assignment) => assignment.role === "A"),
    )
  );
}

function raidComplete(project: Project) {
  return (
    project.raidItems.length > 0 &&
    project.raidItems.every(
      (item) => hasText(item.description) && hasText(item.owner),
    )
  );
}

function stakeholdersComplete(project: Project) {
  return (
    project.stakeholders.length > 0 &&
    project.stakeholders.every((stakeholder) => hasText(stakeholder.name))
  );
}

function lessonsComplete(project: Project) {
  return (
    project.lessonsLearned.length > 0 &&
    project.lessonsLearned.every((lesson) => hasText(lesson.summary))
  );
}

function sipocComplete(project: Project) {
  const sipoc = project.sipoc;
  return (
    hasText(sipoc.processName) &&
    listHasText(sipoc.suppliers) &&
    listHasText(sipoc.inputs) &&
    listHasText(sipoc.processSteps) &&
    listHasText(sipoc.outputs) &&
    listHasText(sipoc.customers)
  );
}

function dmaicComplete(project: Project) {
  const summaries = project.dmaicSummaries;
  return (
    hasText(summaries.define) &&
    hasText(summaries.measure) &&
    hasText(summaries.analyze) &&
    hasText(summaries.improve) &&
    hasText(summaries.control)
  );
}

export const documentTemplates: DocumentTemplate[] = [
  {
    key: "charter",
    title: "Project Charter",
    fileName: "1. Project Charter Template.docx",
    isComplete: (project) =>
      hasText(project.name) &&
      hasText(project.goal) &&
      hasText(project.deliverables) &&
      hasText(project.sponsor) &&
      project.teamMembers.length > 0 &&
      stakeholdersComplete(project) &&
      milestoneComplete(project),
  },
  {
    key: "rasci",
    title: "RASCI",
    fileName: "2. RASCI_Template.xlsx",
    isComplete: raciComplete,
  },
  {
    key: "commsPlan",
    title: "Communications Plan",
    fileName: "3. Comms Plan Template.docx",
    isComplete: (project) =>
      hasText(project.name) &&
      hasText(project.sponsor) &&
      hasText(project.sponsorEmail) &&
      project.teamMembers.length > 0,
  },
  {
    key: "raid",
    title: "RAID",
    fileName: "4. RAID_Template.xlsx",
    isComplete: raidComplete,
  },
  {
    key: "stakeholdersLog",
    title: "Stakeholders and Outreach Log",
    fileName: "5. Stakeholders and Outreach Log.xls",
    unsupported: true,
    isComplete: stakeholdersComplete,
  },
  {
    key: "materialsIndex",
    title: "Project Materials Index",
    fileName: "6. Project Materials Index.docx",
    isComplete: (project) =>
      project.sourceFiles.length > 0 &&
      project.sourceFiles.every((file) => hasText(file.name)),
  },
  {
    key: "lessonsLearned",
    title: "Lessons Learned",
    fileName: "7. Lessons_Learned_Template.xlsx",
    isComplete: lessonsComplete,
  },
  {
    key: "sipoc",
    title: "SIPOC",
    fileName: "0. TEMPLATE_SIPOC.xlsx",
    processOnly: true,
    isComplete: sipocComplete,
  },
  {
    key: "dmaic",
    title: "DMAIC",
    fileName: "DMAIC_Template.xlsx",
    processOnly: true,
    isComplete: dmaicComplete,
  },
  {
    key: "dmaicSteps",
    title: "DMAIC Steps",
    fileName: "DMAIC STEPS_Template.xlsx",
    processOnly: true,
    isComplete: dmaicComplete,
  },
  {
    key: "lssChecklist",
    title: "LSS Project Checklist",
    fileName: "LSS_Project_Checklist_OnePage.xlsx",
    processOnly: true,
    isComplete: (project) =>
      project.lssChecklistItems.length > 0 &&
      project.lssChecklistItems.every(
        (item) => hasText(item.description) && item.completionState === "complete",
      ),
  },
];

export function availableDocumentsFor(project: Project) {
  return documentTemplates.filter(
    (template) =>
      !template.processOnly || project.projectType === "process",
  );
}

function sanitizeFileName(value: string) {
  return value.replace(/[<>:"/\\|?*]/g, "-").trim();
}

function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function dateForTemplate(value: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US");
}

async function fetchTemplate(fileName: string) {
  const response = await fetch(
    `${import.meta.env.BASE_URL}templates/${encodeURIComponent(fileName)}`,
  );
  if (!response.ok) {
    throw new Error(`Template not found: ${fileName}`);
  }
  return response.arrayBuffer();
}

async function readTemplateZip(fileName: string) {
  const buffer = await fetchTemplate(fileName);
  return JSZip.loadAsync(buffer);
}

function spreadsheetText(value: string) {
  return value;
}

function setCellInSheetXml(xml: string, cellRef: string, value: string) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xml, "application/xml");
  const cells = Array.from(doc.getElementsByTagNameNS(SPREADSHEET_NS, "c"));
  let cell = cells.find((node) => node.getAttribute("r") === cellRef);

  if (!cell) {
    const rowNumber = Number(cellRef.replace(/\D/g, ""));
    const column = cellRef.replace(/\d/g, "");
    const rows = Array.from(doc.getElementsByTagNameNS(SPREADSHEET_NS, "row"));
    const row = rows.find((node) => node.getAttribute("r") === String(rowNumber));
    if (!row) return xml;

    cell = doc.createElementNS(SPREADSHEET_NS, "c");
    cell.setAttribute("r", cellRef);
    const rowCells = Array.from(row.getElementsByTagNameNS(SPREADSHEET_NS, "c"));
    const insertBefore = rowCells.find((node) => {
      const ref = node.getAttribute("r") ?? "";
      const nextColumn = ref.replace(/\d/g, "");
      const nextRow = Number(ref.replace(/\D/g, ""));
      return nextRow === rowNumber && nextColumn > column;
    });
    row.insertBefore(cell, insertBefore ?? null);
  }

  while (cell.firstChild) {
    cell.removeChild(cell.firstChild);
  }
  cell.setAttribute("t", "inlineStr");
  const is = doc.createElementNS(SPREADSHEET_NS, "is");
  const t = doc.createElementNS(SPREADSHEET_NS, "t");
  t.setAttribute("xml:space", "preserve");
  t.textContent = spreadsheetText(value);
  is.appendChild(t);
  cell.appendChild(is);

  return new XMLSerializer().serializeToString(doc);
}

async function getSheetPath(zip: JSZip, sheetName: string) {
  const workbookXml = await zip.file("xl/workbook.xml")!.async("string");
  const relsXml = await zip.file("xl/_rels/workbook.xml.rels")!.async("string");
  const parser = new DOMParser();
  const workbook = parser.parseFromString(workbookXml, "application/xml");
  const rels = parser.parseFromString(relsXml, "application/xml");
  const sheet = Array.from(
    workbook.getElementsByTagNameNS(SPREADSHEET_NS, "sheet"),
  ).find((node) => node.getAttribute("name") === sheetName);
  if (!sheet) throw new Error(`Sheet not found: ${sheetName}`);
  const relationshipId = sheet.getAttribute("r:id");
  const relationship = Array.from(rels.getElementsByTagName("*")).find(
    (node) => node.getAttribute("Id") === relationshipId,
  );
  const target = relationship?.getAttribute("Target");
  if (!target) throw new Error(`Sheet relationship not found: ${sheetName}`);
  return target.startsWith("/") ? target.slice(1) : `xl/${target}`;
}

async function populateSpreadsheet(
  fileName: string,
  sheetName: string,
  cells: Array<[string, string]>,
) {
  const zip = await readTemplateZip(fileName);
  const sheetPath = await getSheetPath(zip, sheetName);
  const sheetFile = zip.file(sheetPath);
  if (!sheetFile) throw new Error(`Sheet file not found: ${sheetPath}`);
  let xml = await sheetFile.async("string");
  for (const [cellRef, value] of cells) {
    xml = setCellInSheetXml(xml, cellRef, value);
  }
  zip.file(sheetPath, xml);
  return zip.generateAsync({ type: "blob" });
}

function setDocxTableCell(
  doc: Document,
  tableIndex: number,
  rowIndex: number,
  cellIndex: number,
  value: string,
) {
  const tables = Array.from(doc.getElementsByTagNameNS(WORD_NS, "tbl"));
  const table = tables[tableIndex];
  if (!table) return;
  const row = table.getElementsByTagNameNS(WORD_NS, "tr")[rowIndex];
  if (!row) return;
  const cell = row.getElementsByTagNameNS(WORD_NS, "tc")[cellIndex];
  if (!cell) return;

  const paragraphs = Array.from(cell.getElementsByTagNameNS(WORD_NS, "p"));
  const paragraph = paragraphs[0];
  if (!paragraph) return;
  Array.from(paragraph.childNodes).forEach((node) => {
    if (node.nodeName !== "w:pPr") {
      paragraph.removeChild(node);
    }
  });
  if (paragraphs.length > 1) {
    paragraphs.slice(1).forEach((extra) => extra.remove());
  }
  const run = doc.createElementNS(WORD_NS, "w:r");
  const text = doc.createElementNS(WORD_NS, "w:t");
  text.setAttribute("xml:space", "preserve");
  text.textContent = value;
  run.appendChild(text);
  paragraph.appendChild(run);
}

function replaceDocxText(xml: string, replacements: Array<[string, string]>) {
  let next = xml;
  for (const [search, replace] of replacements) {
    next = next.split(search).join(replace);
  }
  return next;
}

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function populateDocx(
  fileName: string,
  mutate: (doc: Document) => void,
  textReplacements: Array<[string, string]> = [],
) {
  const zip = await readTemplateZip(fileName);
  const documentFile = zip.file("word/document.xml");
  if (!documentFile) throw new Error("word/document.xml not found");
  const xml = await documentFile.async("string");
  const parser = new DOMParser();
  const doc = parser.parseFromString(xml, "application/xml");
  mutate(doc);
  let nextXml = new XMLSerializer().serializeToString(doc);
  nextXml = replaceDocxText(
    nextXml,
    textReplacements.map(([search, replace]) => [search, escapeXml(replace)] as [string, string]),
  );
  zip.file("word/document.xml", nextXml);
  return zip.generateAsync({ type: "blob" });
}

function charterCells(project: Project) {
  const teamSummary = project.teamMembers
    .filter((member) => hasText(member.name))
    .map((member) =>
      member.role ? `${member.name} (${member.role})` : member.name,
    )
    .join("; ");

  return (doc: Document) => {
    setDocxTableCell(doc, 0, 1, 1, project.name);
    setDocxTableCell(doc, 0, 2, 1, project.goal);
    setDocxTableCell(doc, 0, 4, 0, project.sponsor);
    setDocxTableCell(doc, 0, 4, 2, teamSummary);
    setDocxTableCell(doc, 0, 5, 1, project.deliverables);
    setDocxTableCell(doc, 0, 6, 1, project.measurableBenefit);

    project.stakeholders.slice(0, 6).forEach((stakeholder, index) => {
      setDocxTableCell(doc, 0, 11 + index, 0, stakeholder.name);
      setDocxTableCell(doc, 0, 11 + index, 1, stakeholder.group ?? "");
      setDocxTableCell(doc, 0, 11 + index, 2, stakeholder.notes ?? "");
    });

    project.milestones.slice(0, 9).forEach((milestone, index) => {
      setDocxTableCell(doc, 0, 19 + index, 0, milestone.name);
      setDocxTableCell(doc, 0, 19 + index, 1, dateForTemplate(milestone.dueDate));
    });

    const risks = project.raidItems
      .filter((item) => item.category === "Risk")
      .map((item) => item.description)
      .join("; ");
    setDocxTableCell(doc, 0, 31, 1, risks);
  };
}

function commsPlanCells(project: Project) {
  const teamSummary = project.teamMembers
    .filter((member) => hasText(member.name))
    .map((member) => member.name)
    .join("; ");

  return (doc: Document) => {
    setDocxTableCell(doc, 0, 0, 0, `Project: ${project.name}`);
    setDocxTableCell(doc, 0, 0, 2, project.sponsor);
    setDocxTableCell(doc, 0, 1, 1, teamSummary);
    setDocxTableCell(doc, 1, 2, 0, project.deliverables);
  };
}

function raidCells(project: Project) {
  const cells: Array<[string, string]> = [];
  project.raidItems.slice(0, 39).forEach((item, index) => {
    const row = index + 2;
    cells.push([`A${row}`, item.category]);
    cells.push([`C${row}`, item.description]);
    cells.push([`H${row}`, item.owner]);
    cells.push([`I${row}`, item.response ?? ""]);
    cells.push([`J${row}`, item.status]);
  });
  return cells;
}

function lessonsCells(project: Project) {
  const cells: Array<[string, string]> = [];
  project.lessonsLearned.slice(0, 30).forEach((lesson, index) => {
    const row = index + 6;
    cells.push([`B${row}`, lesson.polarity]);
    cells.push([`C${row}`, lesson.area ?? ""]);
    cells.push([`D${row}`, lesson.category ?? ""]);
    cells.push([`E${row}`, lesson.summary]);
    cells.push([`F${row}`, lesson.impact ?? ""]);
    cells.push([`G${row}`, lesson.recommendation ?? ""]);
  });
  return cells;
}

function sipocCells(project: Project) {
  const cells: Array<[string, string]> = [["A1", `SIPOC: ${project.sipoc.processName}`]];
  const columns = ["A", "C", "E", "G", "I"];
  const lists = [
    project.sipoc.suppliers,
    project.sipoc.inputs,
    project.sipoc.processSteps,
    project.sipoc.outputs,
    project.sipoc.customers,
  ];

  lists.forEach((list, listIndex) => {
    list.slice(0, 18).forEach((item, itemIndex) => {
      cells.push([`${columns[listIndex]}${itemIndex + 4}`, item]);
    });
  });
  return cells;
}

function dmaicCells(project: Project) {
  const pm = project.teamMembers.find((member) =>
    /project manager|pm/i.test(member.role),
  );
  return [
    ["1. Define", [
      ["C5", project.name],
      ["C6", project.sponsor],
      ["F6", pm?.name ?? ""],
      ["C7", dateForTemplate(project.startDate)],
      ["F7", dateForTemplate(project.targetClose)],
      ["A10", project.businessCase],
      ["A13", project.goal],
      ["A16", project.dmaicSummaries.define],
    ]],
    ["2. Measure", [["A30", project.dmaicSummaries.measure]]],
    ["3. Analyze", [["A23", project.dmaicSummaries.analyze]]],
    ["4. Improve", [["A19", project.dmaicSummaries.improve]]],
    ["5. Control", [["A27", project.dmaicSummaries.control]]],
  ] as Array<[string, Array<[string, string]>]>;
}

function lssChecklistCells(project: Project) {
  const cells: Array<[string, string]> = [];
  project.lssChecklistItems.slice(0, 30).forEach((item, index) => {
    const row = index + 4;
    cells.push([`A${row}`, item.completionState === "complete" ? "x" : ""]);
    cells.push([`C${row}`, item.description]);
  });
  return cells;
}

export async function generateProjectDocument(
  project: Project,
  template: DocumentTemplate,
) {
  if (template.unsupported) {
    throw new Error(
      "The legacy .xls template cannot be reliably populated in-browser while preserving its original layout.",
    );
  }

  let blob: Blob;
  switch (template.key) {
    case "charter":
      blob = await populateDocx(template.fileName, charterCells(project));
      break;
    case "commsPlan":
      blob = await populateDocx(template.fileName, commsPlanCells(project));
      break;
    case "materialsIndex":
      blob = await populateDocx(
        template.fileName,
        () => undefined,
        [
          ["[PROJECT NAME]", project.name],
          ["[LINKED DOCUMENT]", project.sourceFiles[0]?.name ?? ""],
        ],
      );
      break;
    case "rasci": {
      const cells: Array<[string, string]> = [];
      Array.from({ length: 7 }, (_, index) => {
        const member = project.teamMembers[index];
        cells.push([`${String.fromCharCode(67 + index)}1`, member?.name ?? ""]);
      });
      project.raciRows.slice(0, 81).forEach((row, rowIndex) => {
        const rowNumber = rowIndex + 2;
        cells.push([`B${rowNumber}`, row.activity]);
        row.assignments.forEach((assignment) => {
          const memberIndex = project.teamMembers.findIndex(
            (member) => member.id === assignment.teamMemberId,
          );
          if (memberIndex >= 0 && memberIndex < 7) {
            cells.push([
              `${String.fromCharCode(67 + memberIndex)}${rowNumber}`,
              assignment.role,
            ]);
          }
        });
      });
      blob = await populateSpreadsheet(template.fileName, "RACI", cells);
      break;
    }
    case "raid":
      blob = await populateSpreadsheet(template.fileName, "Sheet1", raidCells(project));
      break;
    case "lessonsLearned":
      blob = await populateSpreadsheet(
        template.fileName,
        "Lessons Learned",
        [["F3", project.name], ...lessonsCells(project)],
      );
      break;
    case "sipoc":
      blob = await populateSpreadsheet(template.fileName, "Template", sipocCells(project));
      break;
    case "dmaic":
    case "dmaicSteps": {
      const zip = await readTemplateZip(template.fileName);
      for (const [sheetName, cells] of dmaicCells(project)) {
        const sheetPath = await getSheetPath(zip, sheetName);
        const sheetFile = zip.file(sheetPath);
        if (!sheetFile) continue;
        let xml = await sheetFile.async("string");
        for (const [cellRef, value] of cells) {
          xml = setCellInSheetXml(xml, cellRef, value);
        }
        zip.file(sheetPath, xml);
      }
      blob = await zip.generateAsync({ type: "blob" });
      break;
    }
    case "lssChecklist":
      blob = await populateSpreadsheet(
        template.fileName,
        "LSS Project Checklist",
        lssChecklistCells(project),
      );
      break;
    default:
      throw new Error("Unsupported document template");
  }

  const extension = template.fileName.split(".").pop() ?? "bin";
  const fileName = `${sanitizeFileName(project.name)} - ${sanitizeFileName(template.title)}.${extension}`;
  downloadBlob(blob, fileName);
  return fileName;
}
