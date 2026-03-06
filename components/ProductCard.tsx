import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Product } from "@/constants/products";
import Colors from "@/constants/colors";

interface ProductCardProps {
  product: Product;
  onPress: () => void;
  compact?: boolean;
}

export function ProductCard({ product, onPress, compact = false }: ProductCardProps) {
  const latest = product.priceHistory[product.priceHistory.length - 1];
  const first = product.priceHistory[0];
  const hasShrink = product.totalSizeReduction > 0;
  const hasPriceHike = product.totalPriceIncrease > 0;

  const severity = product.totalPriceIncrease + product.totalSizeReduction;
  const severityColor = severity > 60 ? Colors.accent : severity > 30 ? Colors.amber : Colors.green;

  return (
    <Pressable
      style={({ pressed }) => [styles.card, compact && styles.cardCompact, { opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }]}
      onPress={onPress}
    >
      <View style={styles.topRow}>
        <View style={styles.productMeta}>
          <Text style={styles.brand}>{product.brand}</Text>
          <Text style={styles.name} numberOfLines={compact ? 1 : 2}>{product.name}</Text>
          <Text style={styles.category}>{product.category}</Text>
        </View>
        <View style={[styles.severityBadge, { backgroundColor: severityColor + "22", borderColor: severityColor + "44" }]}>
          <Text style={[styles.severityNum, { color: severityColor }]}>+{severity}%</Text>
          <Text style={[styles.severityLabel, { color: severityColor }]}>impact</Text>
        </View>
      </View>

      {!compact && (
        <View style={styles.summaryBox}>
          <Text style={styles.summaryText} numberOfLines={2}>{product.shrinkflationSummary}</Text>
        </View>
      )}

      <View style={styles.statsRow}>
        {hasPriceHike && (
          <View style={[styles.stat, { backgroundColor: Colors.accentSoft }]}>
            <Ionicons name="trending-up" size={12} color={Colors.accent} />
            <Text style={[styles.statText, { color: Colors.accent }]}>+{product.totalPriceIncrease}% price</Text>
          </View>
        )}
        {hasShrink && (
          <View style={[styles.stat, { backgroundColor: Colors.amberSoft }]}>
            <Ionicons name="resize" size={12} color={Colors.amber} />
            <Text style={[styles.statText, { color: Colors.amber }]}>-{product.totalSizeReduction}% size</Text>
          </View>
        )}
        <View style={styles.priceStat}>
          <Text style={styles.oldPrice}>${first.price.toFixed(2)}</Text>
          <Ionicons name="arrow-forward" size={10} color={Colors.textMuted} />
          <Text style={styles.newPrice}>${latest.price.toFixed(2)}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    gap: 12,
    shadowColor: "rgba(0,0,0,0.06)",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  cardCompact: {
    padding: 12,
    gap: 8,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  productMeta: {
    flex: 1,
    gap: 2,
  },
  brand: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  name: {
    color: Colors.text,
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    lineHeight: 21,
  },
  category: {
    color: Colors.textMuted,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  severityBadge: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignItems: "center",
    minWidth: 60,
  },
  severityNum: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  severityLabel: {
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  summaryBox: {
    backgroundColor: Colors.surface,
    borderRadius: 10,
    padding: 10,
  },
  summaryText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  stat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  priceStat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginLeft: "auto",
  },
  oldPrice: {
    color: Colors.textMuted,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    textDecorationLine: "line-through",
  },
  newPrice: {
    color: Colors.text,
    fontSize: 14,
    fontFamily: "Inter_700Bold",
  },
});
