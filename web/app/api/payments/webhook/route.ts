import { NextResponse } from "next/server";
import { tx } from "@/lib/db";
import { settleTransferByReference } from "@/lib/server/payouts";
import { settlePayment, validFlutterwaveHash, validPaystackSignature } from "@/lib/server/wallet";

export const dynamic = "force-dynamic";

/**
 * Paystack and Flutterwave both call this when a payment succeeds, so the wallet is credited even if the
 * user closes the tab. The caller is authenticated first, and the payment is still confirmed with the
 * gateway before any money moves.
 */
export async function POST(req: Request) {
  const raw = await req.text();
  const fromPaystack = validPaystackSignature(raw, req.headers.get("x-paystack-signature"));
  const fromFlutterwave = !fromPaystack && validFlutterwaveHash(req.headers.get("verif-hash"));
  if (!fromPaystack && !fromFlutterwave) return new NextResponse("invalid signature", { status: 401 });
  let event: { event?: string; data?: { reference?: string; tx_ref?: string } };
  let raw2: { event?: string; data?: { reference?: string } } = {};
  try { event = JSON.parse(raw); } catch { return new NextResponse("bad request", { status: 400 }); }
  raw2 = event;
  // Bank transfers out (vendor withdrawals). The gateway is asked directly for the result.
  const transferEvent = raw2.event?.startsWith("transfer.");
  if (transferEvent && typeof raw2.data?.reference === "string" && raw2.data.reference.startsWith("NSMPWD")) {
    try { await settleTransferByReference(raw2.data.reference); } catch (e) { console.error("transfer webhook failed", (e as Error).message); return new NextResponse("retry", { status: 500 }); }
    return NextResponse.json({ received: true });
  }
  const reference = fromPaystack ? event.data?.reference : event.data?.tx_ref;
  const paid = fromPaystack ? event.event === "charge.success" : event.event === "charge.completed";
  if (paid && typeof reference === "string" && reference.startsWith("NSMP-")) {
    try { await tx((d) => settlePayment(d, reference)); } catch (e) { console.error("webhook settle failed", (e as Error).message); return new NextResponse("retry", { status: 500 }); }
  }
  return NextResponse.json({ received: true });
}
