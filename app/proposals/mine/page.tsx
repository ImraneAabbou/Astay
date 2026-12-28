"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useI18n } from "@/i18n/client";
import { Badge } from "@/components/ui/Badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { useWallet } from "@/components/layout/WalletContext";
import type { CreatedProposalSummary } from "@/lib/blockchain/read";

export default function MyProposalsPage() {
  const { t } = useI18n();
  const { status, address, connect } = useWallet();
  const [proposals, setProposals] = useState<CreatedProposalSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (status !== "connected" || !address) {
      setProposals([]);
      return;
    }
    let active = true;
    setLoading(true);
    setError("");
    fetch(`/api/proposals/mine?creator=${address}`, { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || t("common.error"));
        if (active) setProposals(data.proposals as CreatedProposalSummary[]);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : t("common.error"));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [status, address, t]);

  return (
    <div className="space-y-6">
      <Badge tone="teal">{t("mine.title")}</Badge>
      {status !== "connected" ? (
        <Card>
          <CardTitle>{t("mine.connectHint")}</CardTitle>
          <button type="button" onClick={connect} className="mt-3 text-sm font-medium text-teal-700 hover:underline dark:text-teal-400">
            {t("wallet.connect")}
          </button>
        </Card>
      ) : loading ? (
        <p className="text-sm text-slate-500">{t("mine.loading")}</p>
      ) : error ? (
        <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>
      ) : proposals.length === 0 ? (
        <Card>
          <CardTitle>{t("mine.title")}</CardTitle>
          <CardDescription>{t("mine.empty")}</CardDescription>
        </Card>
      ) : (
        <div className="space-y-3">
          {proposals.map((p) => (
            <Link key={p.id} href={`/proposals/${p.id}`} className="block">
              <Card className="transition hover:border-teal-400 dark:hover:border-teal-600">
                <CardTitle>Proposal #<bdi>{p.id}</bdi></CardTitle>
                <CardDescription className="truncate font-mono" dir="ltr">
                  <bdi>{p.metadataUri}</bdi> · <bdi>{p.optionCount}</bdi> options
                </CardDescription>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
