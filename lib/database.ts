import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { CandidateInput, CandidateRecord, PredictionResult, PurchaseRecord } from "@/lib/types";

const dataDir = path.join(process.cwd(), "data");
const candidatesFile = path.join(dataDir, "candidates.json");
const purchasesFile = path.join(dataDir, "purchases.json");

async function ensureDataFiles() {
  await fs.mkdir(dataDir, { recursive: true });

  await Promise.all([
    fs.access(candidatesFile).catch(() => fs.writeFile(candidatesFile, "[]", "utf8")),
    fs.access(purchasesFile).catch(() => fs.writeFile(purchasesFile, "[]", "utf8"))
  ]);
}

async function readJsonFile<T>(filePath: string): Promise<T> {
  await ensureDataFiles();
  const raw = await fs.readFile(filePath, "utf8");
  return JSON.parse(raw) as T;
}

async function writeJsonFile<T>(filePath: string, value: T) {
  await ensureDataFiles();
  await fs.writeFile(filePath, JSON.stringify(value, null, 2), "utf8");
}

export async function listCandidateRecords(): Promise<CandidateRecord[]> {
  const candidates = await readJsonFile<CandidateRecord[]>(candidatesFile);
  return candidates
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function addCandidateRecord(
  candidateInput: CandidateInput,
  prediction: PredictionResult
): Promise<CandidateRecord> {
  const candidates = await readJsonFile<CandidateRecord[]>(candidatesFile);

  const candidate: CandidateRecord = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    ...candidateInput,
    prediction
  };

  candidates.unshift(candidate);
  await writeJsonFile(candidatesFile, candidates);
  return candidate;
}

export async function listPurchases(): Promise<PurchaseRecord[]> {
  return readJsonFile<PurchaseRecord[]>(purchasesFile);
}

export async function recordPurchase(
  purchase: Omit<PurchaseRecord, "purchasedAt"> & { purchasedAt?: string }
): Promise<PurchaseRecord> {
  const purchases = await readJsonFile<PurchaseRecord[]>(purchasesFile);
  const existing = purchases.find((entry) => entry.eventId === purchase.eventId);

  if (existing) {
    return existing;
  }

  const normalizedPurchase: PurchaseRecord = {
    ...purchase,
    email: purchase.email.toLowerCase(),
    purchasedAt: purchase.purchasedAt ?? new Date().toISOString()
  };

  purchases.unshift(normalizedPurchase);
  await writeJsonFile(purchasesFile, purchases);
  return normalizedPurchase;
}

export async function hasPurchaseForEmail(email: string): Promise<boolean> {
  const normalizedEmail = email.toLowerCase().trim();
  const purchases = await readJsonFile<PurchaseRecord[]>(purchasesFile);
  return purchases.some((entry) => entry.email === normalizedEmail);
}
