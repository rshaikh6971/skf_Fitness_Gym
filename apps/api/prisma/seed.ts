import { PrismaClient } from "@prisma/client";
const prisma=new PrismaClient();
const plans=[
{code:"STARTER",name:"Starter",monthlyPrice:"1499.00",yearlyPrice:"14990.00",memberLimit:100,staffLimit:2,branchLimit:1},
{code:"PROFESSIONAL",name:"Professional",monthlyPrice:"3999.00",yearlyPrice:"39990.00",memberLimit:500,staffLimit:10,branchLimit:3},
{code:"ENTERPRISE",name:"Enterprise",monthlyPrice:"0.00",yearlyPrice:"0.00",memberLimit:null,staffLimit:null,branchLimit:null}
];
const permissions=["members.view","members.create","members.update","members.archive","attendance.view","attendance.manage","payments.view","payments.create","staff.manage","reports.view"];
const publicSeoRoutes=["","about","contact","pricing","book-demo","get-started","why-gymos","integrations","customers","careers","partners","security","changelog","whats-new","features","solutions","features/gym-management","features/member-management","features/membership-management","features/attendance","features/payments","features/trainer-management","features/workout-management","features/diet-management","features/staff-management","features/gym-crm","features/multi-branch","features/analytics","features/automation","features/member-portal","features/business-management","solutions/fitness-gyms","solutions/personal-training","solutions/fitness-studios","solutions/crossfit-gyms","solutions/yoga-studios","solutions/multi-location-gyms","solutions/small-gyms","solutions/enterprise-fitness","support","support/help-center","support/contact","support/submit-ticket","support/system-status","support/faq","support/getting-started","support/account-help","support/billing-help","support/technical-help","support/feature-requests","legal","legal/privacy-policy","legal/terms-of-service","legal/cookie-policy","legal/refund-policy","legal/cancellation-policy","legal/acceptable-use-policy","legal/data-processing-agreement","legal/service-level-agreement","legal/security-policy","legal/disclaimer","legal/gdpr","legal/data-retention"];
async function main(){
for(const plan of plans)await prisma.saasPlan.upsert({where:{code:plan.code},create:plan,update:plan});
for(const key of permissions)await prisma.permission.upsert({where:{key},create:{key},update:{}});
for(const route of publicSeoRoutes){const slug=route||"home",name=slug?slug.split("/").at(-1)!.replace(/-/g," ").replace(/\b\w/g,s=>s.toUpperCase()):"Home";await prisma.seoPage.upsert({where:{scopeSlug:`global:${slug}`},create:{scopeSlug:`global:${slug}`,slug,name,url:route?`/${route}`:"/",metaTitle:null,description:null},update:{}})}
console.log("Seeded GymOS plans, permission catalog, and public SEO page records without overwriting existing SEO data.");
}
main().catch(error=>{console.error(error);process.exitCode=1}).finally(()=>prisma.$disconnect());
