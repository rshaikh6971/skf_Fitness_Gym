import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MarketingDetails } from "../../../components/MarketingDetails";
import { SiteShell } from "../../../components/SiteShell";
import { featurePages } from "../../../data/site-content";
import { getPublicSeo,toMetadata } from "../../../lib/seo";
export function generateStaticParams(){return Object.keys(featurePages).map(slug=>({slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params,p=featurePages[slug];const fallback:Metadata={title:p?p.eyebrow+" | GymOS":"Feature | GymOS",description:p?.description,alternates:{canonical:"/features/"+slug},openGraph:{title:p?.title??"GymOS",description:p?.description}};return toMetadata(await getPublicSeo(`features/${slug}`),fallback,`/features/${slug}`)}
export default async function FeaturePage({params}:{params:Promise<{slug:string}>}){const {slug}=await params,p=featurePages[slug];if(!p)notFound();return <SiteShell><MarketingDetails info={p} route={slug} category="feature"/></SiteShell>}


