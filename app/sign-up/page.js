import Link from "next/link";
import BrandMark from "../components/BrandMark";

export default function SignUpPage() {
  return <main className="auth-page"><div className="auth-page-top"><Link href="/" aria-label="Knowmotion home"><BrandMark /></Link><span>Educator workspace</span></div><section className="auth-card recovery-placeholder"><span className="eyebrow">CREATE YOUR ACCOUNT</span><h1>Start your lesson studio<span className="title-period">.</span></h1><p className="auth-intro">Account creation will be connected when the authentication provider and email-verification policy are finalized.</p><Link className="button button-secondary" href="/sign-in">Back to sign in</Link></section><footer className="auth-footer"><span>Knowmotion Studio</span><div><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div></footer></main>;
}
