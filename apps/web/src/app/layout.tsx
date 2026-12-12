import type { Metadata } from "next";
import "./globals.css";
import "./site.css";
export const metadata:Metadata={
metadataBase:new URL(process.env.NEXT_PUBLIC_SITE_URL??"http://localhost:3000"),
title:{default:"GymOS — Everything your gym needs",template:"%s | GymOS"},
description:"Manage gym members, memberships, payments, trainers, attendance, and operations with GymOS.",
icons:{icon:"/brand/favicon.svg"},
openGraph:{type:"website",siteName:"GymOS",title:"GymOS — Everything your gym needs",description:"A clear operating system for fitness businesses."},
twitter:{card:"summary_large_image"}
};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}



