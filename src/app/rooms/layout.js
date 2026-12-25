import PublicSiteShell from "@/components/layout/public-site-shell";

export const metadata = {
  title: "Rooms & Suites",
  description: "Explore room types, check dates, and choose a comfortable stay.",
};

export default function RoomsLayout({ children }) {
  return <PublicSiteShell>{children}</PublicSiteShell>;
}
