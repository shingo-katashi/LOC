import { LandingPage } from "@/components/landing-page";
import { scheduleLandingVisitRecord } from "@/lib/record-landing-visit";

export const dynamic = "force-dynamic";

export default async function RasprodazhaPage() {
  await scheduleLandingVisitRecord("/rasprodazha");

  return <LandingPage />;
}