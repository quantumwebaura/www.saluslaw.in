import type { Metadata } from "next";
import styles from "../../components/contact-content.module.css";
import ContactContent from "../../components/ContactContent";
export const metadata: Metadata = { title: "Contact Us", description: "Contact SALUS LAW or express your interest in an internship." };
export default function ContactPage() {
  return <main>
    <header className={`page-header contact-page-header ${styles.hero}`}><div className="page-header-inner"><span className="eyebrow">05 / Contact Us</span><h1>Your Matter, <em>Our Attention</em></h1><p>Tell us about your legal inquiry.</p></div></header>
    <ContactContent />
  </main>;
}
