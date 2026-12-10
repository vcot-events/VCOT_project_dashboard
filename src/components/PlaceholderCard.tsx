import type { ReactNode } from "react";

interface PlaceholderCardProps {
  title: string;
  body: string;
  accent?: string;
  children?: ReactNode;
}

export function PlaceholderCard({
  title,
  body,
  accent = "blue",
  children,
}: PlaceholderCardProps) {
  return (
    <article className={`placeholder-card accent-${accent}`}>
      <h3>{title}</h3>
      <p>{body}</p>
      {children}
    </article>
  );
}
