"use client";

/* React Three Fiber camera objects are mutable Three.js scene objects. */

const cn = (...values: (string | undefined | false)[]) => values.filter(Boolean).join(" ");
import { Canvas, type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import { arrangeBooks } from "./book-layout";
import { useBookDimensions } from "./useBookDimensions";
import HardcoverBody, { hardcoverArtworkSize } from "./HardcoverBody";
import LibraryFurniture from "./LibraryFurniture";
import { useBookImageTexture } from "./useBookImageTexture";
import { BOOK_ENTER_DURATION, BOOK_EXIT_DURATION, bookEase, bookStage } from "./book-motion";
import { containBook } from "./book-framing";

export interface NewsletterBookshelfItem {
  id: string;
  slug?: string;
  title: string;
  date: string;
  subtitle?: string;
  href?: string;
  color?: string;
  foil?: string;
  interactive?: boolean;
  spineImage?: string;
  coverImage?: string;
}

export interface NewsletterBookshelfProps {
  items?: NewsletterBookshelfItem[];
  className?: string;
  height?: number | string;
  brand?: string;
  onSelect?: (item: NewsletterBookshelfItem, index: number) => void;
  closeSignal?: number;
  onReturnComplete?: () => void;
  onPreviewReady?: (item: NewsletterBookshelfItem, index: number) => void;
  interactionLocked?: boolean;
  opening?: boolean;
  closing?: boolean;
  onCoverOpened?: () => void;
  onCoverClosed?: () => void;
  selectionRequest?: { id: string; sequence: number };
}

type BookLayout = NewsletterBookshelfItem & {
  x: number;
  width: number;
  bookHeight: number;
  depth: number;
  motif: number;
  tilt: number;
  restY: number;
  half: number;
  restYaw?: number;
  stacked?: boolean;
  color: string;
  foil: string;
};

const PALETTE = ["#34211B", "#DCD8CF", "#1E1E1E"];
const defaultNewsletterBooks: NewsletterBookshelfItem[] = [];

function hash(input: string) {
  let value = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    value ^= input.charCodeAt(index);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}

function seeded(seed: number) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let next = value;
    next = Math.imul(next ^ (next >>> 15), next | 1);
    next ^= next + Math.imul(next ^ (next >>> 7), next | 61);
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}

function addTexture(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  seed: number,
) {
  const image = context.getImageData(0, 0, width, height);
  const random = seeded(seed);
  for (let offset = 0; offset < image.data.length; offset += 4) {
    const noise = (random() - 0.5) * 5;
    image.data[offset] = Math.max(0, Math.min(255, image.data[offset]! + noise));
    image.data[offset + 1] = Math.max(0, Math.min(255, image.data[offset + 1]! + noise));
    image.data[offset + 2] = Math.max(0, Math.min(255, image.data[offset + 2]! + noise));
  }
  context.putImageData(image, 0, 0);
}

function paperTexture(book: BookLayout) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 192;
  canvas.height = 768;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const random = seeded(hash(`${book.id}-paper`));

  context.fillStyle = "#eee9dc";
  context.fillRect(0, 0, canvas.width, canvas.height);
  addTexture(context, canvas.width, canvas.height, hash(`${book.id}-paper-noise`));

  for (let y = 0.5; y < canvas.height; y += 2) {
    const warm = Math.floor(116 + random() * 35);
    context.strokeStyle = `rgba(${warm}, ${warm - 6}, ${warm - 17}, ${0.09 + random() * 0.1})`;
    context.lineWidth = random() > 0.94 ? 1 : 0.42;
    context.beginPath();
    context.moveTo((random() - 0.5) * 4, y);
    context.bezierCurveTo(
      canvas.width * 0.33,
      y + (random() - 0.5) * 0.8,
      canvas.width * 0.66,
      y + (random() - 0.5) * 0.8,
      canvas.width + (random() - 0.5) * 4,
      y,
    );
    context.stroke();
  }

  for (let x = 0.5; x < canvas.width; x += 4) {
    context.strokeStyle = `rgba(124, 103, 72, ${0.025 + random() * 0.04})`;
    context.lineWidth = 0.35;
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x + (random() - 0.5) * 1.5, canvas.height);
    context.stroke();
  }

  for (let index = 0; index < 170; index += 1) {
    const x = random() * canvas.width;
    const y = random() * canvas.height;
    context.fillStyle = `rgba(112, 91, 59, ${0.025 + random() * 0.055})`;
    context.fillRect(x, y, 0.5 + random() * 1.2, 0.5 + random() * 2.5);
  }

  const edgeShade = context.createLinearGradient(0, 0, canvas.width, 0);
  edgeShade.addColorStop(0, "rgba(96,72,42,.2)");
  edgeShade.addColorStop(0.08, "rgba(138,112,72,.035)");
  edgeShade.addColorStop(0.5, "rgba(255,255,255,.16)");
  edgeShade.addColorStop(0.92, "rgba(138,112,72,.035)");
  edgeShade.addColorStop(1, "rgba(96,72,42,.18)");
  context.fillStyle = edgeShade;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

