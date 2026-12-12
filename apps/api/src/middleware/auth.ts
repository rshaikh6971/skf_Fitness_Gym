import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { UserRole } from "@prisma/client";
import { prisma } from "../lib/prisma";

const accessSecret=process.env.JWT_ACCESS_SECRET??(process.env.NODE_ENV==="production"?"":"local-development-access-secret-change-me");
type Claims=jwt.JwtPayload&{sub:string;role:UserRole;gymId:string|null};
export function authenticate(req:Request,res:Response,next:NextFunction){
 const value=req.header("authorization");
 const token=value?.startsWith("Bearer ")?value.slice(7):req.cookies?.gymos_access as string|undefined;
 if(!token)return res.status(401).json({error:"Authentication required."});
 if(!accessSecret)return res.status(500).json({error:"Authentication is not configured."});
 try{const claims=jwt.verify(token,accessSecret) as Claims;if(!claims.sub||!Object.values(UserRole).includes(claims.role))return res.status(401).json({error:"Invalid access token."});req.auth={userId:claims.sub,role:claims.role,gymId:claims.gymId??null};next()}
 catch{return res.status(401).json({error:"Invalid or expired access token."})}
}
export function requireRoles(...roles:UserRole[]){return (req:Request,res:Response,next:NextFunction)=>{if(!req.auth||!roles.includes(req.auth.role))return res.status(403).json({error:"You do not have permission to perform this action."});next()}}
export function requireGymTenant(req:Request,res:Response,next:NextFunction){
 void (async()=>{const auth=req.auth;if(!auth?.gymId||auth.role===UserRole.PLATFORM_ADMIN)return res.status(403).json({error:"A gym workspace is required."});
 const user=await prisma.user.findUnique({where:{id:auth.userId},select:{disabledAt:true,gymId:true,gym:{select:{status:true}}}});
 if(!user||user.disabledAt)return res.status(401).json({error:"Account is disabled or no longer available."});
 if(user.gymId!==auth.gymId||!user.gym||user.gym.status==="SUSPENDED"||user.gym.status==="INACTIVE")return res.status(403).json({error:"This gym workspace is unavailable."});
 next()})().catch(next);
}
export function requireGymPermission(key:string){
 return (req:Request,res:Response,next:NextFunction)=>{void (async()=>{if(!req.auth)return res.status(401).json({error:"Authentication required."});if(req.auth.role===UserRole.GYM_OWNER)return next();
 const assignment=await prisma.userRoleAssignment.findFirst({where:{userId:req.auth.userId,role:{gymId:req.auth.gymId??"",permissions:{some:{permission:{key}}}}},select:{userId:true}});
 if(!assignment)return res.status(403).json({error:"The assigned role does not grant this permission."});next()})().catch(next)};
}



