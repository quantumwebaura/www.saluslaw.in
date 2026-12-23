"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { BOOK_OPEN_DURATION, BOOK_CLOSE_DURATION, BOOK_DIALOG_CLOSE_DURATION, BOOK_COVER_OPEN_ANGLE, bookEase } from "./book-motion";

interface HardcoverBodyProps {
  width: number; height: number; depth: number; color: string;
  spine: THREE.Texture | null; paper: THREE.Texture | null;
  coverMaterial: RefObject<THREE.MeshStandardMaterial | null>;
  opening: boolean; selected: boolean; reducedMotion: boolean;
  closing?: boolean;
  onOpened?: () => void; onClosed?: () => void;
}

/** Artwork fitting and mesh dimensions share the same flat-face measurements. */
export function hardcoverArtworkSize(width: number, height: number, depth: number) {
  const boardBevel = Math.min(.004, Math.min(.035, width * .12) * .2);
  const bindingBevel = Math.min(.008, width * .04);
  return {
    spine: { width: width - 2 * (bindingBevel + .001), height: height - 2 * (bindingBevel + .001) },
    cover: { width: depth - 2 * (boardBevel + .001), height: height - 2 * (boardBevel + .001) },
  };
}

/** Rigid boards, a separate page block and a vertical spine hinge. Artwork uses flat UV planes. */
export default function HardcoverBody({ width, height, depth, color, spine, paper, coverMaterial, opening, closing = false, selected, reducedMotion, onOpened, onClosed }: HardcoverBodyProps) {
  const hinge = useRef<THREE.Group>(null);
  const transition = useRef({ started: 0, from: 0, complete: false });
  // A dark uploaded spine must not leave full-depth ivory boards behind it.
  // Sample the fitted artwork's outer edges, retaining branded fallback colors.
  const bindingColor = useMemo(() => {
    const image = spine?.image;
    if (typeof HTMLCanvasElement === "undefined" || !(image instanceof HTMLCanvasElement)) return color;
    const context = image.getContext("2d", { willReadFrequently: true });
    if (!context) return color;
    const pixels = context.getImageData(0, 0, image.width, image.height).data;
    const sampleEdges = (inset: number) => {
      const samples: { rgb: number[]; luminance: number }[] = [];
      for (let row = 1; row < 20; row++) {
        const y = Math.floor(image.height * row / 20);
        for (const x of [inset, image.width - 1 - inset]) {
          const offset = (y * image.width + x) * 4;
          const rgb = [pixels[offset]!, pixels[offset + 1]!, pixels[offset + 2]!];
          samples.push({ rgb, luminance: rgb[0]! * .2126 + rgb[1]! * .7152 + rgb[2]! * .0722 });
        }
      }
      samples.sort((a, b) => a.luminance - b.luminance);
      return samples[Math.floor(samples.length * .2)]!;
    };
    const edge = sampleEdges(1);
    const cloth = sampleEdges(Math.max(1, Math.floor(image.width * .15)));
    const neutral = (rgb: number[]) => Math.max(...rgb) - Math.min(...rgb) <= 12;
    // A photographic edge highlight is not the black binding's base colour.
    // Confirm dark, neutral cloth inside the spine before rejecting a bright
    // neutral edge; keep existing coloured bindings and ordinary dark edges.
    const edgeHighlight = edge.luminance > 64 && neutral(edge.rgb)
      && Math.max(...cloth.rgb) < 48 && neutral(cloth.rgb) && cloth.luminance < edge.luminance * .5;
    const rgb = edgeHighlight ? cloth.rgb : edge.rgb;
    return "#" + rgb.map(channel => channel.toString(16).padStart(2, "0")).join("");
  }, [spine, color]);
  // All dimensions stay in the same local book coordinates, including the hinge.
  // Artwork must fit the flat face, not the outer bounds of a bevelled solid.
  const thickness = Math.min(.035, width * .12);
  const boardBevel = Math.min(.004, thickness * .2);
  const bindingBevel = Math.min(.008, width * .04);
  const bindingDepth = .055;
  const artwork = hardcoverArtworkSize(width, height, depth);
  const board = useMemo(() => new RoundedBoxGeometry(thickness, height, depth, 2, boardBevel), [height, depth, thickness, boardBevel]);
  // Butt the binding against the boards. Full-width binding intersected both
  // boards, leaving coplanar top/bottom surfaces that flickered at the joint.
  const binding = useMemo(() => new RoundedBoxGeometry(width - 2 * thickness, height, bindingDepth, 2, bindingBevel), [width, height, thickness, bindingBevel]);
  // Keep actual paper edges, with cover overhang on the head, tail and fore-edge.
  const pageWidth = width - 2 * thickness - .012;
  const pageHeight = height - .12;
  const pageDepth = depth - .16;
  const pages = useMemo(() => new RoundedBoxGeometry(pageWidth, pageHeight, pageDepth, 2, Math.min(.006, pageWidth * .08)), [pageWidth, pageHeight, pageDepth]);
  useEffect(() => () => board.dispose(), [board]);
  useEffect(() => () => binding.dispose(), [binding]);
  useEffect(() => () => pages.dispose(), [pages]);
  useLayoutEffect(() => {
    transition.current = { started: performance.now(), from: hinge.current?.rotation.y ?? 0, complete: false };
  }, [opening, closing]);
  useFrame(({ invalidate }) => {
    // The parent swaps cover maps during flight; restore the matching cloth
    // color after the map is removed rather than its old palette seed.
    if (coverMaterial.current && !coverMaterial.current.map) coverMaterial.current.color.set(bindingColor);
    if (!hinge.current) return;
    // Opening belongs to the selected volume, not every book on the shelf.
    const target = selected && opening ? BOOK_COVER_OPEN_ANGLE : 0;
    // Let the existing details fade away before the cover starts closing.
    const delay = closing ? BOOK_DIALOG_CLOSE_DURATION : 0;
    const duration = opening ? BOOK_OPEN_DURATION : BOOK_CLOSE_DURATION * Math.abs(transition.current.from / BOOK_COVER_OPEN_ANGLE);
    const elapsed = performance.now() - transition.current.started - delay;
    const t = reducedMotion ? 1 : elapsed < 0 ? 0 : duration === 0 ? 1 : Math.min(1, elapsed / duration);
    hinge.current.rotation.y = THREE.MathUtils.lerp(transition.current.from, target, bookEase(t));
    if (t < 1) invalidate();
    else if (!transition.current.complete) {
      transition.current.complete = true;
      if (selected && opening) onOpened?.();
      if (selected && closing) onClosed?.();
    }
  });
  const frontX = (width - thickness) / 2;
  const spineZ = (depth - bindingDepth) / 2;
  // Rotate at the outer spine edge. A pivot inside the binding swept the
  // short end of the board back into the spine when the cover opened.
  const hingeZ = depth / 2;
  return <group name="hardcover-body">
    <mesh name="page-block" geometry={pages} castShadow receiveShadow={!selected} position={[0,0,-.015]}>
      <meshStandardMaterial map={paper ?? undefined} color="#e9e3d6" roughness={.95}/>
    </mesh>
    <mesh name="back-board" geometry={board} position={[-frontX,0,0]} castShadow receiveShadow={!selected}>
      <meshStandardMaterial color={bindingColor} roughness={.82}/>
    </mesh>
    <mesh name="spine-binding" geometry={binding} position={[0,0,spineZ]} castShadow receiveShadow={!selected}>
      <meshStandardMaterial color={bindingColor} roughness={.84}/>
    </mesh>
    <mesh name="spine-artwork" position={[0,0,depth/2 + .0005]} receiveShadow={!selected}>
      <planeGeometry args={[artwork.spine.width,artwork.spine.height]}/>
      <meshStandardMaterial map={spine ?? undefined} color={spine ? "#ffffff" : color} roughness={.8}
        onUpdate={material => { material.needsUpdate = true; }}/>
    </mesh>
    <group ref={hinge} name="front-cover-hinge" position={[frontX,0,hingeZ]}>
      <mesh name="front-board" geometry={board} position={[0,0,-hingeZ]} castShadow receiveShadow={!selected}>
        <meshStandardMaterial color={bindingColor} roughness={.8}/>
      </mesh>
      <mesh name="cover-artwork" position={[thickness/2+.0005,0,-hingeZ]} rotation={[0,Math.PI/2,0]}>
        <planeGeometry args={[artwork.cover.width,artwork.cover.height]}/>
        <meshStandardMaterial ref={coverMaterial} color={bindingColor} userData={{ bindingColor }} roughness={.8} metalness={.015}/>
      </mesh>
    </group>
  </group>;
}
