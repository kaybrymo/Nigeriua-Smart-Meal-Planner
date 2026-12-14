import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { OnboardingWizard } from "@/components/onboarding";
import { marketEnabled } from "@/lib/server/features";

export const metadata: Metadata = { title: "Set up your household" };
export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (user.onboarded) redirect("/home");
  const d = await db();
  const meals = await d.q<{ name: string; category: string; associatedCuisines: string }>("SELECT name, category, associated_cuisines FROM meals WHERE is_active ORDER BY name");
  return <OnboardingWizard userName={user.name} meals={meals} market={await marketEnabled(d)} />;
}
