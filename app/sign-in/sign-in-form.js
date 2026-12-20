"use client";

import { useState } from "react";
import Link from "next/link";

export default function SignInForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    setMessage("Authentication is not connected yet. Your information was not sent.");
  }

  return (
    <form className="sign-in-form" onSubmit={handleSubmit}>
      <label htmlFor="email">Email address</label>
      <input id="email" name="email" type="email" autoComplete="email" placeholder="name@school.edu" value={email} onChange={(event) => setEmail(event.target.value)} required />
      <div className="password-label-row"><label htmlFor="password">Password</label><Link href="/forgot-password">Forgot password?</Link></div>
      <div className="password-input-wrap"><input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" minLength={8} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} required /><button type="button" className="password-toggle" onClick={() => setShowPassword((shown) => !shown)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? "Hide" : "Show"}</button></div>
      <label className="remember-row"><input type="checkbox" name="rememberMe" defaultChecked /><span>Remember me on this device</span></label>
      <button className="button button-primary sign-in-submit" type="submit">Sign in</button>
      {message && <p className="auth-inline-message" role="status">{message}</p>}
      <div className="auth-divider"><span />or<span /></div>
      <button type="button" className="button button-google" onClick={() => setMessage("Google sign-in is not connected yet. No account information was sent.")}><span className="google-mark" aria-hidden="true">G</span> Continue with Google</button>
    </form>
  );
}
