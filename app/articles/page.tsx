import type { Metadata } from "next";
import Image from "next/image";
import styles from "./articles.module.css";

export const metadata: Metadata = {
  title: "Articles",
  description: "Articles and perspectives from SALUS LAW.",
};

export default function ArticlesPage() {
  return (
    <main className={styles.page} aria-labelledby="articles-title">
      <header className={styles.header}>
        <h1 id="articles-title">Articles</h1>
      </header>
      <section className={styles.content} aria-label="Articles">
        <Image
          className={styles.comingSoon}
          src="/images/articles-coming-soon.png"
          alt="Coming Soon — SALUS LAW"
          width={1908}
          height={824}
          priority
        />
      </section>
    </main>
  );
}
