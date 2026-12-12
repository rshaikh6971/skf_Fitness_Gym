import { PrismaClient } from "@prisma/client";
const prisma=new PrismaClient();
const plans=[
{code:"STARTER",name:"Starter",monthlyPrice:"1499.00",yearlyPrice:"14990.00",memberLimit:100,staffLimit:2,branchLimit:1},
{code:"PROFESSIONAL",name:"Professional",monthlyPrice:"3999.00",yearlyPrice:"39990.00",memberLimit:500,staffLimit:10,branchLimit:3},
{code:"ENTERPRISE",name:"Enterprise",monthlyPrice:"0.00",yearlyPrice:"0.00",memberLimit:null,staffLimit:null,branchLimit:null}
];
const permissions=["members.view","members.create","members.update","members.archive","attendance.view","attendance.manage","payments.view","payments.create","staff.manage","reports.view"];
async function main(){
for(const plan of plans)await prisma.saasPlan.upsert({where:{code:plan.code},create:plan,update:plan});
for(const key of permissions)await prisma.permission.upsert({where:{key},create:{key},update:{}});
console.log("Seeded GymOS SaaS plans and permission catalog.");
}
main().catch(error=>{console.error(error);process.exitCode=1}).finally(()=>prisma.$disconnect());
