import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { recordPurchase } from "@/lib/database";

export const runtime = "nodejs";

function verifyStripeSignature(payload: string, signatureHeader: string, secret: string) {
  const elements = signatureHeader.split(",").reduce<Record<string, string>>((acc, pair) => {
    const [key, value] = pair.split("=");
    if (key && value) {
      acc[key] = value;
    }
    return acc;
  }, {});

  const timestamp = elements.t;
  const expectedSignature = elements.v1;

  if (!timestamp || !expectedSignature) {
    return false;
  }

  const signedPayload = `${timestamp}.${payload}`;
  const digest = crypto.createHmac("sha256", secret).update(signedPayload, "utf8").digest("hex");

  try {
    return crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(expectedSignature));
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    return NextResponse.json({ error: "STRIPE_WEBHOOK_SECRET is not configured." }, { status: 500 });
  }

  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing Stripe signature." }, { status: 400 });
  }

  const payload = await request.text();

  if (!verifyStripeSignature(payload, signature, webhookSecret)) {
    return NextResponse.json({ error: "Invalid Stripe signature." }, { status: 400 });
  }

  const event = JSON.parse(payload) as {
    id: string;
    type: string;
    data?: {
      object?: {
        customer_email?: string;
        customer_details?: {
          email?: string;
        };
      };
    };
  };

  const isCompletedPayment =
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded";

  if (isCompletedPayment) {
    const email =
      event.data?.object?.customer_email ?? event.data?.object?.customer_details?.email ?? null;

    if (email) {
      await recordPurchase({
        email: email.toLowerCase(),
        source: "stripe",
        eventId: event.id
      });
    }
  }

  return NextResponse.json({ received: true });
}
