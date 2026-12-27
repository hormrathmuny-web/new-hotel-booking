"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { clearToken, getToken } from "@/lib/auth";
import { getCurrentUser, logout } from "@/services/auth-service";
import styles from "./public-site.module.css";

const navigation = [
  { href: "/", label: "Home", active: (path) => path === "/" },
  { href: "/#story", label: "About Us", active: () => false },
  { href: "/rooms", label: "Rooms", active: (path) => path.startsWith("/rooms") || path.startsWith("/booking") },
  { href: "/restaurant", label: "Restaurant", active: (path) => path.startsWith("/restaurant") },
  { href: "/halls", label: "Hall", active: (path) => path.startsWith("/halls") },
  { href: "/skybar", label: "Skybar", active: (path) => path.startsWith("/skybar") },
  { href: "/attractions", label: "Nearby Attractions", active: (path) => path.startsWith("/attractions") },
  { href: "/#public-footer", label: "Contact Us", active: () => false },
];

export default function PublicHeader({ hotelName = "StayEasy" }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;
    async function restoreAccount() {
      if (!getToken()) {
        if (active) setAuthChecked(true);
        return;
      }
      try {
        const account = await getCurrentUser();
        if (active) setUser(account);
      } catch {
        clearToken();
      } finally {
        if (active) setAuthChecked(true);
      }
    }
    restoreAccount();
    const refreshAccount = () => restoreAccount();
    window.addEventListener("stayeasy:auth-change", refreshAccount);
    return () => {
      active = false;
      window.removeEventListener("stayeasy:auth-change", refreshAccount);
    };
  }, [pathname]);

  async function handleLogout() {
    await logout().catch(() => null);
    clearToken();
    setUser(null);
    router.push("/");
  }

  const accountLinks = user ? (
    <details className={styles.accountMenu}>
      <summary aria-label={`Account menu for ${user.name}`}>
        <span className={styles.avatar} aria-hidden="true">{user.name?.trim()?.charAt(0)?.toUpperCase() || "G"}</span>
        <span className={styles.accountName}>{user.name}</span>
        <span className={styles.chevron} aria-hidden="true">⌄</span>
      </summary>
      <div className={styles.accountPopover}>
        <Link href="/my-account#profile">My Profile</Link>
        <Link href="/my-account#bookings">My Bookings</Link>
        <Link href="/my-account#profile">Account Settings</Link>
        <button type="button" onClick={handleLogout}>Log out</button>
      </div>
    </details>
  ) : authChecked ? (
    <div className={styles.authLinks}>
      <Link className={styles.loginLink} href="/my-account">Log in</Link>
      <Link className={styles.registerButton} href="/my-account?mode=register">Register</Link>
    </div>
  ) : <span className={styles.accountLoading} aria-label="Checking account" />;

  return (
    <>
      <div className={styles.headerSpacer} aria-hidden="true" />
      <header className={styles.header}>
        <Link className={styles.brand} href="/" aria-label={`${hotelName} home`}>
          <span className={styles.brandMark} aria-hidden="true">S</span>
          <span>{hotelName}</span>
        </Link>

        <nav className={styles.desktopNav} aria-label="Main navigation">
          {navigation.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} aria-current={item.active(pathname) ? "page" : undefined}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className={styles.headerActions}>
          {accountLinks}
          <Link className={styles.bookButton} href="/rooms#availability">Book a stay</Link>
        </div>

        <details className={styles.mobileMenu} open={menuOpen} onToggle={(event) => setMenuOpen(event.currentTarget.open)}>
          <summary aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}>
            <span /><span /><span />
          </summary>
          <nav aria-label="Mobile navigation">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} aria-current={item.active(pathname) ? "page" : undefined}>
                {item.label}
              </Link>
            ))}
            <div className={styles.mobileAccount}>{accountLinks}</div>
          </nav>
        </details>
      </header>
    </>
  );
}
