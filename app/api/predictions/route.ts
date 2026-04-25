import { NextResponse } from "next/server";
import { candidateInputSchema } from "@/lib/types";
import { predictNoShow } from "@/lib/ml-model";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);
  const parsed = candidateInputSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid candidate payload",
        details: parsed.error.flatten()
      },
      { status: 400 }
    );
  }

  const prediction = predictNoShow(parsed.data);
  return NextResponse.json({ prediction });
}
