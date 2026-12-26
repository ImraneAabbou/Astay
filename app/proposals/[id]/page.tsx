"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useI18n } from "@/i18n/client";
import { CheckCircleIcon, ClockIcon } from "@/components/icons";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";

function ProposalContent() {
  const { id } = useParams<{ id: string }>();
  const { t } = useI18n();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-1">
          <Badge tone="teal">{t("proposal.title")} #{id}</Badge>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t("proposal.results")}
          </h1>
        </div>
        <Badge tone="amber"><ClockIcon size={13} className="mr-1" />{t("proposal.open")}</Badge>
      </div>

      <Card>
        <CardTitle>{t("proposal.notFound")}</CardTitle>
        <CardDescription>
          On-chain proposal loading is wired once the contract is deployed. Same view is rendered for everyone; non-walleted users can view only.
        </CardDescription>
      </Card>

      <Card className="space-y-3">
        <CardTitle className="flex items-center gap-2"><CheckCircleIcon size={18} />{t("proposal.results")}</CardTitle>
        <CardDescription>{t("proposal.viewOnly")}</CardDescription>
        <Button variant="secondary" disabled>{t("proposal.vote")}</Button>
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
