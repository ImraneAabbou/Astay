"use client";

import { useState } from "react";
import { decodeEventLog } from "viem";
import { useRouter } from "next/navigation";
import { useI18n } from "@/i18n/client";
import { PlusIcon } from "@/components/icons";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useWallet } from "@/components/layout/WalletContext";
import { sendCreateProposal } from "@/lib/blockchain/wallet";
import { publicClient } from "@/lib/blockchain/client";
import { astayAbi } from "@/lib/blockchain/abi";
import { localizeError } from "@/lib/errors";

interface DraftOption {
  title: string;
  img: string;
  desc: string;
}

export default function CreateProposalPage() {
  const { t } = useI18n();
  const router = useRouter();
  const { status, address, connect } = useWallet();
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [endDate, setEndDate] = useState("");
  const [options, setOptions] = useState<DraftOption[]>([
    { title: "Yes", img: "", desc: "" },
    { title: "No", img: "", desc: "" },
  ]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (status !== "connected" || !address) {
      await connect();
      return;
    }
    if (options.length < 2 || options.some((o) => !o.title.trim())) {
      setError(t("create.minOptions"));
      return;
    }
    const end = endDate ? Math.floor(new Date(endDate).getTime() / 1000) : 0;
    if (endDate && (!Number.isFinite(end) || end <= Math.floor(Date.now() / 1000))) {
      setError(t("errors.endTimeFuture"));
      return;
    }

    setSubmitting(true);
    try {
      // 1. Pin canonical metadata via server (hides PINATA_JWT) -> get CID + fingerprint
      const res = await fetch("/api/proposals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          desc: desc.trim() || undefined,
          options: options.map((o) => ({
            title: o.title.trim(),
            img: o.img.trim() || undefined,
            desc: o.desc.trim() || undefined,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t("common.error"));

      // 2. Wallet signs createProposal with immutable metadataUri + fingerprint
      const txHash = await sendCreateProposal({
        account: address,
        metadataUri: data.uri,
        metadataHash: data.hash,
        optionCount: options.length,
        end: BigInt(end),
      });

      // 3. Wait for receipt, read emitted proposalId, route to /proposals/:id
      const receipt = await publicClient.waitForTransactionReceipt({ hash: txHash });
      if (receipt.status !== "success") {
        throw new Error(t("errors.txReverted"));
      }
      const log = receipt.logs.find((l) => l.address.toLowerCase() === process.env.NEXT_PUBLIC_CONTRACT_ADDRESS?.toLowerCase());
      if (!log) throw new Error(t("errors.proposalEventNotFound"));
      const decoded = decodeEventLog({
        abi: astayAbi,
        data: log.data,
        topics: log.topics,
      });
      if (decoded.eventName !== "ProposalCreated") throw new Error(t("errors.unexpectedEvent"));
      const proposalId = decoded.args.proposalId;
      router.push(`/proposals/${proposalId}`);
    } catch (err) {
      console.error("Create proposal failed:", err);
      setError(localizeError(err, t));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge tone="teal">{t("create.title")}</Badge>
      </div>
      <Card>
        <form onSubmit={submit} className="space-y-6">
          <Input label={t("create.proposalTitle")} placeholder={t("create.proposalTitlePlaceholder")} value={title} onChange={(e) => setTitle(e.target.value)} required dir="auto" />
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-200">{t("create.description")}</span>
            <textarea dir="auto" rows={3} placeholder={t("create.descriptionPlaceholder")} value={desc} onChange={(e) => setDesc(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-900 outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
          </label>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{t("create.options")}</span>
              <Button type="button" variant="ghost" size="sm" icon={<PlusIcon size={15} />} onClick={() => setOptions((prev) => [...prev, { title: "", img: "", desc: "" }])}>
                {t("create.addOption")}
              </Button>
            </div>
            {options.map((opt, i) => (
              <div key={i} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input label={`${t("create.optionTitle")} ${i + 1}`} value={opt.title} onChange={(e) => setOptions((prev) => prev.map((o, j) => (j === i ? { ...o, title: e.target.value } : o)))} required dir="auto" />
                  <Input label={t("create.optionImage")} value={opt.img} onChange={(e) => setOptions((prev) => prev.map((o, j) => (j === i ? { ...o, img: e.target.value } : o)))} dir="ltr" />
                  <div className="sm:col-span-2">
                    <Input label={t("create.optionDescription")} value={opt.desc} onChange={(e) => setOptions((prev) => prev.map((o, j) => (j === i ? { ...o, desc: e.target.value } : o)))} dir="auto" />
                  </div>
                </div>
                {options.length > 2 && (
                  <Button type="button" variant="ghost" size="sm" className="mt-2" onClick={() => setOptions((prev) => prev.filter((_, j) => j !== i))}>
                    {t("create.removeOption")}
                  </Button>
                )}
              </div>
            ))}
          </div>

          <Input label={t("create.endDate")} type="datetime-local" value={endDate} onChange={(e) => setEndDate(e.target.value)} hint={t("create.endDateHint")} />

          {status !== "connected" && <p className="text-xs text-amber-600 dark:text-amber-400">{t("wallet.viewOnlyNotice")}</p>}
          {error && <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}
          <Button type="submit" disabled={submitting} icon={<PlusIcon size={16} />}>
            {submitting ? t("create.submitting") : status === "connected" ? t("create.submit") : t("wallet.connect")}
          </Button>
        </form>
      </Card>
    </div>
  );
}
