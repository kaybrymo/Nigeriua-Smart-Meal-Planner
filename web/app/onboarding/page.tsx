import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { OnboardingWizard } from "@/components/onboarding";
import { loadCatalog } from "@/lib/server/state";
import { marketEnabled } from "@/lib/server/features";

export const metadata: Metadata = { title: "Set up your household" };
export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const user = await currentUser();
  if (!user) redirect("/api/signed-out");
  if (user.onboarded) redirect("/home");
  const d = await db();
  const { meals, soups, swallows } = await loadCatalog(d);
  return <OnboardingWizard userName={user.name} meals={meals.filter((m) => m.isActive)} soups={soups} swallows={swallows} market={await marketEnabled(d)} />;
}