function damp(current: number, target: number, speed: number, delta: number) {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-speed * delta));
}



function Book({
  book,
  shelfDepth,
  index,
  hovered,
  selected,
  reducedMotion,
  orbit,
  onHover,
  onSelect,
  onPresented,
  onReturned,
  opening,
  closing,
  onCoverOpened,
  onCoverClosed,
}: {
  book: BookLayout;
  shelfDepth: number;
  index: number;
  hovered: boolean;
  selected: boolean;
  reducedMotion: boolean;
  orbit: React.MutableRefObject<{ yaw: number; pitch: number }>;
  onHover: (index: number | null) => void;
  onSelect: (index: number) => void;
  onPresented: (index: number) => void;
  onReturned: () => void;
  opening: boolean;
  closing: boolean;
  onCoverOpened?: () => void;
  onCoverClosed?: () => void;
}) {
  const camera = useThree(state => state.camera);
  const group = useRef<THREE.Group>(null);
  const frontMaterial = useRef<THREE.MeshStandardMaterial>(null);
  const presented = useRef(false);
  const artwork = hardcoverArtworkSize(book.width, book.bookHeight, book.depth);
  const customSpine = useBookImageTexture(book.spineImage, artwork.spine.width / artwork.spine.height, book.color, book.stacked ? "cover" : "contain-backed");
  const customCover = useBookImageTexture(book.coverImage, artwork.cover.width / artwork.cover.height, book.color);
  const focusFlight = useRef<{
    startedAt: number;
    position: THREE.Vector3;
    rotation: THREE.Quaternion;
    scale: number;
  } | null>(null);
  const exitFlight = useRef<{
    startedAt: number;
    position: THREE.Vector3;
    rotation: THREE.Quaternion;
    scale: number;
  } | null>(null);
  const selectedAt = useRef(0);
  const wasSelected = useRef(false);
  const previewPosition = useMemo(() => new THREE.Vector3(), []);
  const previewScale = useRef<number | null>(null);
  const motionMath = useMemo(() => ({
    targetRotation: new THREE.Quaternion(), euler: new THREE.Euler(),
    start: new THREE.Vector3(), end: new THREE.Vector3(), current: new THREE.Vector3(),
    bounds: new THREE.Box3(),
  }), []);
  const paper = useMemo(() => paperTexture(book), [book]);
  useEffect(() => () => { paper?.dispose(); }, [paper]);

  useLayoutEffect(() => {
    const node = group.current;
    presented.current = false;
    if (selected && node) {
      previewScale.current = null;
      selectedAt.current = performance.now();
      focusFlight.current = {
        startedAt: selectedAt.current,
        position: node.position.clone(),
        rotation: node.quaternion.clone(),
        scale: node.scale.x,
      };
      exitFlight.current = null;
    } else if (wasSelected.current && node) {
      exitFlight.current = {
        startedAt: performance.now(),
        position: node.position.clone(),
        rotation: node.quaternion.clone(),
        scale: node.scale.x,
      };
      focusFlight.current = null;
    } else {
      focusFlight.current = null;
    }
    wasSelected.current = selected;
  }, [selected]);

  useFrame(({ invalidate }, delta) => {
    const node = group.current;
    if (!node) return;
    const coverMap = selected || exitFlight.current || book.stacked ? customCover.texture : null;
    if (frontMaterial.current && frontMaterial.current.map !== coverMap) {
      frontMaterial.current.map = coverMap;
      frontMaterial.current.color.set(coverMap ? "#ffffff" : frontMaterial.current.userData.bindingColor ?? book.color);
      frontMaterial.current.needsUpdate = true;
    }
    if (selected && !focusFlight.current && !customCover.pending && !presented.current) {
      presented.current = true;
      onPresented(index);
    }
    const motion = reducedMotion ? 1000 : selected ? 7 : 11;
    
    const autoYaw = 0;
    const autoPitch = 0;
    const targetZ = selected ? Math.max(1.8, camera.position.z - 7.2) : hovered ? 0.16 : 0;
    // Locate the preview through the current projection, rather than assuming
    // a look-at height of 1.55 after photographic shelf registration.
    previewPosition.set(0, -.05, .5).unproject(camera).sub(camera.position);
    previewPosition.multiplyScalar((targetZ - camera.position.z) / previewPosition.z).add(camera.position);
    const targetX = selected ? previewPosition.x : book.x;
    const targetY = selected ? previewPosition.y : book.restY;
    const targetScale = selected ? Math.min(.96, 3.5 / book.bookHeight, 3.2 / book.depth, previewScale.current ?? 1) : 1;
    const targetRotationY = selected
      ? -Math.PI / 2 + orbit.current.yaw + autoYaw
      : book.restYaw ?? 0;
    const targetRotationX = selected ? orbit.current.pitch + autoPitch : 0;
    motionMath.targetRotation.setFromEuler(motionMath.euler.set(targetRotationX, targetRotationY, selected ? 0 : book.tilt));
    // A stacked book turns through both height and depth. Depth-only clearance
    // let its diagonal sweep back through neighboring slanted volumes.
    const sweepClearance = Math.hypot(book.width, book.bookHeight, book.depth) / 2 + shelfDepth / 2 + .12;

    if (focusFlight.current || exitFlight.current || Math.abs(node.position.x-targetX)+Math.abs(node.position.y-targetY)+Math.abs(node.position.z-targetZ)+node.quaternion.angleTo(motionMath.targetRotation)+Math.abs(node.scale.x-targetScale) > 0.001) invalidate();
    // Interpolate apparent size, not raw world scale. This compensates for the
    // perspective magnification during extraction without sudden size steps.
    const flightScale = (start: THREE.Vector3, end: THREE.Vector3, from: number, to: number, t: number) => {
      const startDepth = -motionMath.start.copy(start).applyMatrix4(camera.matrixWorldInverse).z;
      const endDepth = -motionMath.end.copy(end).applyMatrix4(camera.matrixWorldInverse).z;
      const depth = -motionMath.current.copy(node.position).applyMatrix4(camera.matrixWorldInverse).z;
      return depth * THREE.MathUtils.lerp(from / startDepth, to / endDepth, bookEase(t));
    };
    const flight = selected ? focusFlight.current : null;
    if (flight) {
      const progress = reducedMotion
        ? 1
        : Math.min(
            1,
            (performance.now() - flight.startedAt) / BOOK_ENTER_DURATION,
          );
      const depthProgress = bookStage(progress, 0, .34);
      const travelProgress = bookStage(progress, .34, .76);
      // Clear the deepest neighbor before moving sideways or turning.
      const clearanceZ = Math.max(targetZ, sweepClearance);
      const settle = bookStage(progress, .76, 1);
      const lift = book.stacked ? .06 * Math.sin(Math.PI * travelProgress) : 0;
      node.position.set(
        THREE.MathUtils.lerp(flight.position.x, targetX, travelProgress),
        THREE.MathUtils.lerp(flight.position.y, targetY, travelProgress) + lift,
        THREE.MathUtils.lerp(flight.position.z, clearanceZ, depthProgress) + (targetZ - clearanceZ) * settle,
      );
      node.quaternion.slerpQuaternions(flight.rotation, motionMath.targetRotation, travelProgress);
      node.scale.setScalar(flightScale(flight.position, previewPosition, flight.scale, targetScale, progress));
      if (progress >= 1) focusFlight.current = null;
    } else if (!selected && exitFlight.current) {
      const exit = exitFlight.current;
      const progress = reducedMotion
        ? 1
        : Math.min(
            1,
            (performance.now() - exit.startedAt) / BOOK_EXIT_DURATION,
          );
      // Mirror extraction: move clear, turn back, then slide into the exact slot.
      const alignProgress = bookStage(progress, .24, .66);
      const slotProgress = bookStage(progress, .66, 1);
      const clearanceZ = Math.max(exit.position.z, sweepClearance);
      const lift = bookStage(progress, 0, .24);
      const returnZ = THREE.MathUtils.lerp(exit.position.z, clearanceZ, lift);
      node.position.set(
        THREE.MathUtils.lerp(exit.position.x, book.x, alignProgress),
        THREE.MathUtils.lerp(
          exit.position.y,
          book.restY,
          alignProgress,
        ) + (book.stacked ? .06 * Math.sin(Math.PI * alignProgress) : 0),
        THREE.MathUtils.lerp(returnZ, 0, slotProgress),
      );
      node.quaternion.slerpQuaternions(exit.rotation, motionMath.targetRotation, alignProgress);
      motionMath.end.set(book.x, book.restY, 0);
      node.scale.setScalar(flightScale(exit.position, motionMath.end, exit.scale, 1, progress));
      if (progress >= 1) { node.position.set(book.x, book.restY, 0); node.rotation.set(0, book.restYaw ?? 0, book.tilt); node.scale.setScalar(1); exitFlight.current = null; onReturned(); }
    } else if (!selected && !hovered) {
      // An idle hardcover must sit in its exact slot. Damping leaves a small
      // residual rotation/scale after hover or a cancelled presentation.
      node.position.set(book.x, book.restY, 0);
      node.rotation.set(0, book.restYaw ?? 0, book.tilt);
      node.scale.setScalar(1);
    } else {
      node.position.x = damp(node.position.x, targetX, motion, delta);
      node.position.y = damp(node.position.y, targetY, motion, delta);
      node.position.z = damp(node.position.z, targetZ, motion, delta);
      node.quaternion.slerp(motionMath.targetRotation, 1 - Math.exp(-motion * delta));
      const nextScale = damp(node.scale.x, targetScale, motion, delta);
      node.scale.setScalar(nextScale);
    }
    if (selected || focusFlight.current || exitFlight.current || hovered) {
      // While entering/leaving the slot, fit by scale rather than shifting
      // sideways into a neighbor. Once clear, screen-plane correction is safe.
      const body = node.getObjectByName("hardcover-body")!;
      node.updateWorldMatrix(true, true);
      motionMath.bounds.setFromObject(body, true);
      containBook(node, camera as THREE.PerspectiveCamera, motionMath.bounds.min.z < shelfDepth / 2 + .12);
      if (selected && !focusFlight.current) previewScale.current = Math.min(previewScale.current ?? targetScale, node.scale.x);
    }
  });

  const select = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (book.interactive !== false) onSelect(index);
  };

  return (
    <group>
      <group
        ref={group}
        position={[book.x, book.restY, 0]}
        name={book.id}
        userData={{ bookId: book.id }}
        rotation={[0, book.restYaw ?? 0, book.tilt]}
        onPointerEnter={(event) => {
          if (book.interactive === false) return;
          event.stopPropagation();
          onHover(index);
          document.body.style.cursor = "pointer";
        }}
        onPointerLeave={() => {
          onHover(null);
          document.body.style.cursor = "";
        }}
        onClick={select}
      >
        {/* The small vertical tolerance keeps bevels and top edges tappable during the hover lift. */}
        <mesh name="book-hit-volume">
          <boxGeometry args={[book.width, book.bookHeight + .12, book.depth]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
        </mesh>
        <HardcoverBody width={book.width} height={book.bookHeight} depth={book.depth} color={book.color}
          spine={customSpine.texture} paper={book.stacked ? null : paper} coverMaterial={frontMaterial}
          opening={opening} closing={closing} onOpened={onCoverOpened} onClosed={onCoverClosed} selected={selected} reducedMotion={reducedMotion}/>
      </group>
    </group>
  );
}

