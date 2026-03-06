import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { StorePrice } from "@/constants/products";
import Colors from "@/constants/colors";

interface StoreComparisonProps {
  stores: StorePrice[];
}

const STORE_LOGO_COLORS: Record<string, string> = {
  C: "#E31837",
  W: "#0071CE",
  A: "#FF9900",
  T: "#CC0000",
  K: "#003087",
  WF: "#00674B",
  CV: "#CC0000",
  Wg: "#E31837",
  DG: "#FFD700",
  S: "#0076A5",
  "7": "#E31837",
  $: "#4CAF50",
  Gas: "#FF6B35",
  VN: "#6C5CE7",
};

export function StoreComparison({ stores }: StoreComparisonProps) {
  const sorted = [...stores].sort((a, b) => {
    const priceA = a.isOnSale && a.salePrice ? a.salePrice : a.price;
    const priceB = b.isOnSale && b.salePrice ? b.salePrice : b.price;
    return priceA - priceB;
  });

  const bestPrice = sorted[0]?.isOnSale && sorted[0]?.salePrice ? sorted[0].salePrice! : sorted[0]?.price;
  const worstPrice = sorted[sorted.length - 1]?.price;

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Where to Buy</Text>
      <View style={styles.savingsBanner}>
        <Ionicons name="cash-outline" size={16} color={Colors.green} />
        <Text style={styles.savingsText}>
          Save up to <Text style={styles.savingsAmount}>${(worstPrice - bestPrice).toFixed(2)}</Text> by choosing the best store
        </Text>
      </View>

      {sorted.map((store, i) => {
        const displayPrice = store.isOnSale && store.salePrice ? store.salePrice : store.price;
        const isBest = i === 0;
        const isWorst = i === sorted.length - 1;
        const logoColor = STORE_LOGO_COLORS[store.logo] || Colors.textMuted;

        return (
          <View key={store.store} style={[styles.storeRow, isBest && styles.bestRow, !store.inStock && styles.outOfStockRow]}>
            <View style={[styles.storeLogo, { backgroundColor: logoColor + "22", borderColor: logoColor + "44" }]}>
              <Text style={[styles.storeLogoText, { color: logoColor }]}>{store.logo}</Text>
            </View>

            <View style={styles.storeInfo}>
              <View style={styles.storeNameRow}>
                <Text style={styles.storeName}>{store.store}</Text>
                {store.type === "online" && (
                  <View style={styles.onlineBadge}>
                    <Ionicons name="globe-outline" size={10} color={Colors.blue} />
                    <Text style={styles.onlineText}>Online</Text>
                  </View>
                )}
                {!store.inStock && (
                  <View style={styles.outOfStockBadge}>
                    <Text style={styles.outOfStockText}>Out of Stock</Text>
                  </View>
                )}
              </View>
              {store.isOnSale && store.salePrice && (
                <Text style={styles.saleLabel}>Sale — was ${store.price.toFixed(2)}</Text>
              )}
            </View>

            <View style={styles.priceSection}>
              <Text style={[styles.price, isBest && styles.bestPrice, isWorst && styles.worstPrice, !store.inStock && styles.outOfStockPrice]}>
                ${displayPrice.toFixed(2)}
              </Text>
              {isBest && store.inStock && (
                <View style={styles.bestBadge}>
                  <Text style={styles.bestBadgeText}>BEST</Text>
                </View>
              )}
              {isWorst && store.inStock && (
                <Text style={styles.worstExtra}>+${(displayPrice - bestPrice).toFixed(2)}</Text>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 8,
  },
  sectionTitle: {
    color: Colors.text,
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    marginBottom: 12,
    paddingHorizontal: 20,
  },
  savingsBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.greenSoft,
    marginHorizontal: 20,
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  savingsText: {
    color: Colors.text,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    flex: 1,
  },
  savingsAmount: {
    color: Colors.green,
    fontFamily: "Inter_700Bold",
  },
  storeRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.cardBorder,
    gap: 12,
  },
  bestRow: {
    backgroundColor: Colors.greenSoft,
  },
  outOfStockRow: {
    opacity: 0.5,
  },
  storeLogo: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  storeLogoText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
  },
  storeInfo: {
    flex: 1,
    gap: 2,
  },
  storeNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  storeName: {
    color: Colors.text,
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
  onlineBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: Colors.blueSoft,
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  onlineText: {
    color: Colors.blue,
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
  },
  outOfStockBadge: {
    backgroundColor: Colors.accentSoft,
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  outOfStockText: {
    color: Colors.accent,
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
  },
  saleLabel: {
    color: Colors.green,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  priceSection: {
    alignItems: "flex-end",
    gap: 2,
  },
  price: {
    color: Colors.text,
    fontSize: 17,
    fontFamily: "Inter_700Bold",
  },
  bestPrice: {
    color: Colors.green,
  },
  worstPrice: {
    color: Colors.accent,
  },
  outOfStockPrice: {
    color: Colors.textMuted,
  },
  bestBadge: {
    backgroundColor: Colors.green,
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  bestBadgeText: {
    color: "#000",
    fontSize: 9,
    fontFamily: "Inter_700Bold",
  },
  worstExtra: {
    color: Colors.accent,
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
});
