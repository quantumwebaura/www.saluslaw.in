import ContactForm from "./ContactForm";
import styles from "./contact-content.module.css";

export default function ContactContent() {
  const careersEmail = ""; // Add the verified official careers address when provided.
  return <section className={`contact-page ${styles.layout}`}>
    <aside className={styles.careers}>
      <span className="eyebrow">CAREERS AT SALUS LAW</span>
      <h2>Join Us as an <em>Intern</em></h2>
      <p>Begin your professional journey with Salus Law. We welcome aspiring legal professionals who are eager to learn, develop practical skills, and gain exposure to the legal profession.</p>
      <p>If you are passionate about law, research, and professional growth, we invite you to express your interest in an internship with us.</p>
      <div className={styles.action}>
        <h3>Send Us Your Resume</h3>
        <p>Interested in beginning your legal career with Salus Law? Send your resume to the email address below, along with a brief introduction about yourself.</p>
        <div className={styles.emailContact}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1"/><path d="m3 6 9 7 9-7"/></svg>
          {careersEmail ? <a className={styles.email} href={`mailto:${careersEmail}`}>{careersEmail}</a> : <span className={styles.placeholder}>Official careers email address &mdash; to be provided</span>}
        </div>
      </div>
    </aside>
    <div className={`form-card ${styles.form}`}>
      <h2>We&apos;re Here to <em>Listen</em></h2>
      <ContactForm />
      <p className="form-note">An inquiry does not itself establish an advocate-client relationship. Acceptance of a matter requires separate review and confirmation.</p>
    </div>
  </section>;
}
