import { createHash, randomUUID } from "node:crypto";
import { Router } from "express";
import { UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { authenticate } from "../middleware/auth";

const router = Router();
const accessSecret = process.env.JWT_ACCESS_SECRET ?? (process.env.NODE_ENV === "production" ? "" : "local-development-access-secret-change-me");
const refreshSecret = process.env.JWT_REFRESH_SECRET ?? (process.env.NODE_ENV === "production" ? "" : "local-development-refresh-secret-change-me");
const accessMinutes = 15;
const refreshDays = 30;
const tokenHash = (value: string) => createHash("sha256").update(value).digest("hex");
const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/api/v1/auth" };
const registerSchema = z.object({ name:z.string().trim().min(2).max(100), email:z.string().trim().email().max(254), password:z.string().min(10).max(128), gymName:z.string().trim().min(2).max(120) });
const loginSchema = z.object({ email:z.string().trim().email().max(254), password:z.string().min(1).max(128) });

function createPair(user:{id:string;platformRole:UserRole;gymId:string|null},familyId:string=randomUUID()) {
  if(!accessSecret||!refreshSecret) throw new Error("JWT secrets are required in production.");
  const accessToken=jwt.sign({role:user.platformRole,gymId:user.gymId},accessSecret,{subject:user.id,expiresIn:accessMinutes*60});
  const refreshToken=jwt.sign({familyId},refreshSecret,{subject:user.id,expiresIn:refreshDays*24*60*60});
  return {accessToken,refreshToken,familyId};
}
async function saveRefresh(userId:string,token:string,familyId:string){
  const payload=jwt.decode(token) as jwt.JwtPayload;
  await prisma.refreshToken.create({data:{userId,tokenHash:tokenHash(token),familyId,expiresAt:new Date((payload.exp??0)*1000)}});
}
function cookie(res:import("express").Response,accessToken:string,refreshToken:string){res.cookie("gymos_access",accessToken,{...cookieOptions,path:"/api/v1",maxAge:accessMinutes*60*1000});res.cookie("gymos_refresh",refreshToken,{...cookieOptions,maxAge:refreshDays*24*60*60*1000})}
function clearCookie(res:import("express").Response){res.clearCookie("gymos_access",{...cookieOptions,path:"/api/v1"});res.clearCookie("gymos_refresh",cookieOptions)}

router.post("/register",async(req,res,next)=>{
  try{
    const input=registerSchema.parse(req.body),email=input.email.toLowerCase();
    const existing=await prisma.user.findUnique({where:{email},select:{id:true}});
    if(existing)return res.status(409).json({error:"An account already exists for this email."});
    const plan=await prisma.saasPlan.findUnique({where:{code:"STARTER"}});
    if(!plan)return res.status(503).json({error:"Workspace plans are not configured yet."});
    const slugBase=input.gymName.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,48)||"gym";
    const trialEndsAt=new Date(Date.now()+14*24*60*60*1000);
    const passwordHash=await bcrypt.hash(input.password,12);
    const created=await prisma.$transaction(async tx=>{
      const gym=await tx.gym.create({data:{name:input.gymName,slug:slugBase+"-"+randomUUID().slice(0,8),status:"TRIAL"}});
      const user=await tx.user.create({data:{name:input.name,email,passwordHash,platformRole:UserRole.GYM_OWNER,gymId:gym.id}});
      await tx.saasSubscription.create({data:{gymId:gym.id,planId:plan.id,status:"TRIALING",trialEndsAt}});
      return user;
    });
    const tokens=createPair(created);
    await saveRefresh(created.id,tokens.refreshToken,tokens.familyId);
    cookie(res,tokens.accessToken,tokens.refreshToken);
    return res.status(201).json({accessToken:tokens.accessToken,expiresIn:accessMinutes*60,user:{id:created.id,name:created.name,email:created.email,role:created.platformRole,gymId:created.gymId},workspace:{trialEndsAt:trialEndsAt.toISOString()}});
  }catch(error){next(error)}
});

router.post("/login",async(req,res,next)=>{
  try{
    const input=loginSchema.parse(req.body),user=await prisma.user.findUnique({where:{email:input.email.toLowerCase()}});
    if(!user||user.disabledAt||!(await bcrypt.compare(input.password,user.passwordHash)))return res.status(401).json({error:"Email or password is incorrect."});
    const tokens=createPair(user);await saveRefresh(user.id,tokens.refreshToken,tokens.familyId);cookie(res,tokens.accessToken,tokens.refreshToken);
    return res.json({accessToken:tokens.accessToken,expiresIn:accessMinutes*60,user:{id:user.id,name:user.name,email:user.email,role:user.platformRole,gymId:user.gymId}});
  }catch(error){next(error)}
});

router.post("/refresh",async(req,res,next)=>{
  try{
    const raw=req.cookies?.gymos_refresh as string|undefined;
    if(!raw||!refreshSecret)return res.status(401).json({error:"Refresh token is required."});
    const claims=jwt.verify(raw,refreshSecret) as jwt.JwtPayload&{familyId?:string};
    if(!claims.sub||!claims.familyId)return res.status(401).json({error:"Invalid refresh token."});
    const stored=await prisma.refreshToken.findUnique({where:{tokenHash:tokenHash(raw)},include:{user:true}});
    if(!stored||stored.userId!==claims.sub)return res.status(401).json({error:"Refresh token is no longer valid."});
    if(stored.revokedAt){
      await prisma.refreshToken.updateMany({where:{familyId:stored.familyId,revokedAt:null},data:{revokedAt:new Date()}});
      clearCookie(res);return res.status(401).json({error:"Refresh token reuse detected. Sign in again."});
    }
    if(stored.expiresAt<new Date()||stored.user.disabledAt){clearCookie(res);return res.status(401).json({error:"Refresh token expired."})}
    const pair=createPair(stored.user,stored.familyId);
    const rotated=await prisma.$transaction(async tx=>{
      const claimed=await tx.refreshToken.updateMany({where:{id:stored.id,revokedAt:null},data:{revokedAt:new Date()}});
      if(claimed.count!==1)return false;
      await tx.refreshToken.create({data:{userId:stored.userId,tokenHash:tokenHash(pair.refreshToken),familyId:pair.familyId,expiresAt:new Date(Date.now()+refreshDays*24*60*60*1000)}});
      return true;
    });
    if(!rotated){clearCookie(res);return res.status(401).json({error:"Refresh token has already been used. Sign in again."})}
    cookie(res,pair.accessToken,pair.refreshToken);return res.json({accessToken:pair.accessToken,expiresIn:accessMinutes*60});
  }catch(error){clearCookie(res);if(error instanceof jwt.JsonWebTokenError)return res.status(401).json({error:"Refresh token is invalid or expired."});next(error)}
});

router.post("/logout",async(req,res,next)=>{
  try{const raw=req.cookies?.gymos_refresh as string|undefined;if(raw)await prisma.refreshToken.updateMany({where:{tokenHash:tokenHash(raw),revokedAt:null},data:{revokedAt:new Date()}});clearCookie(res);return res.status(204).end()}catch(error){next(error)}
});

router.get("/me",authenticate,async(req,res,next)=>{
  try{const user=await prisma.user.findUnique({where:{id:req.auth!.userId},select:{id:true,name:true,email:true,platformRole:true,gymId:true,gym:{select:{name:true,slug:true}}}});if(!user)return res.status(401).json({error:"Account not found."});return res.json({user})}catch(error){next(error)}
});

export default router;





