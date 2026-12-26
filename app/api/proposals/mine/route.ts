import { NextResponse } from "next/server";
import { readProposalsByCreator } from "@/lib/blockchain/read";
import type { Address } from "@/types";

export async function GET(request: Request) {
  const creator = new URL(request.url).searchParams.get("creator");
  if (!creator || !/^0x[a-fA-F0-9]{40}$/.test(creator)) {
    return NextResponse.json({ error: "Invalid creator address" }, { status: 400 });
  }
  try {
    const proposals = await readProposalsByCreator(creator as Address);
    return NextResponse.json({ proposals });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Read failed" },
      { status: 500 },
    );
  }
}
