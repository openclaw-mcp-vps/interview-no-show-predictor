import { NextResponse } from "next/server";
import { z } from "zod";
import { hasPurchaseForEmail } from "@/lib/database";

export const runtime = "nodejs";

const verifySchema = z.object({
  email: z.string().email()
});

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);
  const parsed = verifySchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid purchase email." }, { status: 400 });
  }

  const normalizedEmail = parsed.data.email.toLowerCase().trim();
  const hasPurchase = await hasPurchaseForEmail(normalizedEmail);

  if (!hasPurchase) {
    return NextResponse.json(
      {
        error:
          "No completed Stripe purchase found for that email yet. If payment was just completed, wait a minute and try again."
      },
      { status: 403 }
    );
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set("ins_access", "active", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
    path: "/"
  });

  return response;
}
