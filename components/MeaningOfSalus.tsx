"use client";

import MultiViewSculpture from "./MultiViewSculpture";
import { salusStatueViews } from "../data/salus-statue-views";
import styles from "./MeaningOfSalus.module.css";

export default function MeaningOfSalus() {
  return <section className={styles.meaning} aria-label="Salus Roman Heritage">
    <div className={styles.layout}>
      <div className="heritage-narrative-col">
            <div className="heritage-header">
              {/* <span className="heritage-kicker">OUR NAME</span> */}
              <h3 className="heritage-title">
                The Meaning of Salus
              </h3>
            </div>

            <p className="heritage-p-lead">
              In Roman tradition, <em>Salus</em> (Latin: <em>salus</em>, &ldquo;safety&rdquo;, &ldquo;welfare&rdquo;, &ldquo;salvation&rdquo;)
              inspires an identity built around safety, welfare, and protection.
            </p>

            <p className="heritage-p-body">
              Inspired by this heritage, the SALUS LAW identity combines the interlocking circular form
              with structured horizontal lines. The continuous ring suggests strength, unity, and a lasting
              shield of protection, while the structural lines introduce balance, order, and procedural stability.
            </p>

            {/* Architectural Identity Pills */}
            <div className="heritage-points">
              <div className="heritage-point">
                <strong>Continuous Ring</strong>
                <span>A secure framework that surrounds and safeguards</span>
              </div>
              <div className="heritage-point">
                <strong>Structural Lines</strong>
                <span>Order, stability, and disciplined legal precision</span>
              </div>
              <div className="heritage-point">
                <strong>Human Focus</strong>
                <span>Making complex matters clear and approachable</span>
              </div>
            </div>
          </div>
      <div className={styles.stage}>
        <svg className={styles.geometry} viewBox="0 0 480 600" fill="none" aria-hidden="true">
          <g data-arcs className={styles.arcs}>
            <circle cx="246" cy="285" r="201" />
            <circle cx="246" cy="285" r="214" strokeDasharray="3 7" opacity=".45" />
            <circle cx="246" cy="285" r="267" opacity=".3" />
          </g>
          <g data-lines className={styles.lines}>
            <path d="M65 0V600 M415 0V600 M240 0V600" opacity=".55" />
            <path d="M0 155H480 M0 490H480" opacity=".5" />
            <path d="M-70 380L550 22 M-70 570L550 212" />
          </g>
        </svg>
        <MultiViewSculpture className={styles.sculpture} views={salusStatueViews} />
        <span className={styles.caption}>SALUS / SAFETY &middot; WELFARE &middot; PROTECTION</span>
      </div>
    </div>
  </section>;
}