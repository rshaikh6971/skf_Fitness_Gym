import type { Metadata } from "next";
import LegalExperience from "../../../components/LegalExperience";
import { SiteShell } from "../../../components/SiteShell";
const pages=["privacy-policy","terms-of-service","cookie-policy","refund-policy","cancellation-policy","acceptable-use-policy","data-processing-agreement","service-level-agreement","security-policy","disclaimer","gdpr","data-retention"];
export function generateStaticParams(){return pages.map(slug=>({slug:[slug]}))}
export async function generateMetadata({params}:{params:Promise<{slug?:string[]}>}):Promise<Metadata>{const {slug=[]}=await params;const name=slug.at(-1)?.replaceAll("-"," ")??"Legal center";return {title:name.replace(/\b\w/g,s=>s.toUpperCase())+" | GymOS",description:"Editable GymOS legal drafts requiring review before publication.",alternates:{canonical:"/legal/"+slug.join("/")}}}
export default async function LegalPage({params}:{params:Promise<{slug?:string[]}>}){const {slug=[]}=await params;return <SiteShell><LegalExperience slug={slug.at(-1)??""}/></SiteShell>}


