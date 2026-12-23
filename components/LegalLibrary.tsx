import Link from "next/link";
import PracticeInteractiveGallery from "./PracticeInteractiveGallery";
import styles from "./sectors.module.css";

export default function LegalLibrary({ embedded = false }: { embedded?: boolean }) {
  const collection = <section className="salus-practice" id="sectors-and-industries" aria-labelledby="sectors-heading">
    <div className={styles.heading}>
      <div>{embedded ? <h2 id="sectors-heading">Sectors &amp; <em>Industries</em></h2> : <h1 id="sectors-heading">Sectors &amp; <em>Industries</em></h1>}</div>
      <p>Legal representation, advice, and consultancy for individuals, businesses, and startups.</p>
    </div>
    {/* <p className={`form-note ${styles.note}`}>Draft showcase copy. Descriptions are subject to client approval.</p> */}
    <PracticeInteractiveGallery content="sectors" />
    {/* {embedded && <Link className="text-link" href="/sectors-and-industries">Explore Sectors &amp; Industries &#8599;</Link>} */}
  </section>;
  return embedded ? collection : <main className="page-shell">{collection}</main>;
}
