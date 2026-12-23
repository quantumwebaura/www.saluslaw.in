import SalusHero from "../components/salus/SalusHero";
import EditorialAbout from "../components/EditorialAbout";
import LegalLibrary from "../components/LegalLibrary";
import PracticeIndex from "../components/PracticeIndex";
import styles from "./approach.module.css";
import homeStyles from "./home.module.css";
export default function Home(){return <main className="page-shell">
 <SalusHero />
 <hr className={homeStyles.divider} />
 <section className={styles.section} aria-labelledby="approach-heading">
  <div className={styles.panel}>
   <header className={styles.header}>
    <h2 id="approach-heading" className={styles.heading}>Our <em>Approach</em></h2>
   </header>
   <div className={styles.cards}>
    {[
     ['Listen & Understand', 'We begin by listening carefully to your concerns, understanding your objectives, and evaluating the circumstances surrounding your matter. This allows us to develop a clear understanding of your legal needs and priorities.'],
     ['Assess & Clarify', 'We undertake a thorough assessment of the relevant facts, legal considerations, and potential challenges. Our focus is on providing clear, practical advice that enables you to understand your options and make informed decisions.'],
     ['Guide & Represent', 'We provide strategic legal guidance and dedicated representation tailored to your circumstances. With a commitment to professionalism, diligence, and integrity, we work towards protecting your interests and achieving appropriate legal outcomes.'],
    ].map(([title, body], index) => (
     <article key={title} className={styles.card}>
      <div className={styles.cardTop}>
       <span className={styles.number}>0{index + 1}</span>
       <svg className={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        {index === 0 ? <>
         <path d="M7 9a6 6 0 0 1 12 0c0 3-2 4.5-4 6l-1 3a3 3 0 0 1-6-1" />
         <path d="M10 9a3 3 0 0 1 6 0c0 2-2 2-3 4M4 8a10 10 0 0 0 0 5" />
        </> : index === 1 ? <>
         <path d="M12 3v17M8 21h8M4 7l8-2 8 2M4 7l-3 7h6L4 7Zm16 0-3 7h6l-3-7Z" />
         <path d="M1 14a3 3 0 0 0 6 0m10 0a3 3 0 0 0 6 0" />
        </> : <>
         <path d="m3 8 9-5 9 5H3ZM5 11v7m5-7v7m4-7v7m5-7v7M3 21h18M4 18h16" />
        </>}
       </svg>
      </div>
      <div className={styles.cardCopy}>
       <h3>{title}</h3>
       <p>{body}</p>
      </div>
     </article>
    ))}
   </div>
  </div>
 </section>
 <hr className={homeStyles.divider} />
 <EditorialAbout />
 <hr className={homeStyles.divider} />
 <PracticeIndex />
 <hr className={homeStyles.divider} />
 <LegalLibrary embedded />
 </main>}