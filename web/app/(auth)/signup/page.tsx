import type { Metadata } from "next";
import { SignupForm } from "@/components/auth-forms";

export const metadata: Metadata = { title: "Create account" };

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { ref } = await searchParams;
  const code = typeof ref === "string" ? ref.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12) : "";
  return <SignupForm referral={code} />;
}
