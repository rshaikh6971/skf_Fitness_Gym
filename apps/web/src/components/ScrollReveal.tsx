"use client";
import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

export default function ScrollReveal({children,className="",delay=0}:{children:ReactNode;className?:string;delay?:number}){
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  document.documentElement.classList.add("motion-ready");
  const element=ref.current;
  if(!element)return;
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target)}}
  },{threshold:.12,rootMargin:"0px 0px -36px 0px"});
  observer.observe(element);
  return()=>observer.disconnect();
 },[]);
 return <div ref={ref} className={`scroll-reveal ${className}`} style={{transitionDelay:`${delay}ms`}}>{children}</div>;
}
