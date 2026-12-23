export type ImageDimensions = { width: number; height: number };
export type ImageSizes = Record<string, ImageDimensions | null>;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
type Rectangle = { width: number; bookHeight: number; tilt: number; restY: number };
/** SAT separation along the smallest valid horizontal translation. Unlike AABBs,
 * this permits close contact between slanted faces without interpenetration. */
function separation(left: Rectangle, right: Rectangle, gap: number) {
  const axes = [0, left.tilt, right.tilt, left.tilt + Math.PI / 2, right.tilt + Math.PI / 2];
  return Math.min(...axes.map(angle => {
    let x = Math.cos(angle), y = Math.sin(angle);
    if (x < 0) { x = -x; y = -y; }
    if (x < .00001) return Infinity;
    const radius = (book: Rectangle) => book.width / 2 * Math.abs(Math.cos(book.tilt) * x + Math.sin(book.tilt) * y)
      + book.bookHeight / 2 * Math.abs(-Math.sin(book.tilt) * x + Math.cos(book.tilt) * y);
    return (radius(left) + radius(right) + gap - (right.restY - left.restY) * y) / x;
  }));
}
export function arrangeBooks<T extends { id: string; spineImage?: string; coverImage?: string }>(items: T[], images: ImageSizes = {}) {
  const uprightCount = Math.max(0, items.length - 3);
  const leaning = uprightCount >= 7 ? 3 : uprightCount >= 3 ? 2 : uprightCount >= 2 ? 1 : 0;
  const books: (T & Rectangle & { x: number; depth: number; half: number; stacked: boolean; restYaw: number })[] = [];
  items.slice(0, uprightCount).forEach((item, index) => {
    const spine = images[item.spineImage ?? ''];
    const cover = images[item.coverImage ?? ''];
    const ratio = cover ? cover.width / cover.height : .67;
    const bookHeight = clamp(3.55 + (.67 - ratio) * .4 + [0, -.12, .09, -.04][index % 4]!, 3.3, 3.8);
    // Thicken only standing volumes; geometry and separation share this width.
    const width = clamp(spine ? bookHeight * spine.width / spine.height : .27 + index % 3 * .035, .16, .52) * 1.2;
    const depth = bookHeight * clamp(ratio, .48, .82);
    const endIndex = index - (uprightCount - leaning);
    const tilt = endIndex >= 0 ? [.13, .25, .40][endIndex + 3 - leaning]! : 0;
    const half = (width * Math.cos(tilt) + bookHeight * Math.abs(Math.sin(tilt))) / 2;
    const restY = (bookHeight * Math.cos(tilt) + width * Math.abs(Math.sin(tilt))) / 2;
    const book = { ...item, stacked: false, restYaw: 0, x: 0, width, bookHeight, depth, tilt, restY, half };
    book.x = books.length ? Math.max(...books.map(previous => previous.x + separation(previous, book, endIndex >= 0 ? .012 : .045 + index % 3 * .012))) : half;
    books.push(book);
  });
  // Stack the final source entries without creating or duplicating editions.
  const rowRight = Math.max(0, ...books.map(book => book.x + book.half));
  const stack = items.slice(uprightCount).map((item, index) => {
    const cover = images[item.coverImage ?? ''];
    const spine = images[item.spineImage ?? ''];
    const bookHeight = 3.5 - index * .12;
    const width = clamp(spine ? bookHeight * spine.width / spine.height : .3, .16, .52);
    const depth = bookHeight * clamp(cover ? cover.width / cover.height : .67, .48, .82);
    const restYaw = [-.012, .012, -.01][index]!;
    const offset = [0, .035, -.025][index]!;
    const half = (bookHeight * Math.cos(restYaw) + depth * Math.abs(Math.sin(restYaw))) / 2;
    return { ...item, width, bookHeight, depth, restYaw, half, offset };
  });
  const stackHalf = Math.max(0, ...stack.map(book => book.half + Math.abs(book.offset)));
  let top = 0;
  stack.forEach(book => {
    books.push({ ...book, stacked: true, tilt: Math.PI / 2,
      x: rowRight + (uprightCount ? .32 : 0) + stackHalf + book.offset, restY: top + book.width / 2 });
    top += book.width;
  });
  const min = Math.min(0, ...books.map(book => book.x - book.half));
  const max = Math.max(0, ...books.map(book => book.x + book.half));
  return books.map(book => ({ ...book, x: book.x - (min + max) / 2 }));
}
