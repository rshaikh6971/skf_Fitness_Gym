import type { Metadata } from "next";
import SupportExperience from "../../../components/SupportExperience";
import { SiteShell } from "../../../components/SiteShell";
const pages=["help-center","contact","submit-ticket","tickets","system-status","faq","getting-started","account-help","billing-help","technical-help","feature-requests"];
export function generateStaticParams(){return pages.map(slug=>({slug:[slug]}))}
export async function generateMetadata({params}:{params:Promise<{slug?:string[]}>}):Promise<Metadata>{const {slug=[]}=await params;const name=slug.at(-1)?.replaceAll("-"," ")??"Help center";return {title:name.replace(/\b\w/g,s=>s.toUpperCase())+" | GymOS Support",description:"Help and guidance for your GymOS workspace.",alternates:{canonical:"/support/"+slug.join("/")}}}
export default async function SupportPage({params}:{params:Promise<{slug?:string[]}>}){const {slug=[]}=await params;return <SiteShell><SupportExperience slug={slug.join("/")}/></SiteShell>}


