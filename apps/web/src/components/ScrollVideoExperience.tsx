"use client";

import { useEffect, useRef } from "react";

export default function ScrollVideoExperience() {
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const scene = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = section.current;
    const movie = video.current;
    const stage = scene.current;
    if (!root || !movie || !stage) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bounds = root.getBoundingClientRect();
        const range = Math.max(1, root.offsetHeight - window.innerHeight);
        const progress = Math.min(1, Math.max(0, -bounds.top / range));
        stage.style.setProperty("--scroll-progress", String(progress));
        if (movie.duration && Number.isFinite(movie.duration)) {
          const target = progress * movie.duration;
          if (Math.abs(movie.currentTime - target) > 0.04) movie.currentTime = target;
        }
      });
    };
    movie.pause();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    movie.addEventListener("loadedmetadata", update);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      movie.removeEventListener("loadedmetadata", update);
    };
  }, []);

  return (
    <section className="scroll-3d" ref={section} aria-label="GymOS in motion">
      <div className="scroll-3d-stage" ref={scene}>
        <video ref={video} className="scroll-3d-video" style={{ zIndex: 0 }} muted playsInline preload="metadata" poster="/images/editorial/gym-interior.jpg" aria-hidden="true">
          <source src="/videos/premium-gym-interior.mp4" type="video/mp4" />
        </video>
        <div className="scroll-3d-shade" style={{ zIndex: 1 }} />
        <div className="scroll-3d-grid" style={{ zIndex: 2 }} />
        <div className="scroll-3d-copy" style={{ zIndex: 3 }}><span>GYMOS / BUILT FOR THE BUSINESS BEHIND THE WORKOUT</span><h2>Every part of<br />your gym, <em>in motion.</em></h2><p>Scroll through the member, team, and operations details that keep your club moving.</p></div>
        <div className="scroll-3d-dashboard" style={{ zIndex: 3 }}><div className="scroll-3d-dash-top"><span className="scroll-3d-mark">G</span><span><b>GymOS workspace</b><small>YOUR CLUB AT A GLANCE</small></span><i>LIVE</i></div><div className="scroll-3d-metrics"><div><small>Active members</small><b>1,284</b><em>+ 8.4%</em></div><div><small>Visits today</small><b>186</b><em>ON TRACK</em></div><div><small>Renewals</small><b>24</b><em>THIS WEEK</em></div></div><div className="scroll-3d-chart"><span>MEMBER ACTIVITY</span><svg viewBox="0 0 320 86" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70 C25 64 28 44 55 51 S94 69 118 39 S155 50 180 30 S218 46 242 21 S283 32 320 7" /></svg></div><div className="scroll-3d-members"><span><i>AM</i><b>Alex Morgan</b><small>Strength / Check in 09:12</small></span><span><i>SK</i><b>Sam Kim</b><small>Personal training / 10:00</small></span><span><i>JR</i><b>Jamie Reed</b><small>Open gym / Check in 10:24</small></span></div></div>
        <div className="scroll-3d-index" style={{ zIndex: 4 }}><b>SCROLL TO EXPLORE</b><span><i /></span><small>01 / 04</small></div>
      </div>
    </section>
  );
}
