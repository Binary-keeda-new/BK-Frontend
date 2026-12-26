"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";
import { fetchWalletBalance, fetchWalletConfig, WalletStats, fetchUnseenRewards, acknowledgeTransaction } from "@/features/wallet/api/wallet.api";
import { useSession } from "@descope/nextjs-sdk/client";
import { usePathname } from "next/navigation";
import PurchaseDialog from "@/features/wallet/components/PurchaseDialog";
import { useNotification } from "@/providers/NotificationProvider";

interface WalletContextType extends WalletStats {
  config: any;
  loading: boolean;
  error: string | null;
  refreshWallet: () => Promise<void>;
  isPurchaseModalOpen: boolean;
  openPurchaseModal: () => void;
  closePurchaseModal: () => void;
}

const defaultStats: WalletStats = {
  balance: 0,
  lifetimeEarned: 0,
  lifetimeSpent: 0,
  status: "active",
};

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated, isSessionLoading } = useSession();
  const pathname = usePathname();
  const isAuthRoute = pathname?.startsWith("/auth") ?? false;
  const [stats, setStats] = useState<WalletStats>(defaultStats);
  const [config, setConfig] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);
  const { notifyReward, notifyCelebration } = useNotification();

  const openPurchaseModal = useCallback(() => setIsPurchaseModalOpen(true), []);
  const closePurchaseModal = useCallback(() => setIsPurchaseModalOpen(false), []);

  const fetchTimeout = React.useRef<NodeJS.Timeout | null>(null);
  const fetchPromise = React.useRef<{ resolve: () => void, reject: (err: any) => void }[]>([]);

  const refreshWallet = useCallback(() => {
    if (!isAuthenticated) return Promise.resolve();

    return new Promise<void>((resolve, reject) => {
      fetchPromise.current.push({ resolve, reject });

      if (fetchTimeout.current) {
        clearTimeout(fetchTimeout.current);
      }

      fetchTimeout.current = setTimeout(async () => {
        const queue = fetchPromise.current;
        fetchPromise.current = [];
        fetchTimeout.current = null;

        try {
          setLoading(true);
          setError(null);
          const [data, configData] = await Promise.all([
            fetchWalletBalance(),
            fetchWalletConfig()
          ]);
          setStats(data);
          setConfig(configData);

          if (data.hasUnseenRewards) {
            fetchUnseenRewards().then(unseen => {
              unseen.forEach(reward => {
                notifyCelebration(
                  reward.metadata?.title || "Emple Reward",
                  reward.metadata?.description || "You have received a new reward.",
                  reward.amount,
                  reward._id,
                  () => {
                    acknowledgeTransaction(reward._id).catch(console.error);
                  }
                );
              });
            }).catch(console.error);
          }

          queue.forEach(q => q.resolve());
        } catch (err: any) {
          console.error("Failed to refresh wallet:", err.message || "Unknown error");
          setError(err.message || "Failed to load wallet balance");
          queue.forEach(q => q.reject(err));
        } finally {
          setLoading(false);
        }
      }, 50);
    });
  }, [isAuthenticated]);

  useEffect(() => {
    if (isSessionLoading) return;

    if (isAuthenticated && !isAuthRoute) {
      refreshWallet();

      if (typeof window !== "undefined" && localStorage.getItem("show_signup_bonus") === "true") {
        localStorage.removeItem("show_signup_bonus");
        setTimeout(() => {
          notifyReward("Signup Bonus", "Welcome to Emple! Your signup bonus has been added.", 50);
        }, 500);
      }
    } else if (!isAuthenticated) {
      setStats(defaultStats);
      setConfig(null);
      setLoading(false);
    } else {
      setLoading(false);
    }
  }, [isAuthenticated, isSessionLoading, isAuthRoute, refreshWallet, notifyReward]);

  return (
    <WalletContext.Provider value={{ ...stats, config, loading, error, refreshWallet, isPurchaseModalOpen, openPurchaseModal, closePurchaseModal }}>
      {children}
      <PurchaseDialog />
    </WalletContext.Provider>
  );
};

export const useWallet = (): WalletContextType => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error("useWallet must be used within a WalletProvider");
  }
  return context;
};
