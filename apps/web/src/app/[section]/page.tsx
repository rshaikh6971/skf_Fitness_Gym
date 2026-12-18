import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AuthExperience from "../../components/AuthExperience";
import { MarketingDetails } from "../../components/MarketingDetails";
import { SiteShell } from "../../components/SiteShell";
import { publicPages } from "../../data/site-content";
import { getPublicSeo,toMetadata } from "../../lib/seo";

const authRoutes=["login","register","forgot-password","reset-password","verify-email","accept-invitation","onboarding","select-plan"];
const extra:Record<string,{title:string;eyebrow:string;description:string;bullets:string[];visual:string}>={
features:{title:"Everything your gym needs. One powerful platform.",eyebrow:"THE GYMOS PLATFORM",description:"Thoughtful tools for member relationships, team workflows, and the daily business of running a gym.",bullets:["Manage members and memberships","Connect trainers, attendance, and payments","Understand your business with clear reports"],visual:"/images/features/member-journey.svg"},
solutions:{title:"Built around the way fitness businesses work.",eyebrow:"GYMOS FOR FITNESS",description:"Explore practical workflows for independent gyms, coaching studios, and multi-location fitness organizations.",bullets:["Member-first operations","Tools for focused fitness teams","Room to grow across locations"],visual:"/images/hero/gym-floor.svg"}
};
export function generateStaticParams(){return [...Object.keys(publicPages),...authRoutes,"features","solutions"].map(section=>({section}))}
export async function generateMetadata({params}:{params:Promise<{section:string}>}):Promise<Metadata>{const {section}=await params;const p=publicPages[section]??extra[section];const fallback:Metadata={title:p?p.eyebrow+" | GymOS":"GymOS",description:p?.description,alternates:{canonical:"/"+section},openGraph:{title:p?.title??"GymOS",description:p?.description,type:"website"}};return toMetadata(await getPublicSeo(section),fallback,"/"+section)}
export default async function SinglePage({params}:{params:Promise<{section:string}>}){const {section}=await params;if(authRoutes.includes(section))return <AuthExperience route={section}/>;const info=publicPages[section]??extra[section];if(!info)notFound();return <SiteShell><MarketingDetails info={info} route={section} category="company"/></SiteShell>}


