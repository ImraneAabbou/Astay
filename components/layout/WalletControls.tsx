"use client";

import { useEffect, useState } from "react";
import type { Address, WalletState } from "@/types";
import { useI18n } from "@/i18n/client";
import { WalletIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on?: (event: string, handler: (...args: unknown[]) => void) => void;
      removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
    };
  }
}

export function WalletControls() {
  const { t } = useI18n();
  const [wallet, setWallet] = useState<WalletState>({ status: "disconnected" });

  useEffect(() => {
    const eth = window.ethereum;
    if (!eth) return;
    const onAccountsChanged = (accounts: unknown) => {
      const list = accounts as string[];
      if (list.length === 0) setWallet({ status: "disconnected" });
      else setWallet({ status: "connected", address: list[0] as Address });
    };
    const onChainChanged = (chainId: unknown) => {
      setWallet((prev) => ({ ...prev, chainId: Number(chainId) }));
    };
    eth.on?.("accountsChanged", onAccountsChanged);
    eth.on?.("chainChanged", onChainChanged);
    return () => {
      eth.removeListener?.("accountsChanged", onAccountsChanged);
      eth.removeListener?.("chainChanged", onChainChanged);
    };
  }, []);

  const connect = async () => {
    const eth = window.ethereum;
    if (!eth) {
      window.alert("No injected wallet found. Install MetaMask or use a wallet browser.");
      return;
    }
    setWallet((s) => ({ ...s, status: "connecting" }));
    try {
      const accounts = (await eth.request({ method: "eth_requestAccounts" })) as string[];
      const chainId = (await eth.request({ method: "eth_chainId" })) as string;
      setWallet({ status: "connected", address: accounts[0] as Address, chainId: Number(chainId) });
    } catch {
      setWallet({ status: "disconnected" });
    }
  };

  const disconnect = () => setWallet({ status: "disconnected" });

  if (wallet.status === "connected" && wallet.address) {
    const short = `${wallet.address.slice(0, 6)}…${wallet.address.slice(-4)}`;
    return (
      <Button variant="secondary" size="sm" onClick={disconnect} title={wallet.address}>
        <WalletIcon size={16} />
        {short}
      </Button>
    );
  }

  return (
    <Button size="sm" onClick={connect} disabled={wallet.status === "connecting"} icon={<WalletIcon size={16} />}>
      {wallet.status === "connecting" ? t("wallet.connecting") : t("wallet.connect")}
    </Button>
  );
}
