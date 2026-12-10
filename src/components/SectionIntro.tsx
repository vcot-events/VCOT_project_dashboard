interface SectionIntroProps {
  title: string;
  description: string;
}

export function SectionIntro({ title, description }: SectionIntroProps) {
  return (
    <header className="section-intro">
      <h2>{title}</h2>
      <p>{description}</p>
    </header>
  );
}
