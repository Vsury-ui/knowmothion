import Link from "next/link";
import BrandMark from "../components/BrandMark";

export default function ForgotPasswordPage() {
  return <main className="auth-page"><div className="auth-page-top"><Link href="/" aria-label="Knowmotion home"><BrandMark /></Link><span>Account recovery</span></div><section className="auth-card recovery-placeholder"><span className="eyebrow">ACCOUNT RECOVERY</span><h1>Reset your password<span className="title-period">.</span></h1><p className="auth-intro">Password recovery needs an email delivery provider before reset links can be sent.</p><Link className="button button-secondary" href="/sign-in">Back to sign in</Link></section><footer className="auth-footer"><span>Knowmotion Studio</span><div><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div></footer></main>;
}
