import Link from "next/link";
import BrandMark from "../components/BrandMark";
import SignUpForm from "./sign-up-form";

export default function SignUpPage() {
  return <main className="auth-page"><div className="auth-page-top"><Link href="/" aria-label="Knowmotion home"><BrandMark /></Link><span>Educator workspace</span></div><section className="auth-card recovery-placeholder"><span className="eyebrow">CREATE YOUR ACCOUNT</span><h1>Start your lesson studio<span className="title-period">.</span></h1><p className="auth-intro">Create an account for your private lesson studio.</p><SignUpForm /><p className="auth-signup">Already have an account? <Link href="/sign-in">Sign in</Link></p></section><footer className="auth-footer"><span>Knowmotion Studio</span><div><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div></footer></main>;
}
