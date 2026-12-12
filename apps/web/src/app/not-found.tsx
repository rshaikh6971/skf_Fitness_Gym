import Link from "next/link";
import { SiteFooter,SiteHeader } from "../components/SiteShell";
export default function NotFound(){return <><SiteHeader/><main className="not-found"><span className="section-kicker">404 · PAGE NOT FOUND</span><h1>That page took a different route.</h1><p>The link may have changed, or the page may not be part of this GymOS preview yet.</p><Link href="/" className="btn btn-lime">Return home →</Link></main><SiteFooter/></>}


