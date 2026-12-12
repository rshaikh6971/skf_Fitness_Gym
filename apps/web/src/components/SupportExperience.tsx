"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
const guides=[
["getting-started","Getting started","Set up your gym and invite your first teammates."],
["account-help","Account help","Sign-in, profile details, invitations, and account access."],
["billing-help","Billing help","Plans, invoices, payment methods, and renewals."],
["technical-help","Technical help","Troubleshoot your workspace and report a product issue."],
["feature-requests","Feature requests","Share a workflow you would like GymOS to support."],
["faq","Frequently asked questions","Quick answers about GymOS and the workspace."]
];
export default function SupportExperience({slug}:{slug:string}){
 const [query,setQuery]=useState(""),[sent,setSent]=useState(false);
 const rows=useMemo(()=>guides.filter(g=>g.join(" ").toLowerCase().includes(query.toLowerCase())),[query]);
 const title=slug==="help-center"?"Help center":slug==="submit-ticket"?"Submit a support ticket":slug==="tickets"?"Your support tickets":slug==="system-status"?"System status":slug?slug.replaceAll("-"," "):"How can we help?";
 function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();setSent(true)}
 return <main className="support-page"><section className="support-hero"><div><span className="section-kicker">GYMOS SUPPORT</span><h1>{title}</h1><p>Find practical guidance for your workspace, your team, and your members.</p><label className="support-search"><span aria-hidden="true">⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search help articles" aria-label="Search help articles"/></label></div><Image src="/images/support/support-desk.svg" alt="GymOS help desk illustration" width={350} height={250} unoptimized/></section>
 {slug==="submit-ticket"||slug==="contact"?<section className="ticket-layout"><div><span className="section-kicker">WE’RE HERE TO HELP</span><h2>Tell us what’s going on.</h2><p>Share the details so the right team can understand your request.</p><Image src="/images/support/support-desk.svg" alt="Support desk illustration" width={300} height={214} unoptimized/></div><form className="ticket-form" onSubmit={submit}>{sent&&<div className="notice">Preview form submitted locally. Ticket delivery is not connected yet.</div>}<label>Category<select required><option>Choose a category</option><option>Account</option><option>Billing</option><option>Technical issue</option><option>Feature request</option></select></label><label>Priority<select><option>Normal</option><option>High</option><option>Low</option></select></label><label>Subject<input required placeholder="A short summary"/></label><label>Details<textarea required rows={5} placeholder="Describe what you need help with"/></label><label>Attachment<input type="file" accept="image/*,.pdf"/></label><button className="btn btn-lime">Submit ticket →</button><small>This preview does not upload files or send a ticket to GymOS.</small></form></section>:slug==="system-status"?<section className="status-preview"><div className="status-indicator"/>No live service data is connected. System status monitoring will appear here.</section>:<section className="help-content"><div className="help-intro"><span className="section-kicker">BROWSE BY TOPIC</span><h2>Find the next helpful step.</h2></div><div className="help-grid">{rows.map(([key,name,desc])=><Link href={"/support/"+key} className="help-card" key={key}><span className="help-icon">↗</span><h3>{name}</h3><p>{desc}</p><span className="text-link">Explore articles →</span></Link>)}</div>{rows.length===0&&<p>No topics match “{query}”. Try a different search.</p>}<div className="support-bottom"><div><b>Need a hand with something specific?</b><p>Send a request to the support team.</p></div><Link className="btn btn-outline" href="/support/submit-ticket">Submit a ticket →</Link></div></section>}
 </main>
}


