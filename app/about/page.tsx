import type { Metadata } from "next";
import AboutHumanStory from "../../components/AboutHumanStory";

export const metadata: Metadata = {
  title: "About Us | SALUS LAW",
  description:
    "Learn about SALUS LAW's philosophy, human-centered approach, and commitment to clarity, protection, and practical guidance.",
};

export default function AboutPage() {
  return (
    <main className="page-shell">

      <AboutHumanStory />

    </main>
  );
}
