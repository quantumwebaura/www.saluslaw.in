import type { SculptureView } from "../components/MultiViewSculpture";

/** Enable only after genuine, aligned viewpoint assets have been supplied.
 * See docs/salus-statue-views.md. Empty means retain the existing front image.
 */
export const salusStatueViews: readonly SculptureView[] = [];

// Replace the empty array above with this sequence once all three files exist:
// [
//   { src: "/images/salus/salus-center.png", angle: 0 },
//   { src: "/images/salus/salus-left.png", angle: -30 },
//   { src: "/images/salus/salus-center.png", angle: 0 },
//   { src: "/images/salus/salus-right.png", angle: 30 },
//   { src: "/images/salus/salus-center.png", angle: 0 },
// ]