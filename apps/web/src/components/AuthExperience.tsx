"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

const config:Record<string,{title:string;copy:string;button:string;register?:boolean;password?:boolean}>={
login:{title:"Welcome back.",copy:"Sign in to continue to your GymOS workspace.",button:"Sign in",password:true},
register:{title:"Create your GymOS account.",copy:"Start with an owner account for your fitness business.",button:"Create account",register:true,password:true},
"forgot-password":{title:"Reset your password.",copy:"Enter your account email and we’ll help you get back in.",button:"Send reset instructions"},
"reset-password":{title:"Choose a new password.",copy:"Use a unique password to secure your account.",button:"Update password",password:true},
"verify-email":{title:"Check your inbox.",copy:"Verify your email address to continue setting up your account.",button:"Resend verification"},
"accept-invitation":{title:"Join your team.",copy:"Accept your invitation to access your GymOS workspace.",button:"Accept invitation",password:true},
onboarding:{title:"Set up your gym workspace.",copy:"Add your business details to start shaping your GymOS workspace.",button:"Continue setup",register:true,password:true},
"select-plan":{title:"Choose a plan for your gym.",copy:"Review the available options for your organization.",button:"Continue to plan"},
"admin-login":{title:"Admin sign in.",copy:"Sign in to manage the GymOS platform and SEO settings.",button:"Sign in to admin",password:true}
};
export default function AuthExperience({route}:{route:string}){
 const router=useRouter();
 const item=config[route]??{title:"Welcome to GymOS.",copy:"Continue to your GymOS workspace.",button:"Continue"};
 const [message,setMessage]=useState(""),[busy,setBusy]=useState(false);
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();
  const authRoute=route==="admin-login"?"login":route;
  if(authRoute!=="login"&&authRoute!=="register"){setMessage("This account flow is not connected yet.");return}
  setBusy(true);setMessage("");
  const fields=new FormData(e.currentTarget);
  const body={email:String(fields.get("email")??""),password:String(fields.get("password")??""),...(authRoute==="register"?{name:String(fields.get("name")??""),gymName:String(fields.get("gym")??"")}:{})};
  try{
   const api=process.env.NEXT_PUBLIC_API_URL??"http://localhost:4000";
   const response=await fetch(api+"/api/v1/auth/"+authRoute,{method:"POST",headers:{"Content-Type":"application/json"},credentials:"include",body:JSON.stringify(body)});
   const result=await response.json();
   if(!response.ok){setMessage(result.error??"We could not complete the request.");return}
   if(route==="admin-login"&&result.user?.role!=="PLATFORM_ADMIN"){setMessage("This account does not have platform administrator access.");return}
   const destination=result.user?.role==="PLATFORM_ADMIN"?"/admin/dashboard":result.user?.role==="GYM_MEMBER"?"/member/dashboard":result.user?.role==="GYM_STAFF"?"/staff/dashboard":"/app/dashboard";
   router.replace(destination);
  }catch{setMessage("The GymOS API could not be reached. Start the API and check the local environment settings.")}
  finally{setBusy(false)}
 }
 return <main className="auth-page"><section className="auth-aside"><Link className="auth-logo" href="/"><span className="brand-mark">G</span>gymOS</Link><div><span className="section-kicker">A clearer way to run your gym</span><h1>More time for<br/>the people who<br/>make your <em>gym.</em></h1><p>Give your team more time for member relationships, thoughtful follow-ups, and the moments that keep people coming back.</p><p>Bring member records, team workflows, and daily business operations into one clear workspace.</p></div><div className="auth-aside-foot">Everything your gym needs. One powerful platform.</div></section><section className="auth-main"><Link href="/" className="auth-back">← Back to GymOS</Link><div className="auth-card"><span className="section-kicker">GYMOS WORKSPACE</span><h2>{item.title}</h2><p>{item.copy}</p>{message&&<div className="notice" role="status">{message}</div>}<form className="auth-form" onSubmit={submit}>{item.register&&<><label>Your name<input name="name" autoComplete="name" required placeholder="Your full name"/></label><label>Gym or studio name<input name="gym" required placeholder="Your fitness business"/></label></>}<label>Work email<input name="email" type="email" autoComplete="email" required placeholder="you@gym.com"/></label>{item.password&&<label>Password<input name="password" type="password" autoComplete={route==="login"?"current-password":"new-password"} minLength={route==="login"?1:10} required placeholder={route==="login"?"Your password":"At least 10 characters"}/></label>}{route==="login"&&<div className="auth-options"><label className="check-label"><input type="checkbox"/> Remember me</label><Link href="/forgot-password">Forgot password?</Link></div>}{route==="select-plan"&&<label>Plan<select name="plan"><option>Starter</option><option>Professional</option><option>Enterprise</option></select></label>}<button className="btn btn-lime" type="submit" disabled={busy}>{busy?"Please wait…":item.button} <span>→</span></button><small>{route==="login"||route==="register"?"Protected by a short-lived access token and HTTP-only refresh cookie.":"This account flow is not connected yet."}</small></form>{route==="login"?<p className="auth-switch">New to GymOS? <Link href="/register">Create an account</Link></p>:route==="register"?<p className="auth-switch">Already have an account? <Link href="/login">Sign in</Link></p>:<p className="auth-switch"><Link href="/login">Return to sign in</Link></p>}<p className="auth-legal">By continuing, you agree to our <Link href="/legal/terms-of-service">Terms</Link> and <Link href="/legal/privacy-policy">Privacy Policy</Link>.</p></div></section></main>
}


