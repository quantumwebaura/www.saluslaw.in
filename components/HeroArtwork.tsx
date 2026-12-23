"use client";
import type { ReactNode, PointerEvent } from "react";
export default function HeroArtwork({children}:{children:ReactNode}) {
 const move=(event:PointerEvent<HTMLDivElement>)=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)').matches) return;
  const bounds=event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty('--art-x',`${((event.clientX-bounds.left)/bounds.width-.5)*16}px`);
  event.currentTarget.style.setProperty('--art-y',`${((event.clientY-bounds.top)/bounds.height-.5)*16}px`);
 };
 return <div className="hero-art" onPointerMove={move} onPointerLeave={event=>{event.currentTarget.style.setProperty('--art-x','0px');event.currentTarget.style.setProperty('--art-y','0px');}}><div className="architectural-orbit" aria-hidden="true"><i/><i/><i/><i/></div><div className="hero-logo-plaque">{children}</div><span className="art-caption">A framework for what matters.</span></div>;
}
