"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useI18n } from "@/i18n/client";
import { ArrowRightIcon, PlusIcon, SearchIcon } from "@/components/icons";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

export default function HomePage() {
  const { t } = useI18n();
  const router = useRouter();
  const [id, setId] = useState("");

  const openProposal = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = id.trim();
    if (/^\d+$/.test(clean)) router.push(`/proposals/${clean}`);
  };

  return (
    <div className="space-y-8">
      <section className="space-y-3 text-center">
        <Badge tone="teal">Astay</Badge>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          {t("home.title")}
        </h1>
        <p className="mx-auto max-w-lg text-sm text-slate-600 dark:text-slate-400">
          {t("home.subtitle")}
        </p>
      </section>

      <Card className="space-y-4">
        <form onSubmit={openProposal} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Input
              label={t("home.idLabel")}
              name="proposalId"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder={t("home.idPlaceholder")}
              value={id}
              onChange={(e) => setId(e.target.value)}
              required
            />
          </div>
          <Button type="submit" icon={<ArrowRightIcon size={17} />}>
            {t("home.openProposal")}
          </Button>
        </form>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="flex flex-col justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <PlusIcon size={18} />
              {t("home.createProposal")}
            </CardTitle>
            <CardDescription>{t("wallet.viewOnlyNotice")}</CardDescription>
          </div>
          <Button variant="secondary" onClick={() => router.push("/proposals/new")}>
            {t("home.createProposal")}
          </Button>
        </Card>

        <Card className="flex flex-col justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <SearchIcon size={18} />
              {t("home.myProposals")}
            </CardTitle>
            <CardDescription>{t("home.myProposalsHint")}</CardDescription>
          </div>
          <Link href="/proposals/mine">
            <Button variant="secondary" className="w-full">
              {t("home.myProposals")}
            </Button>
          </Link>
        </Card>
      </div>
    </div>
  );
}
