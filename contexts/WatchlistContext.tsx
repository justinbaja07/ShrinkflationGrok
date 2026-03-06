import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Product } from "@/constants/products";

interface WatchlistContextValue {
  watchlist: Product[];
  addToWatchlist: (product: Product) => void;
  removeFromWatchlist: (productId: string) => void;
  isInWatchlist: (productId: string) => boolean;
  recentlyScanned: Product[];
  addRecentlyScan: (product: Product) => void;
}

const WatchlistContext = createContext<WatchlistContextValue | null>(null);

const WATCHLIST_KEY = "shrink_alert_watchlist";
const RECENT_KEY = "shrink_alert_recent";

export function WatchlistProvider({ children }: { children: ReactNode }) {
  const [watchlist, setWatchlist] = useState<Product[]>([]);
  const [recentlyScanned, setRecentlyScanned] = useState<Product[]>([]);

  useEffect(() => {
    async function load() {
      try {
        const wl = await AsyncStorage.getItem(WATCHLIST_KEY);
        const rc = await AsyncStorage.getItem(RECENT_KEY);
        if (wl) setWatchlist(JSON.parse(wl));
        if (rc) setRecentlyScanned(JSON.parse(rc));
      } catch (e) {
        console.error("Failed to load watchlist", e);
      }
    }
    load();
  }, []);

  const addToWatchlist = async (product: Product) => {
    setWatchlist((prev) => {
      if (prev.find((p) => p.id === product.id)) return prev;
      const next = [product, ...prev];
      AsyncStorage.setItem(WATCHLIST_KEY, JSON.stringify(next));
      return next;
    });
  };

  const removeFromWatchlist = async (productId: string) => {
    setWatchlist((prev) => {
      const next = prev.filter((p) => p.id !== productId);
      AsyncStorage.setItem(WATCHLIST_KEY, JSON.stringify(next));
      return next;
    });
  };

  const isInWatchlist = (productId: string) => {
    return watchlist.some((p) => p.id === productId);
  };

  const addRecentlyScan = async (product: Product) => {
    setRecentlyScanned((prev) => {
      const filtered = prev.filter((p) => p.id !== product.id);
      const next = [product, ...filtered].slice(0, 10);
      AsyncStorage.setItem(RECENT_KEY, JSON.stringify(next));
      return next;
    });
  };

  const value = useMemo(
    () => ({ watchlist, addToWatchlist, removeFromWatchlist, isInWatchlist, recentlyScanned, addRecentlyScan }),
    [watchlist, recentlyScanned]
  );

  return <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>;
}

export function useWatchlist() {
  const ctx = useContext(WatchlistContext);
  if (!ctx) throw new Error("useWatchlist must be used within WatchlistProvider");
  return ctx;
}
