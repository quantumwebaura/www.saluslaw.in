import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { practiceDirectory } from "../../practice-directory";

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const practice = practiceDirectory.find(entry => entry.slug === slug);
  return { title: practice?.title, description: practice?.description };
}

export function generateStaticParams() {
  return practiceDirectory.map(practice => ({ slug: practice.slug }));
}

export default async function PracticeAreaDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const practice = practiceDirectory.find(entry => entry.slug === slug);
  if (!practice) notFound();

  return (
    <main>
      <header className="page-header">
        <div className="page-header-inner">
          <Link className="detail-back" href={`/practice-areas#practice-${practice.slug}`}>&larr; Back to Practice Areas</Link>
          <span className="eyebrow">Practice Areas</span>
          <h1>{practice.title}</h1>
          <p>{practice.description}</p>
        </div>
      </header>
      <section className="detail-grid">
        <article className="detail-panel">
          <span className="eyebrow">Overview</span>
          <h2>{practice.title}</h2>
          <p>SALUS LAW is a modern legal and consulting firm built around clarity, protection, and practical guidance. A human approach helps make complex matters easier to understand.</p>
        </article>
        <aside className="detail-panel">
          <span className="eyebrow">Practice Areas</span>
          <ul>
            {practiceDirectory.filter(entry => entry.slug !== practice.slug).map(entry => (
              <li key={entry.slug}><Link className="text-link" href={`/practice-areas/${entry.slug}`}>{entry.title} <span aria-hidden="true">&#8599;</span></Link></li>
            ))}
          </ul>
          <div style={{ marginTop: "1.2rem" }}>
            <Link className="button" href={`/practice-areas#practice-${practice.slug}`}>All practice areas <span aria-hidden="true">&#8599;</span></Link>
          </div>
        </aside>
      </section>
    </main>
  );
}
