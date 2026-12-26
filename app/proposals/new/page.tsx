"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/i18n/client";
import { PlusIcon } from "@/components/icons";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

interface DraftOption {
  title: string;
  img: string;
  desc: string;
}

export default function CreateProposalPage() {
  const { t } = useI18n();
  const router = useRouter();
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
    if (options.length < 2 || options.some((o) => !o.title.trim())) {
      setError(t("create.minOptions"));
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/proposals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          desc: desc.trim() || undefined,
          end: Math.floor(new Date(endDate).getTime() / 1000),
          options: options.map((o) => ({
            title: o.title.trim(),
            img: o.img.trim() || undefined,
            desc: o.desc.trim() || undefined,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t("common.error"));
      // Next step: wallet signs createProposal(data.hash, data.uri, ...) then route to /proposals/:id
      setError("Metadata pinned. On-chain transaction wiring pending.");
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.error"));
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
          <Input label={t("create.proposalTitle")} placeholder={t("create.proposalTitlePlaceholder")} value={title} onChange={(e) => setTitle(e.target.value)} required />
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-800 dark:text-slate-200">{t("create.description")}</span>
            <textarea rows={3} placeholder={t("create.descriptionPlaceholder")} value={desc} onChange={(e) => setDesc(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-900 outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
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
                  <Input label={`${t("create.optionTitle")} ${i + 1}`} value={opt.title} onChange={(e) => setOptions((prev) => prev.map((o, j) => (j === i ? { ...o, title: e.target.value } : o)))} required />
                  <Input label={t("create.optionImage")} value={opt.img} onChange={(e) => setOptions((prev) => prev.map((o, j) => (j === i ? { ...o, img: e.target.value } : o)))} />
                  <div className="sm:col-span-2">
                    <Input label={t("create.optionDescription")} value={opt.desc} onChange={(e) => setOptions((prev) => prev.map((o, j) => (j === i ? { ...o, desc: e.target.value } : o)))} />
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

          <Input label={t("create.endDate")} type="datetime-local" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />

          {error && <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}
          <Button type="submit" disabled={submitting} icon={<PlusIcon size={16} />}>
            {submitting ? t("create.submitting") : t("create.submit")}
          </Button>
        </form>
      </Card>
    </div>
  );
}
