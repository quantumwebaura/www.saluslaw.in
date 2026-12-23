import Link from "next/link";
import { practiceDirectory } from "../app/practice-directory";
import styles from "./PracticeCards.module.css";
import sectors from "../data/sectors.json";

export default function PracticeInteractiveGallery({ content = "practice" }: { content?: "practice" | "sectors" }) {
  const entries = content === "sectors"
    ? sectors.map(sector => ({ ...sector, draft: true }))
    : practiceDirectory.map(practice => ({ ...practice, draft: false }));
  return (
    <div className={`${styles.grid} ${content === "sectors" ? styles.sectorsGrid : ""}`} aria-label={content === "sectors" ? "Sectors & Industries" : "Practice areas"}>
      {entries.map((practice, index) => (
        <Link className={styles.card} href={content === "sectors" ? "/contact" : `/practice-areas/${practice.slug}`} id={content === "sectors" ? practice.id : `practice-${practice.slug}`} key={practice.slug} aria-labelledby={`practice-title-${practice.id}`}>
          <span className={styles.number} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
          <h3 className={styles.title} id={`practice-title-${practice.id}`}>{practice.title}</h3>
          <p className={styles.description}>{practice.description}</p>
          {/* {practice.draft && <span className="form-note">Draft / Client approval pending</span>} */}
          <span className={styles.action}>{content === "sectors" ? "Contact SALUS LAW" : "Explore Practice"}
            <svg className={styles.arrow} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14" stroke="currentColor" strokeWidth="1.25" /></svg>
          </span>
        </Link>
      ))}
    </div>
  );
}
