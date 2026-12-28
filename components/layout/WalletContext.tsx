"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { connectWallet } from "@/lib/blockchain/wallet";
import { localizeError } from "@/lib/errors";
import { useI18n } from "@/i18n/client";
import type { Address, WalletState } from "@/types";

interface WalletContextValue extends WalletState {
  connect: () => Promise<void>;
  disconnect: () => void;
}

const WalletContext = createContext<WalletContextValue | null>(null);

const DISCONNECT_FLAG = "astay:walletDisconnected";

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used inside WalletProvider");
  return ctx;
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const [wallet, setWallet] = useState<WalletState>({ status: "disconnected" });

  useEffect(() => {
    const eth = window.ethereum;
    if (!eth) return;

    let cancelled = false;

    const onAccountsChanged = (accounts: unknown) => {
      const list = accounts as string[];
      if (list.length === 0) {
        setWallet({ status: "disconnected" });
      } else {
        setWallet((prev) => ({ ...prev, status: "connected", address: list[0] as Address }));
      }
    };
    const onChainChanged = (chainId: unknown) => {
      setWallet((prev) => ({ ...prev, chainId: Number(chainId) }));
    };

    eth.on?.("accountsChanged", onAccountsChanged);
    eth.on?.("chainChanged", onChainChanged);

    const wasDisconnected = window.localStorage.getItem(DISCONNECT_FLAG) === "1";
    if (!wasDisconnected) {
      void (async () => {
        try {
          const accounts = (await eth.request({ method: "eth_accounts" })) as string[];
          if (cancelled || accounts.length === 0) return;
          const chainId = (await eth.request({ method: "eth_chainId" })) as string;
          if (cancelled) return;
          setWallet({ status: "connected", address: accounts[0] as Address, chainId: Number(chainId) });
        } catch {
          // Ignore restore errors; user can still connect manually.
        }
      })();
    }

    return () => {
      cancelled = true;
      eth.removeListener?.("accountsChanged", onAccountsChanged);
      eth.removeListener?.("chainChanged", onChainChanged);
    };
  }, []);

  const connect = useCallback(async () => {
    setWallet((s) => ({ ...s, status: "connecting" }));
    try {
      const { address, chainId } = await connectWallet();
      window.localStorage.removeItem(DISCONNECT_FLAG);
      setWallet({ status: "connected", address, chainId });
    } catch (err) {
      console.error("Wallet connect failed:", err);
      window.alert(localizeError(err, t));
      setWallet({ status: "disconnected" });
    }
  }, [t]);

  const disconnect = useCallback(() => {
    window.localStorage.setItem(DISCONNECT_FLAG, "1");
    setWallet({ status: "disconnected" });
  }, []);

  return (
    <WalletContext.Provider value={{ ...wallet, connect, disconnect }}>
      {children}
    </WalletContext.Provider>
  );
}
