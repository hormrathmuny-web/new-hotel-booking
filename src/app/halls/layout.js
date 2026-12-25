import PublicSiteShell from "@/components/layout/public-site-shell";

export const metadata = {
  title: "Events & Halls",
  description: "Explore event spaces and send an event request to the hotel.",
};

export default function HallsLayout({ children }) {
  return <PublicSiteShell>{children}</PublicSiteShell>;
}
