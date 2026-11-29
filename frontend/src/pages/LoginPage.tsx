import { useState, type FormEvent } from "react";
import { LifeBuoy, ArrowRight, ShieldCheck } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { login, register, session } from "../lib/api";
import type { User } from "../types";

export default function LoginPage({ onAuthenticated }: { onAuthenticated: (user: User) => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [tenant, setTenant] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const mutation = useMutation({
    mutationFn: async () => {
      setError("");
      const normalizedTenant = tenant.trim();
      if (mode === "register") {
        await register({ tenant_name: normalizedTenant, full_name: name.trim(), email, password });
      }
      const token = await login({ tenant_name: normalizedTenant, email, password });
      const user: User = { id: 0, tenant_id: 0, email, full_name: mode === "register" ? name.trim() : email.split("@")[0], role: "admin" };
      // The current starter API returns the JWT but does not expose a /me endpoint.
      // IDs are placeholders for display only; backend authorization relies on JWT and database user.
      session.save(token.access_token, normalizedTenant, user);
      return user;
    },
    onSuccess: onAuthenticated,
    onError: (e: Error) => setError(e.message),
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    mutation.mutate();
  }

  return <main className="auth-page">
    <div className="auth-left">
      <div className="auth-brand"><div className="brand-mark"><LifeBuoy size={22} /></div><span>HelpDesk<strong>Pro</strong></span></div>
      <div className="auth-hero">
        <div className="eyebrow"><span className="eyebrow-dot" /> SUPPORT, SIMPLIFIED</div>
        <h1>Good support starts with <span>great teamwork.</span></h1>
        <p>One calm, organized workspace for every customer conversation. Keep your team aligned and your customers moving forward.</p>
        <div className="auth-feature"><div className="feature-icon"><ShieldCheck size={19} /></div><div><strong>Built for secure collaboration</strong><span>Separate workspaces. Clear roles. Accountable actions.</span></div></div>
      </div>
      <div className="auth-footer">© {new Date().getFullYear()} HelpDesk Pro <span>·</span> Made for teams that care.</div>
    </div>
    <div className="auth-right">
      <form className="auth-form" onSubmit={submit}>
        <div className="form-kicker">{mode === "login" ? "WELCOME BACK" : "GET STARTED"}</div>
        <h2>{mode === "login" ? "Sign in to your workspace" : "Create your workspace"}</h2>
        <p className="auth-subtitle">{mode === "login" ? "Enter your details to access your support desk." : "Your first account will be the workspace administrator."}</p>
        {error && <div className="error-banner" role="alert">{error}</div>}
        <label className="field-label">Workspace name<input required value={tenant} onChange={e => setTenant(e.target.value)} placeholder="e.g. Acme Support" autoComplete="organization" /></label>
        {mode === "register" && <label className="field-label">Full name<input required minLength={2} value={name} onChange={e => setName(e.target.value)} placeholder="Your name" autoComplete="name" /></label>}
        <label className="field-label">Work email<input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" autoComplete="email" /></label>
        <label className="field-label">Password<input required minLength={mode === "register" ? 10 : 1} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder={mode === "register" ? "At least 10 characters" : "Enter your password"} autoComplete={mode === "login" ? "current-password" : "new-password"} /></label>
        <button className="primary-button auth-submit" type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Please wait..." : mode === "login" ? "Sign in" : "Create workspace"}<ArrowRight size={17} /></button>
        <div className="auth-switch">{mode === "login" ? "New to HelpDesk Pro?" : "Already have a workspace?"}<button type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>{mode === "login" ? "Create an account" : "Sign in instead"}</button></div>
        <div className="auth-security"><ShieldCheck size={15} /> Your workspace data is scoped to your organization.</div>
      </form>
    </div>
  </main>;
}