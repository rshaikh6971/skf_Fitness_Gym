"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
const slides=[
 {image:"/images/editorial/women-strength.jpg",alt:"Member building strength during a training session",eyebrow:"MEMBER EXPERIENCE",title:"Make a strong first impression.",text:"Give new members a clear path from their first question to their first visit.",href:"/features/member-management",link:"Member management"},
 {image:"/images/editorial/woman-training.jpg",alt:"Member training with focused coaching",eyebrow:"COACHING & TEAMWORK",title:"Keep good coaching personal.",text:"Help coaches and front-desk staff stay close to the details that support each member.",href:"/features/trainer-management",link:"Trainer operations"},
 {image:"/images/editorial/gym-interior.jpg",alt:"Modern gym floor ready for members",eyebrow:"OWNER WORKSPACE",title:"See the work behind the floor.",text:"Bring your members, plans, and day-to-day operations into a clearer owner view.",href:"/features/gym-management",link:"Gym management"}
];
export default function HomeCarousel(){const[index,setIndex]=useState(0);const[paused,setPaused]=useState(false);const slide=slides[index]!;
 useEffect(()=>{if(paused||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;const timer=window.setInterval(()=>setIndex(current=>(current+1)%slides.length),6500);return()=>window.clearInterval(timer)},[paused]);
 function move(direction:number){setIndex(current=>(current+direction+slides.length)%slides.length)}
 return <section className="ph-carousel" aria-label="GymOS in action" onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)} onFocus={()=>setPaused(true)} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node|null))setPaused(false)}}><div className="ph-carousel-image" key={`image-${index}`}><Image src={slide.image} alt={slide.alt} fill sizes="(max-width: 700px) 100vw, 55vw"/></div><div className="ph-carousel-content" key={`copy-${index}`} aria-live="polite"><span className="ph-eyebrow">{slide.eyebrow}</span><h2>{slide.title}</h2><p>{slide.text}</p><Link href={slide.href} className="ph-inline-link">{slide.link} <ArrowRight size={15}/></Link><div className="ph-carousel-controls"><button aria-label="Previous slide" onClick={()=>move(-1)}><ArrowLeft size={16}/></button><span>{String(index+1).padStart(2,"0")} <i/> {String(slides.length).padStart(2,"0")}</span><button aria-label="Next slide" onClick={()=>move(1)}><ArrowRight size={16}/></button></div><div className="ph-carousel-dots" role="group" aria-label="Choose a slide">{slides.map((item,i)=><button key={item.eyebrow} aria-label={`Go to slide ${i+1}`} aria-current={i===index} onClick={()=>setIndex(i)} className={i===index?"active":""}/>)}</div></div></section>
}
