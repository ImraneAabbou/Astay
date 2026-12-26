import { NextResponse } from "next/server";
import { uploadMetadataToIpfs } from "@/lib/ipfs";
import type { CreateProposalInput, ProposalMetadata } from "@/types";

// Server-side metadata pinning: hides PINATA_JWT from the client.
export async function POST(request: Request) {
  try {
    const input = (await request.json()) as CreateProposalInput;
    if (!input.title || !Array.isArray(input.options) || input.options.length < 2) {
      return NextResponse.json({ error: "Invalid proposal metadata" }, { status: 400 });
    }
    const metadata: ProposalMetadata = {
      title: input.title,
      desc: input.desc,
      createdAt: new Date().toISOString(),
      options: input.options.map((o, index) => ({
        index,
        title: o.title,
        img: o.img,
        desc: o.desc,
      })),
    };
    const { uri, hash } = await uploadMetadataToIpfs(metadata);
    return NextResponse.json({ uri, hash, metadata });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Upload failed" },
      { status: 500 },
    );
  }
}
