import type { Metadata } from "next";
import { works } from "../../../data/works";
import LegacyWorkRedirect from "../../../components/LegacyWorkRedirect";

export const dynamicParams = false;
export const metadata: Metadata = {
  title: "Sectors & Industries",
  robots: { index: false, follow: true },
  alternates: { canonical: "/sectors-and-industries" },
};
export function generateStaticParams() { return works.map(work => ({slug:work.slug})); }
export default function FormerWorkDetailPage() { return <LegacyWorkRedirect />; }
