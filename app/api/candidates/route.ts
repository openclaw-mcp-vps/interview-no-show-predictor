import { NextResponse } from "next/server";
import { candidateInputSchema } from "@/lib/types";
import { addCandidateRecord, listCandidateRecords } from "@/lib/database";
import { predictNoShow } from "@/lib/ml-model";

export const runtime = "nodejs";

export async function GET() {
  const candidates = await listCandidateRecords();
  return NextResponse.json({ candidates });
}

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);
  const parsed = candidateInputSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid candidate input",
        details: parsed.error.flatten()
      },
      { status: 400 }
    );
  }

  const prediction = predictNoShow(parsed.data);
  const candidate = await addCandidateRecord(parsed.data, prediction);

  return NextResponse.json({ candidate }, { status: 201 });
}
