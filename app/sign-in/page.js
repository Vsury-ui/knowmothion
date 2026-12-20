import Link from "next/link";
import BrandMark from "../components/BrandMark";
import SignInForm from "./sign-in-form";

function IdeaPath() {
  return <div className="auth-path-card" aria-hidden="true"><span className="path-chip">IDEA</span><svg viewBox="0 0 320 110" fill="none"><path d="M20 78C76 78 71 23 129 23s49 65 103 65 42-43 68-43" stroke="#2F80ED" strokeWidth="2.5" strokeLinecap="round"/><circle cx="20" cy="78" r="5" fill="#2F80ED"/><circle cx="129" cy="23" r="5" fill="#B9F2E6" stroke="#2F80ED"/><rect x="284" y="34" width="32" height="24" rx="6" fill="#ECF0FF" stroke="#1567D3"/><path d="M291 51l6-7 5 5 4-3 4 5" stroke="#1567D3" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg><span className="path-chip path-chip-end">STORYBOARD</span></div>;
}

export default function SignInPage() {
  const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
  return (
    <main className="auth-page">
      <div className="auth-page-top"><Link href="/" aria-label="Knowmotion home"><BrandMark /></Link><span>Educator workspace</span></div>
      <div className="auth-content">
        <IdeaPath />
        <section className="auth-card">
          <span className="eyebrow">YOUR LESSON STUDIO</span>
          <h1>Welcome back<span className="title-period">.</span></h1>
          <p className="auth-intro">Sign in to continue your lesson storyboards and publishing queue.</p>
          <SignInForm googleEnabled={googleEnabled} />
          <p className="auth-signup">New to Knowmotion? <Link href="/sign-up">Create an account</Link></p>
        </section>
        <p className="auth-privacy"><span aria-hidden="true">⌑</span> Your lesson drafts and connected accounts stay private.</p>
      </div>
      <footer className="auth-footer"><span>Knowmotion Studio</span><div><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div></footer>
    </main>
  );
}
