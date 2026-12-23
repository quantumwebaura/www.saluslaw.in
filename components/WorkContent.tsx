import Image from "next/image";
import type { Work } from "../data/works";

export default function WorkContent({ work }: { work: Work }) {
  return <>
    {(work.isPlaceholder || work.status === "draft") && <p className="form-note">{work.isPlaceholder ? "Demo placeholder — not a record of work handled by SALUS LAW." : "Draft — awaiting approval."}</p>}
    <span className="eyebrow">{work.category}{work.year != null ? ` / ${work.year}` : ""}</span>
    {work.image && <Image src={work.image} alt={work.title} width={960} height={640} style={{ width: "100%", height: "auto" }} />}
    <p>{work.description}</p>
    {work.approach && <><h3>Approach</h3><p>{work.approach}</p></>}
    {work.outcome && <><h3>Outcome</h3><p>{work.outcome}</p></>}
  </>;
}
