import PublicSiteShell from "@/components/layout/public-site-shell";

export const metadata = {
  title: "Restaurant",
  description: "Explore dining and request a restaurant reservation.",
};

export default function RestaurantLayout({ children }) {
  return <PublicSiteShell>{children}</PublicSiteShell>;
}
