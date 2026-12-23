import { SalusArtwork } from "./salus/SalusArtwork";

export default function AboutHeritage() {
  return (
      <section className="about-heritage-spread" aria-label="Salus Roman Heritage">
        <div className="heritage-grid">
          {/* Left: Authentic Roman Goddess Salus Sculpture */}
          <div className="heritage-statue-col">
            <div className="statue-plaque-frame">
              <SalusArtwork decorative={false} eager={true} />
              <div className="statue-base-caption">
                <strong>Goddess Salus</strong>
                <span>Salus • Safety and welfare</span>
              </div>
            </div>
          </div>

          {/* Right: The Meaning of Salus & Interlocking Rings */}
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

          {/* Far Right: Vertical Architectural Label */}
          <div className="heritage-vertical-label" aria-hidden="true">
            SALUS LAW • CLARITY • PROTECTION
          </div>
        </div>
      </section>
  );
}
