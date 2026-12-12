"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

const frames = [
  { src: "/images/editorial/women-strength.jpg", alt: "Athlete training in a bright strength studio", label: "STRENGTH TRAINING" },
  { src: "/images/editorial/men-strength.jpg", alt: "Member training on the gym floor", label: "EVERYDAY GYM LIFE" },
  { src: "/images/editorial/coaching-session.jpg", alt: "Coach supporting a member through a workout", label: "COACHING, CONNECTED" },
  { src: "/images/editorial/woman-training.jpg", alt: "Athlete focused during a personal training session", label: "BUILT AROUND PEOPLE" },
];

export default function StoryGallery() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const frame = frames[active]!;
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setActive((index) => (index + 1) % frames.length), 5200);
    return () => window.clearInterval(timer);
  }, [paused]);
  const move = (direction: number) => setActive((index) => (index + direction + frames.length) % frames.length);

  return <div className="ph-story-photo" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
    <div className="ph-story-frame" key={frame.src}>
      <Image src={frame.src} alt={frame.alt} fill priority={active === 0} sizes="(max-width: 700px) 100vw, 50vw" />
    </div>
    <div className="ph-story-photo-top"><span>GYMOS / MEMBER STORIES</span><span>{String(active + 1).padStart(2, "0")} / {String(frames.length).padStart(2, "0")}</span></div>
    <div className="ph-photo-label"><span>{frame.label}</span><div className="ph-story-progress">{frames.map((item, index) => <button key={item.src} type="button" aria-label={`Show gym photo ${index + 1}`} aria-current={index === active} onClick={() => setActive(index)} />)}</div></div>
    <div className="ph-story-photo-controls"><button type="button" aria-label="Previous gym photo" onClick={() => move(-1)}><ArrowLeft size={15} /></button><button type="button" aria-label="Next gym photo" onClick={() => move(1)}><ArrowRight size={15} /></button></div>
  </div>;
}
