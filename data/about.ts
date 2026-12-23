interface Principle {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  quote: string;
  quoteSub: string;
  description: string;
  focusArea: string;
  manifesto: string[];
}

export const principles: Principle[] = [
  {
    id: "clarity",
    num: "01",
    title: "Clarity",
    subtitle: "Plain language. Precise legal analysis.",
    quote: "Clarity in counsel.",
    quoteSub: "Confidence in decision.",
    description:
      "We cut through procedural noise and legal jargon to give you an unvarnished assessment of where you stand. Our approach is to explain the available options, their risks, and the next steps.",
    focusArea: "STRATEGIC ANALYSIS & RISK ASSESSMENT",
    manifesto: [
      "No procedural obfuscation or decorative jargon",
      "Clear explanations of options and their risks",
      "Clear timelines, milestones, and strategic costs",
    ],
  },
  {
    id: "protection",
    num: "02",
    title: "Protection",
    subtitle: "Inspired by Salus: safety and welfare.",
    quote: "Safeguard your rights.",
    quoteSub: "Preserve your future.",
    description:
      "Protection is not merely reactive defence; it is proactive vigilance. We safeguard personal rights, family stability, commercial integrity, and hard-earned reputation before conflicts escalate.",
    focusArea: "ASSET & REPUTATION PRESERVATION",
    manifesto: [
      "Proactive risk mitigation before disputes crystalize",
      "Shielding vulnerable parties and personal dignity",
      "Preserving commercial standing and generational stability",
    ],
  },
  {
    id: "practical-guidance",
    num: "03",
    title: "Practical Guidance",
    subtitle: "Real-world context over theoretical law.",
    quote: "Law in context.",
    quoteSub: "Outcomes that matter.",
    description:
      "A legal victory that creates financial ruin or emotional distress is no victory. We craft pragmatic solutions tailored to commercial realities and human circumstances.",
    focusArea: "PROPORTIONATE RESOLUTION & ACTION",
    manifesto: [
      "Solutions calibrated to real commercial consequences",
      "Prioritising durable peace over protracted conflict",
      "Actionable roadmaps designed for immediate execution",
    ],
  },
];

export const microStatements = [
  { text: "Listen carefully.", caption: "Context before conclusion" },
  { text: "Understand the whole picture.", caption: "Beyond procedural boundaries" },
  { text: "People before paperwork.", caption: "The human stake in every file" },
  { text: "Clarity in every decision.", caption: "Informed, steady counsel" },
];

