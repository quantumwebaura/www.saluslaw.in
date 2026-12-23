"use client";
import { useEffect, useState } from "react";
import { bookImageBounds } from "./book-image-bounds";
import type { ImageSizes } from "./book-layout";
/** Decode natural dimensions; stale URL results cannot overwrite the current layout. */
export function useBookDimensions(items: { spineImage?: string; coverImage?: string }[]) {
  const key = JSON.stringify([...new Set(items.flatMap(item => [item.spineImage, item.coverImage]).filter(Boolean))]);
  const [result, setResult] = useState<{ key: string; sizes: ImageSizes }>();
  useEffect(() => {
    let active = true;
    const urls = JSON.parse(key) as string[];
    void Promise.all(urls.map(url => new Promise<[string, ImageSizes[string]]>(resolve => {
      const image = new Image();
      image.onload = () => resolve([url, bookImageBounds(image, image.naturalWidth, image.naturalHeight)]);
      image.onerror = () => resolve([url, null]);
      image.src = url;
    }))).then(entries => { if (active) setResult({ key, sizes: Object.fromEntries(entries) }); });
    return () => { active = false; };
  }, [key]);
  return result?.key === key ? result.sizes : undefined;
}
