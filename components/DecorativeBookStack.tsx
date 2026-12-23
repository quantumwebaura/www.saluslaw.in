// "use client";
// import { useRef } from "react";
// import { useFrame } from "@react-three/fiber";
// import * as THREE from "three";
// import HardcoverBody, { hardcoverArtworkSize } from "./HardcoverBody";
// import { useBookImageTexture } from "./useBookImageTexture";
// import type { ImageSizes } from "./book-layout";

// // Intentional practice mappings for the three physical stack editions.
// export const decorativeStackSources = [
//   { practiceSlug: "civil-criminal-litigation", spineImage: "/images/practice-books/crpc-spine.png", coverImage: "/images/practice-books/crpc-cover.png" },
//   { practiceSlug: "civil-criminal-litigation", spineImage: "/images/practice-books/cpc-spine.png", coverImage: "/images/practice-books/cpc-cover.png" },
//   { practiceSlug: "legal-advisory-consultancy", spineImage: "/images/practice-books/c2-spine.png", coverImage: "/images/practice-books/c2-cover.png" },
// ];
// export function arrangeDecorativeStack(images: ImageSizes = {}) {
//   let top = 0;
//   return decorativeStackSources.map((source,index) => {
//     const cover=images[source.coverImage];
//     const height=[3.5,3.25,3.05][index]!;
//     const depth=height*Math.max(.55,Math.min(.78,cover ? cover.width/cover.height : .67));
//     const width=[.70,.60,.66][index]!;
//     const y=top+width/2;top+=width;
//     const yaw=[-.012,.012,-.01][index]!;
//     const x=[0,.035,-.025][index]!;
//     return {...source,width,height,depth,yaw,x,y,half:(height*Math.cos(yaw)+depth*Math.abs(Math.sin(yaw)))/2};
//   });
// }
// export type StackedBook = ReturnType<typeof arrangeDecorativeStack>[number];
// function StackedVolume({ book }: { book: StackedBook }) {
//   const material=useRef<THREE.MeshStandardMaterial>(null);
//   const face=hardcoverArtworkSize(book.width,book.height,book.depth);
//   const spine=useBookImageTexture(book.spineImage,face.spine.width/face.spine.height,"#34211B","cover");
//   const cover=useBookImageTexture(book.coverImage,face.cover.width/face.cover.height,"#34211B");
//   useFrame(() => {
//     if(material.current && material.current.map!==cover.texture){
//       material.current.map=cover.texture;
//       material.current.color.set(cover.texture ? "#ffffff" : "#34211B");
//       material.current.needsUpdate=true;
//     }
//   });
//   return <group position={[book.x,book.y,0]} rotation={[0,book.yaw,0]}>
//     <group rotation={[0,0,Math.PI/2]}>
//       <HardcoverBody width={book.width} height={book.height} depth={book.depth} color="#34211B"
//         spine={spine.texture} paper={null} coverMaterial={material} opening={false} selected={false} reducedMotion/>
//     </group>
//   </group>;
// }
// export default function DecorativeBookStack({ books, x }: { books: StackedBook[]; x: number }) {
//   return <group name="decorative-book-stack" position={[x,0,0]}>
//     {books.map(book=><StackedVolume key={book.coverImage} book={book}/>)}
//   </group>;
// }


