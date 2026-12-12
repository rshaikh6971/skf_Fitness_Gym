import type { Metadata } from "next";
import PortalExperience from "../../../components/PortalExperience";
const paths=["dashboard","profile","membership","payments","invoices","attendance","workouts","diet","trainer","notifications","support","settings"];
export function generateStaticParams(){return [{},...paths.map(p=>({section:p.split("/")}))]}
export async function generateMetadata({params}:{params:Promise<{section?:string[]}>}):Promise<Metadata>{const {section=[]}=await params;return {title:(section.at(-1)?.replaceAll("-"," ")??"Member portal")+" | GymOS",description:"Private member portal preview for GymOS."}}
export default async function MemberApp({params}:{params:Promise<{section?:string[]}>}){const {section=[]}=await params;return <PortalExperience role="member" section={section.join("/")}/>}


