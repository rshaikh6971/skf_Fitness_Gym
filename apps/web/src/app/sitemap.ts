import type { MetadataRoute } from "next";
import { featurePages,publicPages,solutions } from "../data/site-content";
const base=process.env.NEXT_PUBLIC_SITE_URL??"http://localhost:3000";
export const revalidate=3600;
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const urls=["/","/features","/solutions",...Object.keys(publicPages).map(p=>"/"+p),...Object.keys(featurePages).map(p=>"/features/"+p),...Object.keys(solutions).map(p=>"/solutions/"+p),"/support","/support/help-center","/support/contact","/support/submit-ticket","/support/system-status","/support/faq","/support/getting-started","/support/account-help","/support/billing-help","/support/technical-help","/support/feature-requests","/legal",...["privacy-policy","terms-of-service","cookie-policy","refund-policy","cancellation-policy","acceptable-use-policy","data-processing-agreement","service-level-agreement","security-policy","disclaimer","gdpr","data-retention"].map(p=>"/legal/"+p)];
 const api=process.env.GYMOS_API_URL??process.env.NEXT_PUBLIC_API_URL??"http://localhost:4000";
 let managed:{url:string;lastModified:Date;changeFrequency:"monthly";priority:number}[]=[];
 try{const response=await fetch(`${api}/api/v1/seo/public/sitemap`,{next:{revalidate:3600}});if(response.ok){const result=await response.json();if(result.enabled===false)return [];managed=(result.data??[]).map((page:{url:string;updatedAt:string})=>({url:page.url.startsWith("http")?page.url:base+page.url,lastModified:new Date(page.updatedAt),changeFrequency:"monthly" as const,priority:.7}))}}catch{}
 let gymUrls:string[]=[];try{const response=await fetch(`${api}/api/v1/public/gyms`,{next:{revalidate:3600}});if(response.ok){const data=await response.json();gymUrls=(data.gyms??[]).flatMap((gym:{slug:string})=>[`/gym/${gym.slug}`,...["about","gallery","memberships","trainers","programs","facilities","contact","free-trial","faq"].map(section=>`/gym/${gym.slug}/${section}`)])}}catch{}
 const standard=[...urls,...gymUrls].map(path=>({url:base+path,lastModified:new Date(),changeFrequency:"monthly" as const,priority:path==="/"?.9:path.startsWith("/gym/")?.8:.7}));const known=new Set(standard.map(entry=>entry.url));return [...standard,...managed.filter(entry=>!known.has(entry.url))];
}
