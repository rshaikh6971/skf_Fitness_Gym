import { randomUUID } from "node:crypto";
import { MemberStatus, UserRole } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { authenticate, requireGymPermission, requireGymTenant, requireRoles } from "../middleware/auth";
import { prisma } from "../lib/prisma";

const router=Router();
const roles=[UserRole.GYM_OWNER,UserRole.GYM_STAFF];
const createSchema=z.object({name:z.string().trim().min(2).max(120),email:z.string().trim().email().max(254).optional().nullable(),phone:z.string().trim().max(40).optional().nullable(),branchId:z.string().optional().nullable(),status:z.nativeEnum(MemberStatus).default(MemberStatus.PENDING)});
const updateSchema=createSchema.partial();
const pageSchema=z.object({page:z.coerce.number().int().min(1).default(1),limit:z.coerce.number().int().min(1).max(100).default(25),search:z.string().trim().max(120).optional(),status:z.nativeEnum(MemberStatus).optional(),branchId:z.string().optional()});
router.use(authenticate,requireGymTenant,requireRoles(...roles));

async function branchScope(userId:string,role:UserRole,gymId:string){
 if(role!==UserRole.GYM_STAFF)return null;
 const rows=await prisma.userBranch.findMany({where:{userId,branch:{gymId}},select:{branchId:true}});
 return rows.map(r=>r.branchId);
}
async function validateBranch(gymId:string,branchId:string|undefined|null,allowed:string[]|null){
 if(!branchId)return;
 if(allowed&&!allowed.includes(branchId))throw Object.assign(new Error("Branch access denied."),{statusCode:403});
 const branch=await prisma.gymBranch.findFirst({where:{id:branchId,gymId,archivedAt:null},select:{id:true}});
 if(!branch)throw Object.assign(new Error("Branch is not accessible in this gym workspace."),{statusCode:403});
}
router.get("/",requireGymPermission("members.view"),async(req,res,next)=>{
 try{
 const input=pageSchema.parse(req.query),gymId=req.auth!.gymId!,allowed=await branchScope(req.auth!.userId,req.auth!.role,req.auth!.gymId!);
 if(input.branchId&&allowed&&!allowed.includes(input.branchId))return res.status(403).json({error:"Branch access denied."});
 const where={gymId,archivedAt:null,...(input.status?{status:input.status}:{}),...(input.branchId?{branchId:input.branchId}:allowed?{branchId:{in:allowed}}:{}),...(input.search?{OR:[{name:{contains:input.search,mode:"insensitive" as const}},{email:{contains:input.search,mode:"insensitive" as const}},{phone:{contains:input.search}}]}:{})};
 const [items,total]=await prisma.$transaction([prisma.member.findMany({where,skip:(input.page-1)*input.limit,take:input.limit,orderBy:{createdAt:"desc"},select:{id:true,memberCode:true,name:true,email:true,phone:true,status:true,joinedAt:true,branchId:true,createdAt:true}}),prisma.member.count({where})]);
 return res.json({items,page:input.page,limit:input.limit,total});
 }catch(error){next(error)}
});

router.post("/",requireGymPermission("members.create"),async(req,res,next)=>{
 try{
 const input=createSchema.parse(req.body),gymId=req.auth!.gymId!,allowed=await branchScope(req.auth!.userId,req.auth!.role,req.auth!.gymId!);
 await validateBranch(gymId,input.branchId,allowed);
 if(input.email){const duplicate=await prisma.member.findFirst({where:{gymId,email:input.email.toLowerCase(),archivedAt:null},select:{id:true}});if(duplicate)return res.status(409).json({error:"A member with this email already exists in your gym."})}
 const member=await prisma.$transaction(async tx=>{
 const created=await tx.member.create({data:{gymId,branchId:input.branchId??null,name:input.name,email:input.email?.toLowerCase()??null,phone:input.phone??null,status:input.status,memberCode:"G-"+randomUUID().slice(0,10).toUpperCase()}});
 await tx.auditLog.create({data:{gymId,actorId:req.auth!.userId,action:"member.created",entity:"Member",entityId:created.id}});
 return created;
 });
 return res.status(201).json({member});
 }catch(error){next(error)}
});

router.get("/:id",requireGymPermission("members.view"),async(req,res,next)=>{
 try{
 const allowed=await branchScope(req.auth!.userId,req.auth!.role,req.auth!.gymId!);
 const member=await prisma.member.findFirst({where:{id:req.params.id,gymId:req.auth!.gymId!,archivedAt:null,...(allowed?{branchId:{in:allowed}}:{})},select:{id:true,memberCode:true,name:true,email:true,phone:true,status:true,joinedAt:true,branchId:true,createdAt:true,updatedAt:true}});
 if(!member)return res.status(404).json({error:"Member not found."});
 return res.json({member});
 }catch(error){next(error)}
});

router.patch("/:id",requireGymPermission("members.update"),async(req,res,next)=>{
 try{
 const input=updateSchema.parse(req.body),gymId=req.auth!.gymId!,allowed=await branchScope(req.auth!.userId,req.auth!.role,req.auth!.gymId!);
 await validateBranch(gymId,input.branchId,allowed);
 const current=await prisma.member.findFirst({where:{id:req.params.id,gymId,archivedAt:null,...(allowed?{branchId:{in:allowed}}:{})},select:{id:true}});
 if(!current)return res.status(404).json({error:"Member not found."});
 if(input.email){const duplicate=await prisma.member.findFirst({where:{gymId,email:input.email.toLowerCase(),archivedAt:null,id:{not:current.id}},select:{id:true}});if(duplicate)return res.status(409).json({error:"A member with this email already exists in your gym."})}
 const member=await prisma.member.update({where:{id:current.id},data:{...(input.name!==undefined?{name:input.name}:{}),...(input.email!==undefined?{email:input.email?.toLowerCase()??null}:{}),...(input.phone!==undefined?{phone:input.phone}:{}),...(input.status!==undefined?{status:input.status}:{}),...(input.branchId!==undefined?{branchId:input.branchId??null}:{})},select:{id:true,memberCode:true,name:true,email:true,phone:true,status:true,joinedAt:true,branchId:true,updatedAt:true}});
 await prisma.auditLog.create({data:{gymId,actorId:req.auth!.userId,action:"member.updated",entity:"Member",entityId:member.id}});
 return res.json({member});
 }catch(error){next(error)}
});

router.delete("/:id",requireGymPermission("members.archive"),async(req,res,next)=>{
 try{
 const gymId=req.auth!.gymId!,allowed=await branchScope(req.auth!.userId,req.auth!.role,req.auth!.gymId!);
 const member=await prisma.member.findFirst({where:{id:req.params.id,gymId,archivedAt:null,...(allowed?{branchId:{in:allowed}}:{})},select:{id:true}});
 if(!member)return res.status(404).json({error:"Member not found."});
 await prisma.$transaction([prisma.member.update({where:{id:member.id},data:{status:MemberStatus.ARCHIVED,archivedAt:new Date()}}),prisma.auditLog.create({data:{gymId,actorId:req.auth!.userId,action:"member.archived",entity:"Member",entityId:member.id}})]);
 return res.status(204).end();
 }catch(error){next(error)}
});

export default router;



