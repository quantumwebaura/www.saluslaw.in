"use client";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

/** Soft contacts only: the photographic background supplies the shelf itself. */
export default function LibraryFurniture({ contacts }: { contacts: {x:number;width:number;depth:number}[] }) {
  const contact=useMemo(()=>{
    const canvas=document.createElement("canvas");canvas.width=canvas.height=128;
    const ctx=canvas.getContext("2d")!;
    const gradient=ctx.createRadialGradient(64,64,12,64,64,64);
    gradient.addColorStop(0,"rgba(0,0,0,.65)");gradient.addColorStop(1,"rgba(0,0,0,0)");
    ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);
    return new THREE.CanvasTexture(canvas);
  },[]);
  useEffect(()=>()=>contact.dispose(),[contact]);
  return <group>
    {contacts.map(book=><mesh key={book.x} position={[book.x,.003,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[book.width*1.8,book.depth*1.4]}/><meshBasicMaterial map={contact} transparent opacity={.5} depthWrite={false}/></mesh>)}
  </group>;
}