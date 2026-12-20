"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "../../lib/auth-client.js";

export default function SignUpForm() {
  const router = useRouter();
  const [name, setName] = useState("");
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
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        callbackURL: "/",
      });
      if (error) {
        setMessage(error.status === 503
          ? "Authentication is not configured yet. Add the local MongoDB and Better Auth settings first."
          : "We couldn't create your account. Check your details and try again.");
        return;
      }
      router.replace("/");
      router.refresh();
    } catch {
      setMessage("The sign-up service could not be reached. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="sign-in-form" onSubmit={handleSubmit}>
      <label htmlFor="name">Name</label>
      <input id="name" name="name" type="text" autoComplete="name" placeholder="Your name" minLength={1} maxLength={80} value={name} onChange={(event) => setName(event.target.value)} required />
      <label htmlFor="email">Email address</label>
      <input id="email" name="email" type="email" autoComplete="email" placeholder="name@school.edu" value={email} onChange={(event) => setEmail(event.target.value)} required />
      <label htmlFor="password">Password</label>
      <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} maxLength={128} placeholder="At least 8 characters" value={password} onChange={(event) => setPassword(event.target.value)} required />
      <button className="button button-primary sign-in-submit" type="submit" disabled={pending}>{pending ? "Creating account…" : "Create account"}</button>
      {message && <p className="auth-inline-message" role="status">{message}</p>}
    </form>
  );
}
