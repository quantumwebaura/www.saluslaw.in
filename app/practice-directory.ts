import practiceBooks from "../data/practice-books.json";

export interface PracticeDirectoryEntry {
  id: string;
  slug: string;
  title: string;
  label: string;
  description: string;
  teaser: string;
}

// Approved descriptions remain separate from the editable book artwork manifest.
const copy: Record<string, { description: string; teaser: string }> = {
  "civil-criminal-litigation": {
    description: "Legal representation in civil and criminal litigation, with clarity, protection, and practical guidance.",
    teaser: "Clarity, protection, and practical guidance in civil and criminal litigation.",
  },
  "family-law": {
    description: "A human approach to family law, making complex legal matters easier to understand.",
    teaser: "An approachable, human perspective on family law.",
  },
  "company-law": {
    description: "Clear, practical legal guidance in company law, with a professional and approachable perspective.",
    teaser: "Clear and practical guidance in company law.",
  },
  "legal-advisory-consultancy": {
    description: "Legal advice and consultancy that helps make complex matters clearer and supports informed decisions.",
    teaser: "Approachable legal advice and practical guidance.",
  },
};

export const practiceDirectory: PracticeDirectoryEntry[] = practiceBooks.map(book => ({
  id: book.slug, slug: book.slug, title: book.title, label: book.title,
  description: copy[book.slug]?.description ?? "",
  teaser: copy[book.slug]?.teaser ?? "",
}));
