"use client";
import { useEffect } from "react";
export default function ErrorPage({error,reset}:{error:Error&{digest?:string};reset:()=>void}){useEffect(()=>{console.error(error)},[error]);return <main className="not-found"><span className="section-kicker">SOMETHING WENT WRONG</span><h1>We couldn’t load this page.</h1><p>Try again. If the problem continues, contact the GymOS support team.</p><button className="btn btn-lime" onClick={()=>reset()}>Try again ↻</button></main>}


