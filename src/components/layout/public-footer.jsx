import Link from "next/link";
import { hotelSocialLinks } from "@/config/hotel-social-links";
import styles from "./public-site.module.css";

const navigation = [
  { href: "/", label: "Home" },
  { href: "/#story", label: "About Us" },
  { href: "/rooms", label: "Rooms" },
  { href: "/restaurant", label: "Restaurant" },
  { href: "/halls", label: "Hall" },
  { href: "/skybar", label: "Skybar" },
  { href: "/attractions", label: "Nearby Attractions" },
  { href: "/#public-footer", label: "Contact Us" },
];

function SocialIcon({ platform }) {
  const shared = { "aria-hidden": true, viewBox: "0 0 24 24", focusable: "false" };

  if (platform === "facebook") return <svg {...shared}><path d="M13.4 21v-8.2h2.8l.4-3.2h-3.2v-2c0-.9.3-1.5 1.6-1.5h1.7V3.2c-.3 0-1.3-.2-2.5-.2-2.5 0-4.2 1.5-4.2 4.3v2.4H7.2v3.2H10V21h3.4Z" fill="currentColor" /></svg>;
  if (platform === "telegram") return <svg {...shared}><path d="M21.7 4.1 18.5 20c-.2 1.1-.9 1.4-1.8.9l-5-3.7-2.4 2.3c-.3.3-.5.5-1 .5l.4-5.1 9.3-8.4c.4-.4-.1-.6-.6-.3L5.9 13.4 1 11.9c-1.1-.3-1.1-1 .2-1.5L20.3 3c.9-.3 1.7.2 1.4 1.1Z" fill="currentColor" /></svg>;
  if (platform === "x") return <svg {...shared}><path d="M18.9 3H22l-6.8 7.8L23.2 21h-6.3L12 14.7 6.4 21H3.2l7.3-8.4L2.8 3h6.5l4.5 5.9L18.9 3Zm-1.1 16h1.7L8.3 4.9H6.5L17.8 19Z" fill="currentColor" /></svg>;
  if (platform === "instagram") return <svg {...shared}><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="17.7" cy="6.5" r="1.1" fill="currentColor" /></svg>;
  if (platform === "linkedin") return <svg {...shared}><path d="M5.2 8.4a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM3.5 10h3.4v10.5H3.5V10Zm5.5 0h3.2v1.4h.1a3.5 3.5 0 0 1 3.2-1.7c3.4 0 4 2.2 4 5v5.8h-3.4v-5.1c0-1.2 0-2.7-1.7-2.7s-2 1.3-2 2.6v5.2H9V10Z" fill="currentColor" /></svg>;
  return <svg {...shared}><path d="M16.7 3c.2 2.1 1.4 3.8 3.5 4v3.2a8.2 8.2 0 0 1-3.5-1v6.5a5.5 5.5 0 1 1-5.5-5.5c.4 0 .8 0 1.1.1v3.4a2.3 2.3 0 1 0 1.1 2V3h3.3Z" fill="currentColor" /></svg>;
}

function safeSocialUrl(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export default function PublicFooter({ settings = null }) {
  const hotelName = settings?.hotelName?.trim() || "StayEasy";
  const phone = settings?.phone?.trim();
  const phoneHref = phone?.replace(/[^\d+]/g, "");
  const email = settings?.email?.trim();
  const address = settings?.address?.trim();
  const mapHref = address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}` : "https://maps.app.goo.gl/KbsUZZNwxH9YhsmX8?g_st=ic";

  return (
    
   <footer id="public-footer" className={styles.footer}>
  <div className={styles.footerMain}>
    <section
      className={styles.footerAbout}
      aria-labelledby="footer-hotel-name"
    >
      <Link className={styles.brand} href="/" aria-label={`${hotelName} home`}>
        <span className={styles.brandMark} aria-hidden="true">S</span>
        <span>{hotelName}</span>
      </Link>

      <h2 id="footer-hotel-name">
        A little space to feel at home.
      </h2>

      <p>
        A calm place to stay, gather, and explore. We look forward to welcoming you.
      </p>

      <Link className={styles.footerAboutLink} href="/#story">
        Discover our story <span aria-hidden="true">→</span>
      </Link>
    </section>
  

        <nav className={styles.footerColumn} aria-label="Footer navigation">
          <h2>Explore</h2>
          {navigation.map((item) => <Link href={item.href} key={item.label}>{item.label}</Link>)}
        </nav>

        <section className={styles.footerColumn} aria-labelledby="footer-contact-title">
          <h2 id="footer-contact-title">Contact</h2>
          <div className={styles.footerContactList}>
            <div><span>Phone</span>{phone && phoneHref ? <a href={`tel:${phoneHref}`}>{phone}</a> : <span className={styles.footerUnavailable}>0973500181</span>}</div>
            <div><span>Email</span>{email ? <a href={`mailto:${email}`}>{email}</a> : <span className={styles.footerUnavailable}>hormrathmuny2@gmail.com</span>}</div>
            <div><span>Address</span>{mapHref ? <a href={mapHref} target="_blank" rel="noopener noreferrer">{address}<span className={styles.footerMapHint}>Open map ↗</span></a> : <span className={styles.footerUnavailable}>Kampot, Cambodia</span>}</div>
          </div>
        </section>

        <section className={styles.footerColumn} aria-labelledby="footer-social-title">
          <h2 id="footer-social-title">Connect with us</h2>
          <p className={styles.footerSocialIntro}>Find us on your favorite platforms.</p>
          <ul className={styles.socialList}>
            {hotelSocialLinks.map((platform) => {
              const url = safeSocialUrl(platform.url);
              return (
                <li key={platform.id}>
                  {url ? (
                    <a className={styles.socialLink} href={url} target="_blank" rel="noopener noreferrer" aria-label={`Visit our ${platform.label} account`} title={platform.label}>
                      <SocialIcon platform={platform.id} /><span>{platform.label}</span>
                    </a>
                  ) : (
                    <span className={styles.socialUnavailable} title={`${platform.label}: account link not configured`} aria-label={`${platform.label}: account link not configured`}>
                      <SocialIcon platform={platform.id} /><span>{platform.label}</span><small>Not configured</small>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <div className={styles.footerBottom}>
        <span>© {new Date().getFullYear()} {hotelName}. All rights reserved.</span>
        <span className={styles.footerMadeFor}>Stay a while.</span>
      </div>
    </footer>
  );
}
