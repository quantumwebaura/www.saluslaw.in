import type { Metadata } from "next";
import PracticeLibrary from "../../components/PracticeLibrary";

export const metadata: Metadata = {
  title: "Practice Areas | SALUS LAW",
  description:
    "Explore SALUS LAW's practice areas: Civil & Criminal Litigation, Family Law, Company Law, and Legal Advice & Consultancy.",
};

export default function PracticeAreasPage() {
  return (
    <main className="page-shell practice-areas-page">
      <PracticeLibrary embedded headingLevel={1} />

    </main>
  );
}