function WakeFrames() {
 const { invalidate, gl } = useThree();
 useEffect(() => {
   const stage = gl.domElement.closest(".bookshelf-stage") ?? gl.domElement;
   const wake = () => invalidate();
   stage.addEventListener("pointermove", wake);
   stage.addEventListener("pointerup", wake);
   stage.addEventListener("keydown", wake);
   return () => {
     stage.removeEventListener("pointermove", wake);
     stage.removeEventListener("pointerup", wake);
     stage.removeEventListener("keydown", wake);
   };
 }, [invalidate, gl]);
 return null;
}

function CameraRig({ target, span, depth, center }: { target: React.MutableRefObject<number>; span: number; depth: number; center: number }) {
  const camera = useRef<THREE.Camera | null>(null);
  const three = useThree();
  useEffect(() => { camera.current = three.camera; }, [three.camera]);
  useFrame(({ invalidate }, delta) => {
    const node = camera.current; if (!node) return;
    const contactX = target.current + center;
    if (Math.abs(node.position.x - contactX) > .001) invalidate();
    node.position.x = damp(node.position.x, contactX, 8, delta);
    const aspect = Math.max(.3, three.size.width / three.size.height);
    const distance = Math.max(9, span * 1.15 / (2 * Math.tan(35 * Math.PI / 360) * aspect) + depth / 2);
    if (Math.abs(node.position.z - distance) > .001) invalidate();
    node.position.z = damp(node.position.z, distance, 8, delta);

    const perspective = node as THREE.PerspectiveCamera;
    perspective.clearViewOffset();
    // A camera angled down or horizontally offset causes upright spines to
    // converge in screen space. Keep it level and aimed straight forward.
    // Place the camera high enough that the shelf contact still projects at
    // NDC y=-0.8 (90% of the view height), without shifting its projection.
    const forwardDistance = Math.max(.1, node.position.z - depth / 2);
    node.position.y = .8 * forwardDistance * Math.tan(THREE.MathUtils.degToRad(perspective.fov / 2));
    node.lookAt(contactX, node.position.y, depth / 2);
    perspective.updateMatrixWorld();
  }, -1);
  return null;
}

