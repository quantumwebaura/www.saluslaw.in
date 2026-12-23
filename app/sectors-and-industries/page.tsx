import type { Metadata } from "next";
import LegalLibrary from "../../components/LegalLibrary";

export const metadata: Metadata = {
  title: "Sectors & Industries",
  description: "Legal representation, advice, and consultancy for individuals, businesses, and startups. Showcase descriptions are subject to client approval.",
};

export default function SectorsAndIndustriesPage() {
  return <LegalLibrary />;
}
