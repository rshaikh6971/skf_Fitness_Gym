import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MarketingDetails } from "../../../components/MarketingDetails";
import { SiteShell } from "../../../components/SiteShell";
import { solutions } from "../../../data/site-content";
import { getPublicSeo,toMetadata } from "../../../lib/seo";
export function generateStaticParams(){return Object.keys(solutions).map(slug=>({slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params,p=solutions[slug];const fallback:Metadata={title:p?p.eyebrow+" | GymOS":"Solutions | GymOS",description:p?.description,alternates:{canonical:"/solutions/"+slug},openGraph:{title:p?.title??"GymOS",description:p?.description}};return toMetadata(await getPublicSeo(`solutions/${slug}`),fallback,`/solutions/${slug}`)}
export default async function SolutionPage({params}:{params:Promise<{slug:string}>}){const {slug}=await params,p=solutions[slug];if(!p)notFound();return <SiteShell><MarketingDetails info={p} route={slug} category="solution"/></SiteShell>}


