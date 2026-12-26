import { NextResponse } from "next/server";
import { readProposal } from "@/lib/blockchain/read";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^\d+$/.test(id)) {
    return NextResponse.json({ error: "Invalid proposal id" }, { status: 400 });
  }
  try {
    const proposal = await readProposal(BigInt(id));
    if (!proposal) return NextResponse.json({ error: "Proposal not found" }, { status: 404 });
    return NextResponse.json({
      ...proposal,
      id: proposal.id.toString(),
      createdAt: proposal.createdAt.toString(),
      start: proposal.start.toString(),
      end: proposal.end.toString(),
      totalVotes: proposal.totalVotes.toString(),
      tallies: proposal.tallies.map((t) => t.toString()),
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Read failed" },
      { status: 500 },
    );
  }
}
