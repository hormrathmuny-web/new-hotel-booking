import AttractionsPageContent from "./attractions-page-content";
import { getAttractions } from "@/services/attraction-service";

export const dynamic = "force-dynamic";

export default async function AttractionsPage() {
  const data = await getAttractions().catch(() => null);

  return (
    <AttractionsPageContent
      attractions={data?.attractions || []}
      activities={data?.activities || []}
      hotelMapQuery={data?.hotelMapQuery || "StayEasy Hotel"}
      heroImage={data?.heroImage || null}
      loadError={!data}
    />
  );
}
