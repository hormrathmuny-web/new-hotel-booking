import PublicSiteShell from "@/components/layout/public-site-shell";

export const metadata = {
  title: "Book a Room",
  description: "Choose your room and enter your stay details to book with the hotel.",
};

export default function BookingLayout({ children }) {
  return <PublicSiteShell>{children}</PublicSiteShell>;
}
