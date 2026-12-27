import PublicBreadcrumbs from "./public-breadcrumbs";
import PublicFooter from "./public-footer";
import PublicHeader from "./public-header";
import { getSiteContent } from "@/services/site-service";

export default async function PublicSiteShell({ children }) {
  const content = await getSiteContent().catch(() => null);
  const settings = content?.settings || null;
  return (
    <>
      <PublicHeader hotelName={settings?.hotelName} />
      <PublicBreadcrumbs />
      {children}
      <PublicFooter settings={settings} />
    </>
  );
}
