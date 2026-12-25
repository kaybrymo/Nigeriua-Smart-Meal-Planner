import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { loadCatalog, loadState } from "@/lib/server/state";
import { AppProvider } from "@/components/store";
import { Shell } from "@/components/shell";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  if (!user) redirect("/api/signed-out");
  if (!user.onboarded) redirect("/onboarding");
  const d = await db();
  const [state, catalog] = await Promise.all([loadState(d, user), loadCatalog(d, user.role === "admin")]);
  return (
    <AppProvider initialState={state} initialCatalog={catalog}>
      <Shell>{children}</Shell>
    </AppProvider>
  );
}
