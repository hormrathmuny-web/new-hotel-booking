import PublicSiteShell from "@/components/layout/public-site-shell";

export const metadata = {
  title: "My Account",
  description: "Sign in to review your room bookings and update your profile.",
};

export default function AccountLayout({ children }) {
  return <PublicSiteShell>{children}</PublicSiteShell>;
}
