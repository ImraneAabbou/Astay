"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { connectWallet } from "@/lib/blockchain/wallet";
import type { Address, WalletState } from "@/types";

interface WalletContextValue extends WalletState {
  connect: () => Promise<void>;
  disconnect: () => void;
}

const WalletContext = createContext<WalletContextValue | null>(null);

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used inside WalletProvider");
  return ctx;
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [wallet, setWallet] = useState<WalletState>({ status: "disconnected" });

  useEffect(() => {
    const eth = window.ethereum;
    if (!eth) return;
    const onAccountsChanged = (accounts: unknown) => {
      const list = accounts as string[];
      if (list.length === 0) setWallet({ status: "disconnected" });
      else setWallet((prev) => ({ ...prev, status: "connected", address: list[0] as Address }));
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

  const connect = useCallback(async () => {
    setWallet((s) => ({ ...s, status: "connecting" }));
    try {
      const { address, chainId } = await connectWallet();
      setWallet({ status: "connected", address, chainId });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to connect wallet";
      window.alert(message);
      setWallet({ status: "disconnected" });
    }
  }, []);

  const disconnect = useCallback(() => setWallet({ status: "disconnected" }), []);

  return (
    <WalletContext.Provider value={{ ...wallet, connect, disconnect }}>
      {children}
    </WalletContext.Provider>
  );
}
