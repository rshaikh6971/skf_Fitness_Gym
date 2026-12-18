import Link from "next/link";
import Image from "next/image";
import PortalAuthGate from "./PortalAuthGate";
import OwnerWorkspace from "./OwnerWorkspace";
import SeoAdmin from "./SeoAdmin";

type Role="owner"|"staff"|"member"|"admin";
const config:Record<Role,{name:string;label:string;nav:[string,string][];intro:string;description:string}>={
owner:{name:"Gym workspace",label:"OWNER",nav:[["Overview","/app/dashboard"],["Members","/app/members"],["Memberships","/app/membership-plans"],["Attendance","/app/attendance"],["Trainers","/app/trainers"],["Workouts","/app/workouts"],["Leads","/app/leads"],["Payments","/app/payments"],["Reports","/app/reports"],["Staff","/app/staff"],["Branches","/app/branches"],["Settings","/app/settings"]],intro:"Your gym workspace is ready to take shape.",description:"Connect your organization data to manage members, operations, and the team."},
staff:{name:"Staff workspace",label:"STAFF",nav:[["My overview","/staff/dashboard"],["Members","/staff/members"],["Attendance","/staff/attendance"],["Trainers","/staff/trainers"],["Support","/staff/support"]],intro:"A clear view for your team.",description:"Staff access will follow the permissions configured by the gym owner."},
member:{name:"Member portal",label:"MEMBER",nav:[["My dashboard","/member/dashboard"],["My membership","/member/membership"],["Payments","/member/payments"],["Attendance","/member/attendance"],["Workouts","/member/workouts"],["Diet plan","/member/diet"],["Trainer","/member/trainer"],["Support","/member/support"]],intro:"Your membership, all in one place.",description:"Sign in to view your own membership, attendance, payments, and coaching plans."},
admin:{name:"Platform console",label:"SUPER ADMIN",nav:[["Overview","/admin/dashboard"],["Gyms","/admin/gyms"],["Users","/admin/users"],["Subscriptions","/admin/subscriptions"],["Plans","/admin/plans"],["Transactions","/admin/transactions"],["Support","/admin/support"],["SEO management","/admin/seo"],["Audit logs","/admin/audit-logs"],["Platform settings","/admin/settings/platform"]],intro:"A considered view of the GymOS platform.",description:"Platform records and controls will appear here after admin authentication and database setup."}
};
const titles:Record<string,string>={dashboard:"Overview",members:"Members","members/new":"Add a member","members/import":"Import members","membership-plans":"Membership plans",memberships:"Member subscriptions",attendance:"Attendance",trainers:"Trainers",workouts:"Workout plans",exercises:"Exercise library","diet-plans":"Diet plans",leads:"Leads","follow-ups":"Follow-ups",staff:"Staff",roles:"Roles and permissions",branches:"Branches",payments:"Payments",invoices:"Invoices",expenses:"Expenses",reports:"Reports",notifications:"Notifications",announcements:"Announcements",support:"Support",subscription:"SaaS subscription",settings:"Settings","settings/profile":"Profile","settings/gym":"Gym profile","settings/branding":"Branding","settings/security":"Security","settings/notifications":"Notification settings",profile:"My profile",membership:"My membership",diet:"Diet plan",trainer:"Trainer",gyms:"Gym organizations",users:"Platform users",subscriptions:"SaaS subscriptions",plans:"Plans",transactions:"Transactions",revenue:"Revenue",analytics:"Platform analytics","audit-logs":"Audit logs","settings/platform":"Platform settings"};
function isOwner(role:Role):boolean{return role==="owner"}
export default function PortalExperience({role,section}:{role:Role;section:string}){
 const c=config[role],key=section||"dashboard";
 if(isOwner(role))return <PortalAuthGate role="owner"><OwnerWorkspace section={key}/></PortalAuthGate>;
 const title=titles[key]??(key.split("/").pop()||c.name).replaceAll("-"," ").replace(/\b\w/g,s=>s.toUpperCase()),isHome=key==="dashboard",isSeo=role==="admin"&&key==="seo";
 return <PortalAuthGate role={role}><main className="portal"><aside className="portal-sidebar"><Link className="portal-brand" href="/"><span className="brand-mark">G</span>gymOS</Link><span className="portal-role">{c.label} WORKSPACE</span><nav>{c.nav.map(([name,url])=><Link className={(url.endsWith("/"+key)||isHome&&url.endsWith("/dashboard"))?"active":""} href={url} key={url}>{name}</Link>)}</nav><Link href="/support" className="portal-help">Help and support ↗</Link></aside><section className="portal-main"><header className="portal-topbar"><details className="portal-mobile-nav"><summary aria-label="Open workspace navigation">☰</summary><nav>{c.nav.map(([name,url])=><Link href={url} key={url}>{name}</Link>)}</nav></details><div><span className="portal-mobile-brand">GYMOS / </span>{c.name}<span className="top-sep">/</span>{title}</div><div className="portal-user"><span className="avatar">GK</span><span>Workspace preview</span></div></header><div className="portal-content">{isSeo?<SeoAdmin/>:<><div className="portal-title-row"><div><span className="section-kicker">{c.label} APPLICATION</span><h1>{isHome?c.intro:title}</h1><p>{c.description}</p></div>{role==="owner"&&<Link href="/app/members/new" className="btn btn-lime">Add member <span>+</span></Link>}</div>{isHome&&role==="owner"&&<div className="portal-setup"><div className="portal-setup-copy"><span className="section-kicker">FIRST STEPS</span><h2>Bring your gym into GymOS.</h2><p>Connect a gym profile and add your first branch to begin configuring this workspace.</p><Link href="/app/settings/gym" className="text-link">Set up gym profile →</Link></div><Image src="/images/features/member-journey.svg" alt="Member workspace illustration" width={420} height={290} unoptimized/></div>}<div className="portal-empty"><span className="empty-mark">✳</span><h2>{role==="member"?"Your personal workspace is waiting.":role==="admin"?"Platform data is not connected yet.":"No "+title.toLowerCase()+" records yet."}</h2><p>{role==="member"?"Sign in with your gym’s member account to see your own information.":"Connect the GymOS API and database to load real, tenant-scoped records here. Preview data is not presented as live business information."}</p>{role==="owner"?<Link href="/app/settings/gym" className="btn btn-outline">Open workspace setup →</Link>:role==="member"?<Link href="/login" className="btn btn-outline">Member sign in →</Link>:<Link href="/login" className="btn btn-outline">Secure sign in →</Link>}</div><div className="portal-footnote">Access controls and data isolation will be enforced by the connected server before this workspace is used for real business records.</div></>}</div></section></main></PortalAuthGate>
}












