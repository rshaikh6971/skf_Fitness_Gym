"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type PortalRole="owner"|"staff"|"member"|"admin";
const roleValues:Record<PortalRole,string>={owner:"GYM_OWNER",staff:"GYM_STAFF",member:"GYM_MEMBER",admin:"PLATFORM_ADMIN"};
export default function PortalAuthGate({role,children}:{role:PortalRole;children:React.ReactNode}){
 const [state,setState]=useState<"checking"|"ready"|"error">("checking"),[message,setMessage]=useState("");
 useEffect(()=>{
  let alive=true;
  async function check(){
   const api=process.env.NEXT_PUBLIC_API_URL??"http://localhost:4000";
   try{
    let response=await fetch(api+"/api/v1/auth/me",{credentials:"include",cache:"no-store"});
    if(!response.ok){const refresh=await fetch(api+"/api/v1/auth/refresh",{method:"POST",credentials:"include",cache:"no-store"});if(refresh.ok)response=await fetch(api+"/api/v1/auth/me",{credentials:"include",cache:"no-store"})}
    if(!response.ok){window.location.replace(role==="admin"?"/admin/login":"/login");return}
    const result=await response.json();
    if(result.user?.platformRole!==roleValues[role]){window.location.replace(role==="admin"?"/admin/login":"/login");return}
    if(alive)setState("ready");
   }catch{if(alive){setMessage("The GymOS API is unavailable. Start the API to verify this workspace session.");setState("error")}}
  }
  void check();
  return ()=>{alive=false};
 },[role]);
 if(state==="ready")return children;
 return <main className="portal-auth-state"><span className="section-kicker">{role==="admin"?"SECURE ADMIN CONSOLE":"SECURE WORKSPACE"}</span><h1>{state==="checking"?"Checking your session…":"We couldn’t verify access."}</h1><p>{state==="checking"?"Confirming your GymOS account before showing workspace information.":message}</p><Link href={role==="admin"?"/admin/login":"/login"} className="btn btn-outline">{state==="checking"?"Return to sign in":"Try sign in again"} →</Link></main>
}


