import type { Metadata } from "next";
import PortalExperience from "../../../components/PortalExperience";
const paths=["dashboard","members","members/new","members/import","members/[id]","membership-plans","memberships","attendance","trainers","workouts","exercises","diet-plans","leads","follow-ups","staff","roles","branches","payments","invoices","expenses","reports","notifications","announcements","support","subscription","settings","settings/profile","settings/gym","settings/branding","settings/security","settings/notifications"];
export function generateStaticParams(){return [{},...paths.map(p=>({section:p.split("/")}))]}
export async function generateMetadata({params}:{params:Promise<{section?:string[]}>}):Promise<Metadata>{const {section=[]}=await params;return {title:(section.at(-1)?.replaceAll("-"," ")??"Gym workspace")+" | GymOS",description:"Gym owner workspace for GymOS."}}
export default async function OwnerApp({params}:{params:Promise<{section?:string[]}>}){const {section=[]}=await params;return <PortalExperience role="owner" section={section.join("/")}/>}


