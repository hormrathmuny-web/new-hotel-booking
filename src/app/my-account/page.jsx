"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { clearToken, getToken, setCustomerProfile } from "@/lib/auth";
import { CustomerAuthForm } from "@/components/auth/customer-auth";
import { firstErrorMessage } from "@/lib/api";
import {
  getCurrentUser,
  getMyBookings,
  cancelMyBooking,
  logout,
  resendVerificationEmail,
  updateProfile,
} from "@/services/auth-service";
import styles from "./account.module.css";

const statusClass = (status) => styles["status_" + (status || "pending")] || "";
const money = (value) => "$" + Number(value || 0).toLocaleString("en-US");

export default function MyAccountPage() {
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [checking, setChecking] = useState(true);
  const [profileForm, setProfileForm] = useState({ name: "", email: "", phone: "", currentPassword: "", password: "", passwordConfirmation: "" });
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
        setCustomerProfile(account);
        setProfileForm((current) => ({ ...current, name: account.name, email: account.email, phone: account.phone || "" }));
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

  async function handleAuthenticated(account) {
    setUser(account);
    setCustomerProfile(account);
    setProfileForm((current) => ({ ...current, name: account.name, email: account.email, phone: account.phone || "" }));
    setBookings(await getMyBookings().catch(() => []));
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
        phone: profileForm.phone,
        current_password: profileForm.currentPassword || undefined,
        password: profileForm.password || undefined,
        password_confirmation: profileForm.passwordConfirmation || undefined,
      });
      setUser(updated);
      setCustomerProfile(updated);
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

  async function handleResendVerification() {
    setBusy(true);
    setMessage("");
    try {
      const result = await resendVerificationEmail();
      setNotice(result.message || "Check your inbox for a new verification link.");
    } catch (error) {
      setMessage(firstErrorMessage(error, "We could not send a new verification link."));
    } finally {
      setBusy(false);
    }
  }

  async function handleCancelBooking(booking) {
    if (!window.confirm(`Cancel booking ${booking.reference}?`)) return;
    setMessage("");
    setNotice("");
    setBusy(true);
    try {
      await cancelMyBooking(booking.serviceType || "rooms", booking.reference);
      setBookings(await getMyBookings());
      setNotice("Your cancellation was recorded.");
    } catch (error) {
      setMessage(firstErrorMessage(error, "We could not cancel this booking."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className={styles.page}>


      {checking ? (
        <section className={styles.panel}><p>Loading your account…</p></section>
      ) : !user ? (
        <CustomerAuthForm onAuthenticated={handleAuthenticated} />
      ) : (
        <div className={styles.dashboard}>
          <section className={styles.welcomeBar}>
            <div>
              <p className={styles.kicker}>My account</p>
              <h1>Hello, {user.name}.</h1>
              <p>{user.email} · {user.phone || "Phone not added"}{user.isAdmin ? " · Hotel administrator" : ""}</p>
            </div>
            <div className={styles.welcomeActions}>
              {user.isAdmin && <Link className={styles.secondary} href="/admin">Admin dashboard</Link>}
              <button className={styles.secondary} type="button" onClick={handleLogout}>Sign out</button>
            </div>
          </section>

          {!user.emailVerified && <section className={styles.verification}>
            <strong>Verify your email before booking.</strong>
            <span>Your email address {user.email} is not verified yet. Check your inbox and spam folder.</span>
            {message && <p className={styles.error} role="alert">{message}</p>}
            {notice && <p className={styles.notice} role="status">{notice}</p>}
            <button className={styles.secondary} type="button" disabled={busy} onClick={handleResendVerification}>{busy ? "Sending…" : "Resend verification email"}</button>
          </section>}

          <section className={styles.bookingsSection} id="bookings">
            <div className={styles.sectionHeading}><h2>Your stays</h2><span>{bookings.length} {bookings.length === 1 ? "booking" : "bookings"}</span></div>
            {bookings.length === 0 ? (
              <div className={styles.empty}><h3>No stays yet.</h3><p>When you book a room with this email address, it will appear here.</p><Link className={styles.primary} href="/rooms">Find a room</Link></div>
            ) : (
              <div className={styles.bookingGrid}>
                {bookings.map((booking) => (
                  <article className={styles.bookingCard} key={`${booking.serviceType || "rooms"}-${booking.id}`}>
                    <div className={styles.bookingTop}>
                      <span className={statusClass(booking.status === "confirmed" ? "approved" : booking.status === "requested" ? "pending" : booking.status)}>{booking.status === "confirmed" ? "approved" : booking.status === "requested" ? "pending" : booking.status}</span>
                      <span className={styles.reference}>{booking.reference}</span>
                    </div>
                    <h3>{booking.roomName || booking.serviceName}</h3>
                    <p className={styles.dates}>{booking.checkIn} → {booking.checkOut}</p>
                    <p>{booking.serviceType === "rooms" || !booking.serviceType ? `${booking.adults} adults · ${booking.children} children` : `${booking.adults} guests`}{booking.startTime ? ` · ${booking.startTime}` : ""}</p>
                    <div className={styles.bookingTotals}><span>Booked as {booking.guestName}</span><strong>{money(booking.total)}</strong></div>
                    <p>Payment: {booking.payment?.status || (booking.paymentRequired === false ? "not required (temporary mode)" : "not started")}{booking.payment ? ` · ${booking.payment.currency} ${Number(booking.payment.amount).toLocaleString()}` : ""}</p>
                    {booking.payment?.status !== "paid" && !["cancelled", "declined"].includes(booking.status) && <Link className={styles.secondary} href={`/payments?service=${encodeURIComponent(booking.serviceType || "rooms")}&reference=${encodeURIComponent(booking.reference)}`}>Open payment</Link>}
                    {booking.canCancel && <button className={styles.cancelBooking} type="button" disabled={busy} onClick={() => handleCancelBooking(booking)}>Cancel booking</button>}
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
                <label>Phone number<input type="tel" autoComplete="tel" value={profileForm.phone} onChange={(event) => setProfileForm({ ...profileForm, phone: event.target.value })} /></label>
              </div>
              <p className={styles.footnote}>Account created {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : ""}. No profile photo or social accounts are connected.</p>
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
