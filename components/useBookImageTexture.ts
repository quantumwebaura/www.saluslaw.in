"use client";
import { useEffect, useState } from "react";
import { useThree } from "@react-three/fiber";
import { bookImageBounds, bookImageBacking } from "./book-image-bounds";
import * as THREE from "three";

type ImageEntry = { refs: number; promise: Promise<ImageBitmap | null> };
const images = new Map<string, ImageEntry>();

// Cache decoded sources, never mutable GPU textures. Each face owns its fitted map.
function acquire(url: string) {
  let entry = images.get(url);
  if (!entry) {
    const promise = fetch(url).then(async response => {
      if (!response.ok) return null;
      const blob = await response.blob();
      return createImageBitmap(blob, { imageOrientation: "from-image" });
    }).catch(() => null);
    entry = { refs: 0, promise };
    images.set(url, entry);
  }
  entry.refs++;
  const owned = entry;
  return { promise: owned.promise, release() {
    owned.refs--;
    queueMicrotask(() => {
      if (owned.refs !== 0 || images.get(url) !== owned) return;
      images.delete(url);
      void owned.promise.then(image => image?.close());
    });
  } };
}

export function useBookImageTexture(url: string | undefined, aspect: number, color: string, fit: "contain" | "cover" | "contain-backed" = "contain") {
  const { gl, invalidate } = useThree();
  const key = JSON.stringify([url, aspect, color, fit]);
  const [result, setResult] = useState<{ key: string; texture: THREE.CanvasTexture | null }>();
  useEffect(() => {
    if (!url) return;
    let active = true;
    let texture: THREE.CanvasTexture | null = null;
    const source = acquire(url);
    void source.promise.then(image => {
      if (!active) return;
      if (image) {
        const canvas = document.createElement("canvas");
        const bounds = bookImageBounds(image, image.width, image.height);
        // Match the fitted source's texel density without enlarging low-res art.
        // Cover crops and contain padding retain their existing aspect and mapping.
        const sourceHeight = (fit === "cover" ? Math.min : Math.max)(bounds.height, bounds.width / aspect);
        const maxEdge = Math.min(4096, gl.capabilities.maxTextureSize);
        // At most 4M base texels (~21 MiB including RGBA mipmaps) per face.
        const height = Math.min(sourceHeight, maxEdge, maxEdge / aspect, Math.sqrt(4 * 1024 * 1024 / aspect));
        canvas.height = Math.max(1, Math.floor(height));
        canvas.width = Math.max(1, Math.floor(height * aspect));
        const context = canvas.getContext("2d");
        if (context) {
          context.imageSmoothingEnabled = true;
          context.imageSmoothingQuality = "high";
          // Wider standing spines retain the complete artwork and extend its cloth color.
          context.fillStyle = fit === "contain" ? color : bookImageBacking(image, bounds, color);
          context.fillRect(0, 0, canvas.width, canvas.height);
          const scale = (fit === "cover" ? Math.max : Math.min)(canvas.width / bounds.width, canvas.height / bounds.height);
          const width = bounds.width * scale, height = bounds.height * scale;
          if (fit === "contain-backed" && height < canvas.height) {
            // Keep the original artwork uniformly fitted. Extend only the
            // leather at the head/tail into letterboxing, rather than leaving
            // flat black rectangles above and below the photographed binding.
            const x = (canvas.width - width) / 2;
            const padding = (canvas.height - height) / 2;
            const inset = Math.max(1, Math.floor(bounds.height * .02));
            context.drawImage(image, bounds.x, bounds.y + inset, bounds.width, 1,
              x, 0, width, padding);
            context.drawImage(image, bounds.x, bounds.y + bounds.height - inset - 1, bounds.width, 1,
              x, padding + height, width, padding);
          }
          context.drawImage(image, bounds.x, bounds.y, bounds.width, bounds.height, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
          texture = new THREE.CanvasTexture(canvas);
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.anisotropy = Math.min(16, gl.capabilities.getMaxAnisotropy());
          texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
          texture.repeat.set(1, 1); texture.offset.set(0, 0); texture.rotation = 0;
          texture.minFilter = THREE.LinearMipmapLinearFilter; texture.magFilter = THREE.LinearFilter;
          texture.generateMipmaps = true;
          texture.name = url;
        }
      }
      setResult({ key, texture });
      invalidate();
    });
    return () => { active = false; texture?.dispose(); source.release(); };
  }, [url, aspect, color, fit, key, gl, invalidate]);
  return {
    texture: result?.key === key ? result.texture : null,
    pending: !!url && result?.key !== key,
  };
}
