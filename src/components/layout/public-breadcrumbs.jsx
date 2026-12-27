"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./public-site.module.css";

const labels = {
  rooms: "Rooms",
  booking: "Choose a room",
  restaurant: "Restaurant",
  skybar: "Skybar",
  halls: "Events",
  attractions: "Explore",
  "my-account": "My account",
};

export default function PublicBreadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);
  const crumbs = segments.map((segment, index) => {
    const isId = /^\d+$/.test(segment);
    const label = isId ? (segments[index - 1] === "rooms" ? "Room details" : "Guest details") : labels[segment] || segment;
    const href = "/" + segments.slice(0, index + 1).join("/");

    return { label, href };
  });

  return (
    <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
      <ol>
        <li><Link href="/">Home</Link></li>
        {crumbs.map((crumb, index) => (
          <li key={crumb.href}>
            <span aria-hidden="true">/</span>
            {index === crumbs.length - 1 ? <span aria-current="page">{crumb.label}</span> : <Link href={crumb.href}>{crumb.label}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
