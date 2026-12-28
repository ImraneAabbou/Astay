"use client";

import { useI18n } from "@/i18n/client";
import { WalletIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { useWallet } from "./WalletContext";

export function WalletControls() {
  const { t } = useI18n();
  const { status, address, connect, disconnect } = useWallet();

  if (status === "connected" && address) {
    const short = `${address.slice(0, 6)}…${address.slice(-4)}`;
    return (
      <Button variant="secondary" size="sm" onClick={disconnect} title={address}>
        <WalletIcon size={16} />
        <bdi dir="ltr">{short}</bdi>
      </Button>
    );
  }

  return (
    <Button size="sm" onClick={connect} disabled={status === "connecting"} icon={<WalletIcon size={16} />}>
      {status === "connecting" ? t("wallet.connecting") : t("wallet.connect")}
    </Button>
  );
}
