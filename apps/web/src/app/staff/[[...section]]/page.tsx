import type { Metadata } from "next";
import PortalExperience from "../../../components/PortalExperience";
const paths=["dashboard","members","attendance","trainers","support"];
export function generateStaticParams(){return [{},...paths.map(p=>({section:p.split("/")}))]}
export async function generateMetadata({params}:{params:Promise<{section?:string[]}>}):Promise<Metadata>{const {section=[]}=await params;return {title:(section.at(-1)?.replaceAll("-"," ")??"Staff workspace")+" | GymOS"}}
export default async function StaffApp({params}:{params:Promise<{section?:string[]}>}){const {section=[]}=await params;return <PortalExperience role="staff" section={section.join("/")}/>}


