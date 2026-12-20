"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "../../lib/auth-client.js";

export default function SignOutButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function signOut() {
    setPending(true);
    setMessage("");
    try {
      const { error } = await authClient.signOut();
      if (error) {
        setMessage("Sign out failed. Please try again.");
        return;
      }
      router.replace("/sign-in");
      router.refresh();
    } catch {
      setMessage("The sign-out service could not be reached.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="profile-menu">
      <button className="icon-button profile-menu-button" type="button" aria-label="Account menu" aria-expanded={open} onClick={() => setOpen((value) => !value)}>•••</button>
      {open && <div className="profile-menu-popover" role="dialog" aria-label="Account menu">
        <p>Sign out of Knowmotion?</p>
        {message && <span className="profile-menu-error" role="status">{message}</span>}
        <div><button type="button" className="button button-secondary" onClick={() => setOpen(false)} disabled={pending}>Cancel</button><button type="button" className="button button-primary" onClick={signOut} disabled={pending}>{pending ? "Signing out…" : "Sign out"}</button></div>
      </div>}
    </div>
  );
}
