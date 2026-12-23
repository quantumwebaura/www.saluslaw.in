import rawBooks from "./practice-books.json";

export interface PracticeBookRecord {
  id: number;
  title: string;
  actNumber: string;
  practiceArea: string;
  slug: string;
  spineImage: string;
  coverImage: string;
  pdfUrl: string;
}

/** Keep every valid edition. Different books may intentionally reuse artwork. */
export const shelfBookManifest = rawBooks
  .filter((book): book is PracticeBookRecord =>
    typeof book.id === "number" &&
    typeof book.title === "string" &&
    typeof book.actNumber === "string" &&
    typeof book.practiceArea === "string" &&
    typeof book.slug === "string" &&
    typeof book.spineImage === "string" &&
    typeof book.coverImage === "string" &&
    typeof book.pdfUrl === "string"
  )
  // Deduplicate only repeated record IDs, never shared image paths.
  .filter((book, index, books) =>
    books.findIndex((entry) => entry.id === book.id) === index
  );

const approved = new Set([
  "civil-criminal-litigation",
  "family-law",
  "company-law",
  "legal-advisory-consultancy",
]);

export const officialPracticeBooks = shelfBookManifest.filter(
  (book, index, books) =>
    approved.has(book.slug) &&
    books.findIndex((entry) => entry.slug === book.slug) === index
);
