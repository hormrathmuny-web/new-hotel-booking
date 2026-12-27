"use client";

import { useEffect, useMemo, useState } from "react";
import { firstErrorMessage } from "@/lib/api";
import { clearToken, getToken, setCustomerProfile, setToken } from "@/lib/auth";
import { getCurrentUser, login, registerAccount, resendVerificationEmail } from "@/services/auth-service";
import styles from "./customer-auth.module.css";

const emptyForm = { name: "", email: "", phone: "", identifier: "", password: "", passwordConfirmation: "" };

function getPasswordStrength(password) {
  if (!password) return 0;
  return [password.length >= 8, /[a-z]/.test(password), /[A-Z]/.test(password), /\d/.test(password), /[^A-Za-z0-9]/.test(password)]
    .filter(Boolean).length;
}

export function CustomerAccess({ service, children }) {
  const [checking, setChecking] = useState(true);
  const [user, setUser] = useState(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    async function restoreCustomer() {
      if (!getToken()) {
        if (active) setChecking(false);
        return;
      }
      try {
        const account = await getCurrentUser();
        if (!active) return;
        setCustomerProfile(account);
        setUser(account);
        window.dispatchEvent(new Event("stayeasy:auth-change"));
      } catch {
        clearToken();
      } finally {
        if (active) setChecking(false);
      }
    }

    restoreCustomer();
    return () => { active = false; };
  }, []);

  async function handleAuthenticated(account, authenticationResult = null) {
    setUser(account);
    setCustomerProfile(account);
    if (!account.emailVerified) {
      setNotice(authenticationResult?.emailDeliverySent === false
        ? authenticationResult.emailDeliveryMessage
        : "Check your inbox and spam folder for the verification email.");
    }
    window.dispatchEvent(new Event("stayeasy:auth-change"));
  }

  async function resendVerification() {
    setBusy(true);
    setNotice("");
    try {
      const result = await resendVerificationEmail();
      setNotice(result.message || "Check your inbox for a new verification link.");
    } catch (error) {
      setNotice(firstErrorMessage(error, "We could not send a new verification link."));
    } finally {
      setBusy(false);
    }
  }

  if (checking) {
    return <section className={styles.shell} aria-live="polite"><p>Checking your customer account…</p></section>;
  }

  if (!user) {
    return <CustomerAuthForm service={service} onAuthenticated={handleAuthenticated} />;
  }

  if (!user.emailVerified) {
    return (
      <section className={styles.shell}>
        <p className={styles.eyebrow}>One more step</p>
        <h2>Verify your email to continue.</h2>
        <p>Your email address <strong>{user.email}</strong> is not verified yet. Check your inbox and spam folder. Booking forms will open after you verify your address.</p>
        {notice && <p className={styles.notice} role="status">{notice}</p>}
        <button className={styles.primary} type="button" disabled={busy} onClick={resendVerification}>
          {busy ? "Sending…" : "Resend verification email"}
        </button>
      </section>
    );
  }

  return children;
}

export function CustomerAuthForm({ service, onAuthenticated, initialMode = "login" }) {
  const [mode, setMode] = useState(() => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("mode") === "register" ? "register" : initialMode);
  const [form, setForm] = useState(emptyForm);
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const strength = useMemo(() => getPasswordStrength(form.password), [form.password]);

  function changeMode(nextMode) {
    setMode(nextMode);
    setError("");
    setNotice("");
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (mode === "register" && !termsAccepted) {
      setError("Accept the Terms and Conditions and Privacy Policy to create an account.");
      return;
    }

    setBusy(true);
    try {
      const result = mode === "login"
        ? await login({ identifier: form.identifier, password: form.password })
        : await registerAccount({
            name: form.name,
            email: form.email,
            phone: form.phone,
            password: form.password,
            password_confirmation: form.passwordConfirmation,
            terms_accepted: true,
          });
      setToken(result.token);
      setCustomerProfile(result.user);
      await onAuthenticated(result.user, result);
      if (!result.user.emailVerified) {
        setNotice(result.emailDeliverySent === false
          ? result.emailDeliveryMessage
          : "Your account was created. Check your inbox and spam folder for the verification email.");
      }
      setForm(emptyForm);
    } catch (requestError) {
      setError(firstErrorMessage(requestError, "We could not complete sign in. Please try again."));
    } finally {
      setBusy(false);
    }
  }

  const strengthLabel = ["", "Very weak", "Weak", "Fair", "Good", "Strong"][strength];

  return (
    <section className={styles.layout} aria-labelledby="customer-auth-heading">
      <div className={styles.intro}>
        <p className={styles.eyebrow}>{service ? `Continue to ${service}` : "Your hotel account"}</p>
        <h2 id="customer-auth-heading">{mode === "login" ? <>Your stay,<br /><em>all in one place.</em></> : <>A few details,<br /><em>then you’re in.</em></>}</h2>
        <p>Sign in or create a customer account before entering your booking details.</p>
      </div>
      <form className={styles.card} onSubmit={submit}>
        <div className={styles.tabs} role="tablist" aria-label="Customer account">
          <button type="button" role="tab" aria-selected={mode === "login"} className={mode === "login" ? styles.activeTab : ""} onClick={() => changeMode("login")}>Sign in</button>
          <button type="button" role="tab" aria-selected={mode === "register"} className={mode === "register" ? styles.activeTab : ""} onClick={() => changeMode("register")}>Create account</button>
        </div>
        {mode === "register" && <label>Full name<input autoComplete="name" required minLength={2} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>}
        {mode === "login" ? (
          <label>Email address or phone number<input autoComplete="username" required value={form.identifier} onChange={(event) => setForm({ ...form, identifier: event.target.value })} /></label>
        ) : (
          <>
            <label>Email address<input type="email" autoComplete="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
            <label>Phone number<input type="tel" autoComplete="tel" required inputMode="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></label>
          </>
        )}
        <label>Password
          <span className={styles.passwordField}>
            <input type={showPassword ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} required minLength={8} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
            <button type="button" onClick={() => setShowPassword((shown) => !shown)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? "Hide" : "Show"}</button>
          </span>
        </label>
        {mode === "register" && <>
          <div className={styles.strength} aria-live="polite"><span className={styles.strengthTrack}><span style={{ width: `${strength * 20}%` }} /></span><small>Password strength: {strengthLabel || "Enter a password"}</small></div>
          <label>Confirm password<input type={showPassword ? "text" : "password"} autoComplete="new-password" required minLength={8} value={form.passwordConfirmation} onChange={(event) => setForm({ ...form, passwordConfirmation: event.target.value })} /></label>
          <label className={styles.terms}><input type="checkbox" checked={termsAccepted} onChange={(event) => setTermsAccepted(event.target.checked)} /><span>I accept the hotel’s Terms and Conditions and Privacy Policy.</span></label>
        </>}
        {mode === "login" && <a className={styles.forgotPassword} href={`${process.env.NEXT_PUBLIC_BACKEND_URL || "http://127.0.0.1:8000"}/password/reset`}>Forgot your password?</a>}
        {error && <p className={styles.error} role="alert">{error}</p>}
        {notice && <p className={styles.notice} role="status">{notice}</p>}
        <button className={styles.primary} type="submit" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Sign in and continue" : "Create account and continue"}</button>
        <p className={styles.footnote}>Google and Facebook sign-in are unavailable until the hotel configures official provider credentials.</p>
      </form>
    </section>
  );
}
