import type { Metadata } from "next";
import LegacyWorkRedirect from "../../components/LegacyWorkRedirect";

export const metadata: Metadata = {
  title: "Sectors & Industries",
  robots: { index: false, follow: true },
  alternates: { canonical: "/sectors-and-industries" },
};
export default function FormerOurWorkPage() { return <LegacyWorkRedirect />; }
