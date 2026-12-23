export const BOOK_ENTER_DURATION = 1360;
export const BOOK_PREVIEW_DURATION = 160;
export const BOOK_OPEN_DURATION = 760;
export const BOOK_CLOSE_DURATION = 640;
export const BOOK_DIALOG_CLOSE_DURATION = 120;
export const BOOK_RETURN_HOLD = BOOK_CLOSE_DURATION;
export const BOOK_EXIT_DURATION = BOOK_ENTER_DURATION;
export const BOOK_COVER_OPEN_ANGLE = -.95;

/** Zero velocity and acceleration at both ends: no snap between motion stages. */
export function bookEase(progress: number) {
  const t = Math.min(1, Math.max(0, progress));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export function bookStage(progress: number, start: number, end: number) {
  return bookEase((progress - start) / (end - start));
}
