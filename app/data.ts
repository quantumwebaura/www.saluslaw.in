export const nav = [
  ["Home", "/"],
  ["Practice Areas", "/practice-areas"],
  ["Sectors & Industries", "/sectors-and-industries"],
  ["Articles", "/articles"],
  ["About Us", "/about"],
  ["Contact Us", "/contact"],
];

export { practiceDirectory as practiceAreas } from "./practice-directory";
import { practiceDirectory } from "./practice-directory";

export const aboutPrinciples = [
  {
    title: "Purpose",
    body: "SALUS LAW exists to help people and organisations navigate legal complexity with clarity, calm, and confidence.",
  },
  {
    title: "Approach",
    body: "The firm believes good legal advice should be practical, transparent, and rooted in the realities of the client’s situation.",
  },
  {
    title: "Representation",
    body: "Every matter is dealt with respectfully, strategically, and with a clear understanding of both legal and commercial consequences.",
  },
];

export { contactDetails } from "./contact-config";

export const practices = practiceDirectory;
export const sectors = [];
export const team = [];
export const insights = [];
