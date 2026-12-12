import type { Metadata } from "next";
import PortalExperience from "../../../components/PortalExperience";
const paths=["dashboard","gyms","gyms/[id]","users","members","subscriptions","plans","transactions","revenue","analytics","support","announcements","audit-logs","settings","settings/platform"];
export function generateStaticParams(){return [{},...paths.map(p=>({section:p.split("/")}))]}
export async function generateMetadata({params}:{params:Promise<{section?:string[]}>}):Promise<Metadata>{const {section=[]}=await params;return {title:(section.at(-1)?.replaceAll("-"," ")??"Platform console")+" | GymOS"}}
export default async function AdminApp({params}:{params:Promise<{section?:string[]}>}){const {section=[]}=await params;return <PortalExperience role="admin" section={section.join("/")}/>}


