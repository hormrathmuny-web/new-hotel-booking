import PublicSiteShell from "@/components/layout/public-site-shell";

export const metadata = {
  title: "Skybar",
  description: "Discover the rooftop skybar and reserve a table.",
};

export default function SkybarLayout({ children }) {
  return <PublicSiteShell>{children}</PublicSiteShell>;
}
