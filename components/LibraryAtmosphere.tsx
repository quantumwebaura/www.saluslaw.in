
import { SalusArtwork } from "./salus/SalusArtwork";

export default function LibraryAtmosphere() {
  return <div className="library-artifacts" aria-label="Salus on a raised stone display">
    <div className="artifact-still-life">
      <div className="artifact-statue"><SalusArtwork decorative={false}/></div>
      <div className="artifact-plinth" aria-hidden="true"/>
    </div>
    <p className="artifact-caption">SALUS — Protection &amp; Welfare<span>A marble study / The J. Paul Getty Museum</span></p>
  </div>;
}
