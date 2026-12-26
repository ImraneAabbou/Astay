"use client";

import { useI18n } from "@/i18n/client";
import { Badge } from "@/components/ui/Badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";

export default function MyProposalsPage() {
  const { t } = useI18n();

  return (
    <div className="space-y-6">
      <Badge tone="teal">{t("mine.title")}</Badge>
      <Card>
        <CardTitle>{t("mine.title")}</CardTitle>
        <CardDescription>{t("mine.empty")}</CardDescription>
      </Card>
    </div>
  );
}