function Scene({
  books,
  hoveredIndex,
  selectedIndex,
  reducedMotion,
  cameraX,
  orbit,
  onHover,
  onSelect,
  onPresented,
  onReturned,
  opening,
  closing,
  onCoverOpened,
  onCoverClosed,
}: {
  books: BookLayout[];
  hoveredIndex: number | null;
  selectedIndex: number | null;
  reducedMotion: boolean;
  cameraX: React.MutableRefObject<number>;
  orbit: React.MutableRefObject<{ yaw: number; pitch: number }>;
  onHover: (index: number | null) => void;
  onSelect: (index: number) => void;
  onPresented: (index: number) => void;
  onReturned: () => void;
  opening: boolean;
  closing: boolean;
  onCoverOpened?: () => void;
  onCoverClosed?: () => void;
}) {
  const { gl } = useThree();
  useFrame(({camera}) => { const value = JSON.stringify({position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),projection:camera.projectionMatrix.toArray()}); if (gl.domElement.dataset.camera !== value) gl.domElement.setAttribute("data-camera", value); });
  const rowLeft = Math.min(0, ...books.map(book => book.x - book.half));
  const sceneRight = Math.max(0, ...books.map(book => book.x + book.half));
  const sceneCenter = (rowLeft + sceneRight) / 2;
  const sceneSpan = sceneRight - rowLeft;
  useEffect(() => {
    const host = gl.domElement.closest<HTMLElement>(".bookshelf");
    host?.setAttribute("data-stack-count", String(books.filter(book => book.stacked).length));
    host?.setAttribute("data-scene-bounds", JSON.stringify({left: rowLeft, right: sceneRight, center: sceneCenter}));
  }, [gl, books, rowLeft, sceneRight, sceneCenter]);
  return (
    <>
      <WakeFrames /><CameraRig target={cameraX} span={sceneSpan} depth={Math.max(0,...books.map(book=>book.depth))} center={sceneCenter}/>
      <LibraryFurniture contacts={books.filter(book => !book.stacked || book === books.find(entry => entry.stacked)).map(book => ({ ...book, width: book.stacked ? book.bookHeight : book.width, x: book.x + (!book.stacked && book.tilt ? Math.sign(book.tilt) * (book.bookHeight * Math.abs(Math.sin(book.tilt)) - book.width * Math.cos(book.tilt)) / 2 : 0) }))}/>

      <ambientLight intensity={0.45} />
      <hemisphereLight args={["#fff4df", "#34211B", 0.8]} />
      <directionalLight castShadow position={[-3, 8, 6]} intensity={2.4} shadow-mapSize={[1024, 1024]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-0.0002} />
      <directionalLight position={[6, 4, -3]} intensity={1.1} color="#DCD8CF" />

      {books.map((book, index) => (
        <Book
          key={book.id}
          book={book}
          shelfDepth={Math.max(...books.map(entry => entry.depth))}
          index={index}
          hovered={hoveredIndex === index && selectedIndex === null}
          selected={selectedIndex === index}
          reducedMotion={reducedMotion}
          orbit={orbit}
          onHover={onHover}
          onSelect={onSelect}
          onPresented={onPresented}
          onReturned={onReturned}
          opening={selectedIndex === index && opening}
          closing={selectedIndex === index && closing}
          onCoverOpened={onCoverOpened}
          onCoverClosed={onCoverClosed}
        />
      ))}
    </>
  );
}

