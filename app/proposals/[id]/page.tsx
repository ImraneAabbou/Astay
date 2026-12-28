"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useI18n } from "@/i18n/client";
import { CheckCircleIcon, ClockIcon } from "@/components/icons";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { useWallet } from "@/components/layout/WalletContext";
import { sendVote } from "@/lib/blockchain/wallet";
import { publicClient } from "@/lib/blockchain/client";
import { CONTRACT_ADDRESS } from "@/lib/blockchain/config";
import { astayAbi } from "@/lib/blockchain/abi";
import { localizeError } from "@/lib/errors";
import type { ProposalView } from "@/types";

type WireProposal = Omit<ProposalView, "id" | "createdAt" | "start" | "end" | "totalVotes" | "tallies"> & {
  id: string;
  createdAt: string;
  start: string;
  end: string;
  totalVotes: string;
  tallies: string[];
};

function ProposalContent() {
  const { id } = useParams<{ id: string }>();
  const { t } = useI18n();
  const { status, address, connect } = useWallet();
  const [proposal, setProposal] = useState<WireProposal | null>(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [voting, setVoting] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/proposals/${id}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t("common.error"));
      setProposal(data as WireProposal);
      if (address) {
        const voted = await publicClient.readContract({
          address: CONTRACT_ADDRESS,
          abi: astayAbi,
          functionName: "hasVoted",
          args: [BigInt(id), address],
        });
        setHasVoted(voted);
      } else {
        setHasVoted(false);
      }
    } catch (err) {
      console.error("Load proposal failed:", err);
      setProposal(null);
      setError(localizeError(err, t));
    } finally {
      setLoading(false);
    }
  }, [id, address, t]);

  useEffect(() => {
    void load();
  }, [load]);

  const castVote = async (optionIndex: number) => {
    if (status !== "connected" || !address) {
      await connect();
      return;
    }
    setVoting(optionIndex);
    setError("");
    try {
      const hash = await sendVote({ account: address, proposalId: BigInt(id), optionIndex });
      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      if (receipt.status !== "success") {
        throw new Error(t("errors.txReverted"));
      }
      await load();
    } catch (err) {
      console.error("Vote failed:", err);
      setError(localizeError(err, t));
    } finally {
      setVoting(null);
    }
  };

  if (loading) return <p className="text-sm text-slate-500">{t("common.loading")}</p>;
  if (!proposal) {
    return (
      <Card>
        <CardTitle>{t("proposal.notFound")}</CardTitle>
        <CardDescription>{error}</CardDescription>
        <Link href="/" className="mt-4 inline-block text-sm text-teal-700 hover:underline dark:text-teal-400">{t("common.back")}</Link>
      </Card>
    );
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const startSec = Number(proposal.start);
  const endSec = Number(proposal.end);
  const noEnd = endSec === 0;
  const open = nowSec >= startSec && (noEnd || nowSec <= endSec);
  const canVote = status === "connected" && open && !hasVoted;
  const total = Number(proposal.totalVotes);
  const options = proposal.metadata?.options ?? [];
  const tallies = proposal.tallies.map(Number);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Badge tone="teal">{t("proposal.title")} <bdi>{proposal.id}</bdi></Badge>
          <Badge tone={open ? "amber" : "slate"}>
            <ClockIcon size={13} className="me-1" />{open ? t("proposal.open") : t("proposal.ended")}
          </Badge>
        </div>
        <h1 dir="auto" className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {proposal.metadata?.title ?? "—"}
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {t("proposal.by")} <bdi className="font-mono">{proposal.creator.slice(0, 6)}…{proposal.creator.slice(-4)}</bdi>
          {" · "}{t("proposal.createdAt")} <bdi>{new Date(Number(proposal.createdAt) * 1000).toLocaleString()}</bdi>
          {" · "}{open ? t("proposal.open") : t("proposal.ended")}{!noEnd ? <> <bdi>{new Date(endSec * 1000).toLocaleString()}</bdi></> : ""}
        </p>
      </div>

      {!proposal.metadataValid && (
        <Card className="border-rose-300 bg-rose-50/60 dark:border-rose-800 dark:bg-rose-950/30">
          <p className="text-sm text-rose-700 dark:text-rose-300">{t("proposal.invalidMetadata")}</p>
        </Card>
      )}

      {proposal.metadata?.desc && (
        <Card>
          <p dir="auto" className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300">{proposal.metadata.desc}</p>
        </Card>
      )}

      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2"><CheckCircleIcon size={18} />{t("proposal.results")}</CardTitle>
          <span className="text-xs text-slate-500">{total} {t("proposal.votes")}</span>
        </div>

        <div className="space-y-3">
          {options.map((opt, i) => {
            const count = tallies[i] ?? 0;
            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
            return (
              <div key={i} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <div className="flex items-start gap-4">
                  {opt.img && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={opt.img}
                      alt={opt.title}
                      className="h-20 w-20 shrink-0 rounded-lg bg-slate-100 object-cover dark:bg-slate-800"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p dir="auto" className="font-medium text-slate-900 dark:text-slate-100">{opt.title}</p>
                        {opt.desc && <p dir="auto" className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{opt.desc}</p>}
                      </div>
                      <span className="shrink-0 text-sm font-semibold text-teal-700 dark:text-teal-400">{pct}% · {count} {t("proposal.votes")}</span>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div className="h-full rounded-full bg-teal-500 transition-all" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="mt-3 flex justify-end">
                      <Button
                        size="sm"
                        variant={canVote ? "primary" : "secondary"}
                        disabled={!canVote || voting !== null}
                        onClick={() => castVote(i)}
                      >
                        {voting === i ? t("proposal.voting") : status !== "connected" ? t("proposal.connectToVote") : hasVoted ? t("proposal.alreadyVoted") : !open ? t("proposal.expired") : t("proposal.vote")}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">{t("proposal.viewOnly")}</p>
        {error && <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}
        <Link href="/" className="block text-sm text-teal-700 hover:underline dark:text-teal-400">{t("common.back")}</Link>
      </Card>
    </div>
  );
}

export default function ProposalPage() {
  return (
    <Suspense fallback={<div className="text-sm text-slate-500">Loading...</div>}>
      <ProposalContent />
    </Suspense>
  );
}
