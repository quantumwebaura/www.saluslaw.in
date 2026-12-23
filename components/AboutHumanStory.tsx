import Image from "next/image";
import { principles, microStatements } from "../data/about";
import MeaningOfSalus from "./MeaningOfSalus";
import AboutReveal from "./AboutReveal";
import styles from "./about-editorial.module.css";

const values = [
  { title: "Integrity", body: "We uphold honesty, transparency, and professional responsibility in every engagement.", notes: [microStatements[3]], principle: principles[0] },
  { title: "Client Commitment", body: "We listen carefully, understand individual priorities, and provide considered legal guidance.", notes: [microStatements[0], microStatements[1]], principle: principles[2] },
  { title: "Excellence", body: "We approach every matter with diligence, precision, and a commitment to continuous improvement.", notes: [], principle: null },
  { title: "Justice for All", body: "We believe in respectful, fair, and accessible legal guidance.", notes: [microStatements[2]], principle: principles[1] },
];

function ValueIcon({ index }: { index: number }) {
  return <svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {index === 0 && <><path d="M16 3 26 7v8c0 7-10 13-10 13S6 22 6 15V7Z"/><path d="m11 15 4 4 7-8"/></>}
    {index === 1 && <><path d="m3 13 6-6 7 3 7-3 6 6-5 10-8 5-8-5Z"/><path d="m9 7 7 3-5 6 3 3 6-5 7 5M8 23l4-4m1 7 4-4m1 5 4-4"/></>}
    {index === 2 && <><path d="m16 3 4 8 9 1-7 7 2 10-8-5-8 5 2-10-7-7 9-1Z"/><path d="m13 16 2 2 5-6"/></>}
    {index === 3 && <><path d="M16 4v23M7 28h18M5 10h22M8 10l-5 10h10Zm16 0-5 10h10Z"/><circle cx="16" cy="6" r="2"/></>}
  </svg>;
}
function Value({ value, index }: { value: typeof values[number]; index: number }) {
  return <article className={styles.value} data-about-reveal data-delay={index % 2 * 100}>
    <div className={styles.valueMeta}><ValueIcon index={index}/><span>{String(index + 1).padStart(2, "0")}</span></div>
    <h3>{value.title}</h3><p>{value.body}</p>
    {(value.notes.length > 0 || value.principle) && <details className={styles.details}>
      <summary>In practice <span aria-hidden="true">+</span><span className={styles.srOnly}>: {value.title}</span></summary>
      {value.notes.map(note => <p className={styles.note} key={note.text}><strong>{note.text}</strong><span>{note.caption}</span></p>)}
      {value.principle && <div className={styles.principle}>
        <h4>{value.principle.title}</h4><p>{value.principle.subtitle}</p>
        <blockquote>{value.principle.quote} <em>{value.principle.quoteSub}</em></blockquote>
        <p>{value.principle.description}</p><span className={styles.focus}>{value.principle.focusArea}</span>
        <ul>{value.principle.manifesto.map(item => <li key={item}>{item}</li>)}</ul>
      </div>}
    </details>}
  </article>;
}
export default function AboutHumanStory() {
  return <AboutReveal>
    <section className={styles.hero} aria-labelledby="about-statement">
      <div className={styles.heroCopy} data-about-reveal>
        <span className={`eyebrow ${styles.label}`}>ABOUT SALUS LAW</span>
        <h1 id="about-statement">Upholding Justice. Shaping <em>Legal Excellence.</em></h1>
        <p>Thoughtful legal counsel, guided by integrity, clarity, and a commitment to our clients.</p>
      </div>
      <div className={styles.heroImage} data-about-reveal>
        <Image src="/images/about-banner-golden-scales.png" alt="Golden scales in a sunlit law library" fill sizes="(max-width: 760px) 100vw, 88vw" preload />
      </div>
    </section>
    <section className={styles.philosophy} aria-labelledby="philosophy-heading">
      <div data-about-reveal><span className={`eyebrow ${styles.label}`}>OUR PHILOSOPHY</span><h2 id="philosophy-heading">Guided by <em>Principle.</em></h2></div>
      <div className={styles.philosophyCopy} data-about-reveal data-delay="100">
        <p>At Salus Law, we believe legal representation begins with understanding. Every matter deserves thoughtful attention, clear communication, and an approach shaped around the client&apos;s objectives.</p>
        <p>We combine careful legal analysis with practical guidance, helping individuals and businesses navigate complex decisions with confidence.</p>
        <p>Our commitment is to build relationships grounded in trust, professional responsibility, and consistent attention to detail.</p>
      </div>
    </section>
    <section className={styles.values} aria-labelledby="values-heading">
      <header className={styles.valuesHeader} data-about-reveal><span className={`eyebrow ${styles.label}`}>OUR VALUES</span><h2 id="values-heading">What We <em>Stand For</em></h2><p>Our values shape the way we think, advise, and approach every matter.</p></header>
      <div className={styles.valuesComposition}>
        <div className={styles.valuesColumn}>{values.slice(0,2).map((value,index)=><Value key={value.title} value={value} index={index}/>)}</div>
        <figure className={styles.justiceImage} data-about-reveal><Image src="/images/about-justice-scales.png" alt="Golden justice scales beneath the words Clarity, Integrity, Justice" width={1358} height={1159} sizes="(max-width: 760px) 90vw, 32vw" /></figure>
        <div className={styles.valuesColumn}>{values.slice(2).map((value,index)=><Value key={value.title} value={value} index={index+2}/>)}</div>
      </div>
    </section>
    <div className={styles.heritage} data-about-reveal><MeaningOfSalus /></div>
  </AboutReveal>;
}
