import { useState } from "react";
import { SectionIntro } from "./SectionIntro";
import type { Project } from "../types";
import {
  availableDocumentsFor,
  generateProjectDocument,
} from "../utils/projectDocuments";

interface DocumentsSectionProps {
  project: Project;
  onBack: () => void;
}

export function DocumentsSection({ project, onBack }: DocumentsSectionProps) {
  const documents = availableDocumentsFor(project);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDownload = async (key: string) => {
    const template = documents.find((item) => item.key === key);
    if (!template) return;
    setBusyKey(key);
    setError(null);
    try {
      await generateProjectDocument(project, template);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Download failed.");
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <section>
      <button type="button" className="back-button" onClick={onBack}>
        Back to project
      </button>
      <SectionIntro
        title="Project Documents"
        description={`Populated downloads for ${project.name}.`}
      />
      {error && <p className="inline-error">{error}</p>}
      <div className="card-grid">
        {documents.map((template) => {
          const extension = template.fileName.split(".").pop()?.toUpperCase() ?? "";
          const complete = template.isComplete(project);
          return (
            <article
              key={template.key}
              className={`document-card ${complete ? "complete" : "incomplete"}`}
            >
              <h3>{template.title}</h3>
              <p className="document-meta">{extension}</p>
              <button
                type="button"
                disabled={template.unsupported || busyKey === template.key}
                title={
                  template.unsupported
                    ? "Legacy .xls cannot be reliably populated in-browser while preserving the original template."
                    : undefined
                }
                onClick={() => handleDownload(template.key)}
              >
                {busyKey === template.key ? "Preparing..." : "Download"}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
