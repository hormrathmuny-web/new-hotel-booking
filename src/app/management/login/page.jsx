"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { clearAdminToken, getAdminToken, setAdminToken } from "@/lib/auth";
import { getManagementSession, loginManagement } from "@/services/management-auth-service";
import { getAdminCurrentUser } from "@/services/admin-auth-service";
import styles from "./management-login.module.css";

export default function ManagementLoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    async function restoreManagementSession() {
      try {
        const session = await getManagementSession();
        if (!active) return;
        if (session.user.role === "admin") {
          if (session.token) setAdminToken(session.token);
          router.replace("/admin");
        } else if (session.user.role === "property_owner") {
          router.replace("/property-owner/dashboard");
        }
      } catch {
        if (!getAdminToken()) {
          if (active) setChecking(false);
          return;
        }

        try {
          const account = await getAdminCurrentUser();
          if (active && account.isAdmin) router.replace("/admin");
        } catch {
          clearAdminToken();
        }
        if (active) setChecking(false);
      }
    }

    restoreManagementSession();
    return () => { active = false; };
  }, [router]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);

    try {
      const result = await loginManagement({ identifier, password, remember });
      setSuccess("Signed in. Opening your dashboard…");
      router.replace(result.user.role === "admin" ? "/admin" : "/property-owner/dashboard");
    } catch (requestError) {
      setError(requestError.message || "Sign in failed. Check your details and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (checking) {
    return <main className={styles.page}><p className={styles.loading}>Checking your session…</p></main>;
  }

  return (
    <main className={styles.page}>
      <section className={styles.intro}>
        <Link className={styles.brand} href="/">stay<span>easy</span></Link>
        <p className={styles.eyebrow}>Hotel operations</p>
        <h1>Hotel Management System</h1>
        <p className={styles.introCopy}>One secure sign in for administrators and property owners.</p>
      </section>
      <section className={styles.formSide}>
        <form className={styles.card} onSubmit={handleSubmit}>
          <p className={styles.kicker}>Management staff</p>
          <h2>Welcome back</h2>
          <p className={styles.subtitle}>Welcome back! Please sign in to continue.</p>

          {error && <p className={styles.alert} role="alert">{error}</p>}
          {success && <p className={styles.success} role="status">{success}</p>}

          <label htmlFor="management-identifier">Email address</label>
          <input id="management-identifier" name="identifier" type="email" autoComplete="username" value={identifier} onChange={(event) => setIdentifier(event.target.value)} required autoFocus />

          <label htmlFor="management-password">Password</label>
          <div className={styles.passwordField}>
            <input id="management-password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
            <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}>{showPassword ? "Hide" : "Show"}</button>
          </div>

          <div className={styles.options}>
            <label className={styles.remember}><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />Remember me</label>
            <a href={`${process.env.NEXT_PUBLIC_BACKEND_URL || "http://127.0.0.1:8000"}/password/reset`}>Forgot password?</a>
          </div>

          <button className={styles.submit} type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
          <p className={styles.footnote}>Your dashboard is selected automatically from your account role.</p>
          <Link className={styles.back} href="/">Return to hotel website</Link>
        </form>
      </section>
    </main>
  );
}
