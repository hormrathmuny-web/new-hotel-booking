import PublicSiteShell from "@/components/layout/public-site-shell";

export const metadata = {
  title: "Explore Nearby",
  description: "Find nearby places and ask the hotel concierge for help planning a visit.",
};

export default function AttractionsLayout({ children }) {
  return <PublicSiteShell>{children}</PublicSiteShell>;
}
