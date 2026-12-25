"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { clearToken, getToken, setToken } from "@/lib/auth";
import { firstErrorMessage } from "@/lib/api";
import {
  getCurrentUser,
  getMyBookings,
  login,
  logout,
  registerAccount,
  updateProfile,
} from "@/services/auth-service";
import styles from "./account.module.css";

const statusClass = (status) => styles["status_" + (status || "pending")] || "";
const money = (value) => "$" + Number(value || 0).toLocaleString("en-US");

export default function MyAccountPage() {
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [checking, setChecking] = useState(true);
  const [mode, setMode] = useState(() => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("mode") === "register" ? "register" : "login");
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "", passwordConfirmation: "" });
  const [profileForm, setProfileForm] = useState({ name: "", email: "", currentPassword: "", password: "", passwordConfirmation: "" });
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      if (!getToken()) {
        if (active) setChecking(false);
        return;
      }
      try {
        const [account, stays] = await Promise.all([getCurrentUser(), getMyBookings().catch(() => [])]);
        if (!active) return;
        setUser(account);
        setProfileForm((current) => ({ ...current, name: account.name, email: account.email }));
        setBookings(stays);
      } catch {
        clearToken();
      } finally {
        if (active) setChecking(false);
      }
    }

    restoreSession();
    return () => { active = false; };
  }, []);

  async function handleAuth(event) {
    event.preventDefault();
    setMessage("");
    setNotice("");
    setBusy(true);
    try {
      const result = mode === "login"
        ? await login({ email: authForm.email, password: authForm.password })
        : await registerAccount({
            name: authForm.name,
            email: authForm.email,
            password: authForm.password,
            password_confirmation: authForm.passwordConfirmation,
          });
      setToken(result.token);
      setUser(result.user);
      window.dispatchEvent(new Event("stayeasy:auth-change"));
      setProfileForm((current) => ({ ...current, name: result.user.name, email: result.user.email }));
      const stays = await getMyBookings().catch(() => []);
      setBookings(stays);
      setAuthForm({ name: "", email: "", password: "", passwordConfirmation: "" });
    } catch (error) {
      setMessage(firstErrorMessage(error, "We could not sign you in. Please try again."));
    } finally {
      setBusy(false);
    }
  }

  async function handleProfile(event) {
    event.preventDefault();
    setMessage("");
    setNotice("");
    setBusy(true);
    try {
      const updated = await updateProfile({
        name: profileForm.name,
        email: profileForm.email,
        current_password: profileForm.currentPassword || undefined,
        password: profileForm.password || undefined,
        password_confirmation: profileForm.passwordConfirmation || undefined,
      });
      setUser(updated);
      window.dispatchEvent(new Event("stayeasy:auth-change"));
      setProfileForm({ ...profileForm, currentPassword: "", password: "", passwordConfirmation: "" });
      setNotice("Your profile has been updated.");
    } catch (error) {
      setMessage(firstErrorMessage(error, "Your profile could not be updated."));
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    await logout().catch(() => null);
    clearToken();
    setUser(null);
    window.dispatchEvent(new Event("stayeasy:auth-change"));
    setBookings([]);
    setMessage("");
    setNotice("");
  }

  return (
    <main className={styles.page}>


      {checking ? (
        <section className={styles.panel}><p>Loading your account…</p></section>
      ) : !user ? (
        <section className={styles.authLayout}>
          <div className={styles.authIntro}>
            <p className={styles.kicker}>{mode === "login" ? "Welcome back" : "Join us"}</p>
            <h1>{mode === "login" ? <>Your stay,<br /><em>all in one place.</em></> : <>A few details,<br /><em>then you’re in.</em></>}</h1>
            <p><Link href="/">Your bookings and profile are kept securely with the hotel.</Link> Sign in to review upcoming stays and keep your contact details up to date.</p>
          </div>
          <form className={styles.card} onSubmit={handleAuth}>
            <div className={styles.tabRow}>
              <button type="button" className={mode === "login" ? styles.activeTab : ""} onClick={() => { setMode("login"); setMessage(""); }}>Sign in</button>
              <button type="button" className={mode === "register" ? styles.activeTab : ""} onClick={() => { setMode("register"); setMessage(""); }}>Create account</button>
            </div>
            {mode === "register" && (
              <label>Full name
                <input required autoComplete="name" value={authForm.name} onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })} />
              </label>
            )}
            <label>Email address
              <input required autoComplete="email" type="email" value={authForm.email} onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })} />
            </label>
            <label>Password
              <input required autoComplete={mode === "login" ? "current-password" : "new-password"} type="password" minLength={8} value={authForm.password} onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })} />
            </label>
            {mode === "register" && (
              <label>Confirm password
                <input required autoComplete="new-password" type="password" minLength={8} value={authForm.passwordConfirmation} onChange={(event) => setAuthForm({ ...authForm, passwordConfirmation: event.target.value })} />
              </label>
            )}
            {message && <p className={styles.error} role="alert">{message}</p>}
            <button className={styles.primary} type="submit" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}</button>
            <p className={styles.footnote}>Bookings made with the same email address will appear in your account.</p>
          </form>
        </section>
      ) : (
        <div className={styles.dashboard}>
          <section className={styles.welcomeBar}>
            <div>
              <p className={styles.kicker}>My account</p>
              <h1>Hello, {user.name}.</h1>
              <p>{user.email}{user.isAdmin ? " · Hotel administrator" : ""}</p>
            </div>
            <div className={styles.welcomeActions}>
              {user.isAdmin && <Link className={styles.secondary} href="/admin">Admin dashboard</Link>}
              <button className={styles.secondary} type="button" onClick={handleLogout}>Sign out</button>
            </div>
          </section>

          <section className={styles.bookingsSection} id="bookings">
            <div className={styles.sectionHeading}><h2>Your stays</h2><span>{bookings.length} {bookings.length === 1 ? "booking" : "bookings"}</span></div>
            {bookings.length === 0 ? (
              <div className={styles.empty}><h3>No stays yet.</h3><p>When you book a room with this email address, it will appear here.</p><Link className={styles.primary} href="/rooms">Find a room</Link></div>
            ) : (
              <div className={styles.bookingGrid}>
                {bookings.map((booking) => (
                  <article className={styles.bookingCard} key={booking.id}>
                    <div className={styles.bookingTop}>
                      <span className={statusClass(booking.status)}>{booking.status}</span>
                      <span className={styles.reference}>{booking.reference}</span>
                    </div>
                    <h3>{booking.roomName}</h3>
                    <p className={styles.dates}>{booking.checkIn} → {booking.checkOut}</p>
                    <p>{booking.adults} adults · {booking.children} children</p>
                    <div className={styles.bookingTotals}><span>Booked as {booking.guestName}</span><strong>{money(booking.total)}</strong></div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className={styles.profileSection} id="profile">
            <div className={styles.sectionHeading}><h2>Profile details</h2><span>Keep your contact information current</span></div>
            <form className={styles.card} onSubmit={handleProfile}>
              <div className={styles.fieldRow}>
                <label>Full name<input required value={profileForm.name} onChange={(event) => setProfileForm({ ...profileForm, name: event.target.value })} /></label>
                <label>Email address<input required type="email" value={profileForm.email} onChange={(event) => setProfileForm({ ...profileForm, email: event.target.value })} /></label>
              </div>
              <p className={styles.formSectionLabel}>Change password (optional)</p>
              <div className={styles.fieldRow}>
                <label>Current password<input type="password" autoComplete="current-password" value={profileForm.currentPassword} onChange={(event) => setProfileForm({ ...profileForm, currentPassword: event.target.value })} /></label>
                <label>New password<input type="password" autoComplete="new-password" minLength={8} value={profileForm.password} onChange={(event) => setProfileForm({ ...profileForm, password: event.target.value })} /></label>
                <label>Confirm new password<input type="password" autoComplete="new-password" minLength={8} value={profileForm.passwordConfirmation} onChange={(event) => setProfileForm({ ...profileForm, passwordConfirmation: event.target.value })} /></label>
              </div>
              {message && <p className={styles.error} role="alert">{message}</p>}
              {notice && <p className={styles.notice} role="status">{notice}</p>}
              <button className={styles.primary} type="submit" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