function nearestBook(books: BookLayout[], x: number) {
  let nearest = 0;
  let distance = Number.POSITIVE_INFINITY;
  books.forEach((book, index) => {
    if (book.interactive === false) return;
    const next = Math.abs(book.x - x);
    if (next < distance) {
      nearest = index;
      distance = next;
    }
  });
  return nearest;
}

export function NewsletterBookshelf({
  items = defaultNewsletterBooks,
  className,
  height = 420,
  onSelect,
  closeSignal = 0,
  onPreviewReady,
  onReturnComplete,
  interactionLocked = false,
  opening = false,
  closing = false,
  onCoverOpened,
  onCoverClosed,
  selectionRequest,
}: NewsletterBookshelfProps) {
  const dimensions = useBookDimensions(items);
  const books = useMemo(() => arrangeBooks(items, dimensions).map((book, index) => ({ ...book, motif: index, color: book.color ?? PALETTE[index % PALETTE.length]!, foil: book.foil ?? "#DCD8CF" })), [items, dimensions]);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  // A close invalidates selection during render, before the next keyboard event.
  const [selection, setSelection] = useState<{ index: number; closeSignal: number } | null>(null);
  const selectedIndex = selection?.closeSignal === closeSignal ? selection.index : null;
  const setSelectedIndex = useCallback((index: number | null) => {
    setSelection(index === null ? null : { index, closeSignal });
  }, [closeSignal]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [stageWidth, setStageWidth] = useState(1000);
  const stageRef = useRef<HTMLDivElement>(null);
  const invalidateCanvas = useRef<(() => void) | null>(null);
  const cameraX = useRef(0);
  const lastRequest = useRef<number | null>(null);
  const orbit = useRef({ yaw: 0, pitch: 0 });
  const gesture = useRef<{
    mode: "pending" | "drag" | "orbit";
    x: number;
    y: number;
    startX: number;
    startedAt: number;
  } | null>(null);
  const switchTimer = useRef<number | null>(null);
  const pendingSelection = useRef<number | null>(null);
  const suppressClick = useRef(false);

  const getBounds = useCallback(() => {
    const visibleSpan = Math.max(4, stageWidth / (typeof height === "number" ? height : 420) * 5.5);
    return { min: 0, max: 0, visibleSpan };
  }, [height, stageWidth]);

  const moveCamera = useCallback(
    (next: number) => {
      const bounds = getBounds();
      cameraX.current = THREE.MathUtils.clamp(next, bounds.min, bounds.max);
      setCurrentIndex(nearestBook(books, cameraX.current));
    },
    [books, getBounds],
  );

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(motion.matches);
    update();
    motion.addEventListener?.("change", update);
    const stage = stageRef.current;
    if (!stage) return () => motion.removeEventListener?.("change", update);
    const resize = new ResizeObserver(([entry]) => {
      if (entry) setStageWidth(entry.contentRect.width);
    });
    resize.observe(stage);
    return () => {
      resize.disconnect();
      motion.removeEventListener?.("change", update);
    };
  }, []);


  useEffect(() => {
    const bounds = getBounds();
    cameraX.current = bounds.min;
    const frame = requestAnimationFrame(() => setCurrentIndex(nearestBook(books, bounds.min)));
    return () => cancelAnimationFrame(frame);
  }, [books, getBounds]);

  useEffect(
    () => () => {
      if (switchTimer.current !== null) window.clearTimeout(switchTimer.current);
      document.body.style.cursor = "";
    },
    [],
  );

  const presentBook = useCallback(
    (index: number) => {
      moveCamera(books[index]?.x ?? 0);
      orbit.current = { yaw: 0, pitch: 0 };
      setHoveredIndex(null);
      setSelectedIndex(index);
      document.body.style.cursor = "";
      onSelect?.(books[index], index);
    },
    [books, moveCamera, onSelect, setSelectedIndex],
  );

  const openBook = useCallback(
    (index: number) => {
      onSelect?.(books[index], index);
    const href = books[index]?.href;
      if (!href || typeof window === "undefined") return;
      try {
        const destination = new URL(href, window.location.href);
        if (destination.protocol !== "http:" && destination.protocol !== "https:") return;
        window.location.assign(destination.href);
      } catch {
        // Ignore malformed or unsupported destinations supplied by consumers.
      }
    },
    [books, onSelect],
  );

  const selectBook = useCallback(
    (index: number) => {
      if (interactionLocked || suppressClick.current || books[index]?.interactive === false) return;
      if (selectedIndex === index) {
        openBook(index);
        return;
      }

      if (selectedIndex !== null) {
        pendingSelection.current = index;
        moveCamera(books[index]?.x ?? 0);
        setHoveredIndex(null);
        setSelectedIndex(null);
        orbit.current = { yaw: 0, pitch: 0 };
        if (switchTimer.current !== null) window.clearTimeout(switchTimer.current);
        switchTimer.current = window.setTimeout(() => {
          const next = pendingSelection.current;
          pendingSelection.current = null;
          switchTimer.current = null;
          if (next !== null) presentBook(next);
        }, reducedMotion ? 0 : BOOK_EXIT_DURATION);
        return;
      }

      if (switchTimer.current !== null) {
        pendingSelection.current = index;
        return;
      }

      presentBook(index);
    },
    [books, moveCamera, openBook, presentBook, reducedMotion, selectedIndex, setSelectedIndex, interactionLocked],
  );

  useEffect(() => {
    if (!selectionRequest || lastRequest.current === selectionRequest.sequence) return;
    const index = books.findIndex(book => book.id === selectionRequest.id);
    if (index < 0) return;
    const frame = requestAnimationFrame(() => {
      lastRequest.current = selectionRequest.sequence;
      selectBook(index);
    });
    return () => cancelAnimationFrame(frame);
  }, [selectionRequest, books, selectBook]);

  const close = useCallback((restoreFocus = true) => {
    if (switchTimer.current !== null) window.clearTimeout(switchTimer.current);
    switchTimer.current = null; pendingSelection.current = null;
    setSelectedIndex(null);
    orbit.current = { yaw: 0, pitch: 0 };
    if (restoreFocus) stageRef.current?.focus({ preventScroll: true });
  }, [setSelectedIndex]);

  useEffect(() => {
    if (!closeSignal) return;
    if (switchTimer.current !== null) window.clearTimeout(switchTimer.current);
    switchTimer.current = null;
    pendingSelection.current = null;
    orbit.current = { yaw: 0, pitch: 0 };
  }, [closeSignal]);

  const switchFocused = useCallback(
    (direction: number) => {
      if (selectedIndex === null) return;
      const next = THREE.MathUtils.clamp(selectedIndex + direction, 0, books.length - 1);
      if (next !== selectedIndex) {
        selectBook(next);
      }
    },
    [books.length, selectBook, selectedIndex],
  );

  const pointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button, a")) return;
    stageRef.current?.focus({ preventScroll: true });
    gesture.current = {
      mode: "pending",
      x: event.clientX,
      y: event.clientY,
      startX: event.clientX,
      startedAt: performance.now(),
    };
  };

  const pointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const active = gesture.current;
    if (!active) return;
    const dx = event.clientX - active.x;
    const dy = event.clientY - active.y;
    if (active.mode === "pending" && Math.hypot(event.clientX - active.startX, dy) > 7) {
      active.mode = selectedIndex === null ? "drag" : "orbit";
      suppressClick.current = true;
      stageRef.current?.setPointerCapture(event.pointerId);
      setHoveredIndex(null);
    }
    if (active.mode === "drag") {
      moveCamera(cameraX.current - dx * 0.0085);
    } else if (active.mode === "orbit") {
      orbit.current.yaw = THREE.MathUtils.clamp(orbit.current.yaw + dx * 0.006, -0.62, 0.62);
      orbit.current.pitch = THREE.MathUtils.clamp(orbit.current.pitch + dy * 0.004, -0.28, 0.28);
    }
    active.x = event.clientX;
    active.y = event.clientY;
  };

  const pointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (stageRef.current?.hasPointerCapture(event.pointerId)) {
      stageRef.current.releasePointerCapture(event.pointerId);
    }
    gesture.current = null;
    window.requestAnimationFrame(() => {
      suppressClick.current = false;
    });
  };

  const selectableBooks = books;
  const selectedBook = selectedIndex === null ? null : selectableBooks[selectedIndex];
  return (
    <section
      className={cn("bookshelf", className)}
      data-artwork-ready={dimensions !== undefined}
      data-book-count={books.length}
      data-book-layout={JSON.stringify(books.map(({x,width,depth,bookHeight,tilt,restY,half}) => ({x,width,depth,bookHeight,tilt,restY,half})))}
      data-book-ids={books.map(book => book.id).join(",")}
      style={{ height } as CSSProperties}
    >
      <div
        ref={stageRef}
        tabIndex={0}
        role="region"
        aria-label={
          selectedBook
            ? `${selectedBook.title} focused. Drag to rotate or activate again to open.`
            : `Interactive archive with ${books.length} editions`
        }
        className="bookshelf-stage"
        onPointerDown={pointerDown}
        onPointerMove={pointerMove}
        onPointerUp={pointerUp}
        onPointerCancel={pointerUp}
        onPointerLeave={() => {
          gesture.current = null;
          setHoveredIndex(null);
        }}
        onWheel={(event) => {
          if (selectedIndex !== null) return;
          const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
          if (horizontal || event.shiftKey) {
            event.preventDefault();
            moveCamera(cameraX.current + (horizontal ? event.deltaX : event.deltaY) * 0.012);
          }
        }}
        onKeyDown={(event) => {
          if (interactionLocked) return;
          if (event.key === "Escape" && selectedIndex !== null) {
            event.preventDefault();
            close();
          } else if (event.key === "ArrowRight") {
            event.preventDefault();
            if (selectedIndex !== null) switchFocused(1);
            else {
              const following = books.findIndex((book,index) => index > currentIndex && book.interactive !== false);
              const next = following < 0 ? currentIndex : following;
              moveCamera(books[next].x);
              setCurrentIndex(next);
              setHoveredIndex(next);
            }
          } else if (event.key === "ArrowLeft") {
            event.preventDefault();
            if (selectedIndex !== null) switchFocused(-1);
            else {
              let next = currentIndex - 1;
              while (next >= 0 && books[next]!.interactive === false) next--;
              if (next < 0) next = currentIndex;
              moveCamera(books[next].x);
              setCurrentIndex(next);
              setHoveredIndex(next);
            }
          } else if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            if (selectedIndex === null) selectBook(currentIndex);
            else openBook(selectedIndex);
          }
        }}
      >
        <Canvas
          shadows={{ type: THREE.PCFShadowMap }}
          camera={{ fov: 35, near: 0.1, far: 60, position: [0, 3.4, 9] }}
          frameloop="demand"
          dpr={[1.5, 2.5]}
          gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
          onCreated={({ invalidate }) => {
            invalidateCanvas.current = invalidate;
            invalidate();
          }}
          onPointerMissed={() => {
            if (!interactionLocked && selectedIndex !== null) close();
          }}
        >
          <Scene
            books={books}
            hoveredIndex={hoveredIndex}
            selectedIndex={selectedIndex}
            reducedMotion={reducedMotion}
            cameraX={cameraX}
            orbit={orbit}
              onHover={setHoveredIndex}
            onSelect={selectBook}
            onReturned={() => onReturnComplete?.()}
            onPresented={index => onPreviewReady?.(selectableBooks[index], index)}
            opening={opening}
            closing={closing}
            onCoverOpened={onCoverOpened}
            onCoverClosed={onCoverClosed}
            />
        </Canvas>



      </div>
    </section>
  );
}
