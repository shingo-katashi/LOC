import { LandingPage } from "@/components/landing-page";
import { scheduleLandingVisitRecord } from "@/lib/record-landing-visit";

export const dynamic = "force-dynamic";

export default async function SkidkiPage() {
  await scheduleLandingVisitRecord("/skidki");

  return <LandingPage />;
}