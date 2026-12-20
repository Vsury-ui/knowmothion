"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "../../lib/auth-client.js";

export default function SignInForm({ googleEnabled = false }) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    setMessage("");
    setPending(true);
    try {
      const { error } = await authClient.signIn.email({
        email: email.trim(),
        password,
        rememberMe: event.currentTarget.elements.rememberMe.checked,
        callbackURL: "/",
      });
      if (error) {
        setMessage(error.status === 503
          ? "Authentication is not configured yet. Add the local MongoDB and Better Auth settings first."
          : "We couldn't sign you in. Check your email and password, then try again.");
        return;
      }
      router.replace("/");
      router.refresh();
    } catch {
      setMessage("The sign-in service could not be reached. Please try again.");
    } finally {
      setPending(false);
    }
  }

  async function handleGoogleSignIn() {
    setMessage("");
    setPending(true);
    try {
      const { error } = await authClient.signIn.social({ provider: "google", callbackURL: "/" });
      if (error) setMessage("Google sign-in could not start. Please try again.");
    } catch {
      setMessage("The sign-in service could not be reached. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="sign-in-form" onSubmit={handleSubmit}>
      <label htmlFor="email">Email address</label>
      <input id="email" name="email" type="email" autoComplete="email" placeholder="name@school.edu" value={email} onChange={(event) => setEmail(event.target.value)} required />
      <div className="password-label-row"><label htmlFor="password">Password</label><Link href="/forgot-password">Forgot password?</Link></div>
      <div className="password-input-wrap"><input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" minLength={8} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} required /><button type="button" className="password-toggle" onClick={() => setShowPassword((shown) => !shown)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? "Hide" : "Show"}</button></div>
      <label className="remember-row"><input type="checkbox" name="rememberMe" defaultChecked /><span>Remember me on this device</span></label>
      <button className="button button-primary sign-in-submit" type="submit" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
      {message && <p className="auth-inline-message" role="status">{message}</p>}
      <div className="auth-divider"><span />or<span /></div>
      <button type="button" className="button button-google" onClick={handleGoogleSignIn} disabled={pending || !googleEnabled} title={googleEnabled ? undefined : "Add Google OAuth credentials to enable this option"}>
        <span className="google-mark" aria-hidden="true">G</span>{googleEnabled ? "Continue with Google" : "Google sign-in needs setup"}
      </button>
    </form>
  );
}
