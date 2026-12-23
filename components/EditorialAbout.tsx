import Image from "next/image";
import Link from "next/link";
import styles from "./about.module.css";

export default function EditorialAbout() {
  return (
    <section className={styles.preview} aria-labelledby="about-preview-heading">
      <div className={styles.previewCopy}>
        <h2 id="about-preview-heading">About <em>Salus Law</em></h2>
        <p className={styles.intro}>At Salus Law, we believe that effective legal counsel begins with understanding. We combine thoughtful legal analysis, practical guidance, and a commitment to protecting our clients&apos; interests.</p>
        <p>Our approach is built on clarity, integrity, and lasting professional relationships, helping individuals and businesses navigate legal complexities with confidence.</p>
        <Link className={styles.readMore} href="/about">Read More <span aria-hidden="true">↗</span></Link>
      </div>
      <div className={styles.imageFrame}>
        <Image src="/images/about-sepia-consultation.png" alt="Sepia legal contract consultation" width={1024} height={1536} sizes="(max-width: 760px) 100vw, 50vw" />
      </div>
    </section>
  );
}
