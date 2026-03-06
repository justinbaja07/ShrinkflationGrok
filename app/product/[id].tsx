import React, { useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Platform,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { getProductById } from "@/constants/products";
import { getAIProduct, loadAICache } from "@/constants/aiProductCache";
import { PriceTimeline } from "@/components/PriceTimeline";
import { StoreComparison } from "@/components/StoreComparison";
import Colors from "@/constants/colors";
import { useWatchlist } from "@/contexts/WatchlistContext";
import { TACTIC_LABELS, TACTIC_COLORS } from "@/constants/products";

export default function ProductDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const [cacheLoaded, setCacheLoaded] = React.useState(false);

  React.useEffect(() => {
    loadAICache().then(() => setCacheLoaded(true));
  }, []);

  const product = getProductById(id) || getAIProduct(id ?? "");
  const { isInWatchlist, addToWatchlist, removeFromWatchlist } = useWatchlist();

  if (!product) {
    return (
      <View style={[styles.notFound, { paddingTop: insets.top }]}>
        <Ionicons name="search-outline" size={48} color={Colors.textMuted} />
        <Text style={styles.notFoundText}>Product not found</Text>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const inWatchlist = isInWatchlist(product.id);
  const latest = product.priceHistory[product.priceHistory.length - 1];
  const first = product.priceHistory[0];
  const severity = product.totalPriceIncrease + product.totalSizeReduction;
  const severityColor = severity > 60 ? Colors.accent : severity > 30 ? Colors.amber : Colors.green;

  const handleWatchlist = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (inWatchlist) {
      removeFromWatchlist(product.id);
    } else {
      addToWatchlist(product);
    }
  };

  const priceChangeCount = product.priceHistory.filter((e) => e.tactic === "price_increase").length;
  const shrinkCount = product.priceHistory.filter((e) => e.tactic === "size_reduction").length;

  return (
    <View style={[styles.container, { paddingTop: Platform.OS === "web" ? 67 : 0 }]}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => router.back()} style={styles.headerBtn} hitSlop={8}>
          <Ionicons name="chevron-back" size={24} color={Colors.text} />
        </Pressable>
        <Text style={styles.headerTitle} numberOfLines={1}>{product.name}</Text>
        <Pressable onPress={handleWatchlist} style={styles.headerBtn} hitSlop={8}>
          <Ionicons
            name={inWatchlist ? "bookmark" : "bookmark-outline"}
            size={24}
            color={inWatchlist ? Colors.amber : Colors.text}
          />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 120 }]}>
        <View style={styles.heroSection}>
          <View style={styles.heroTop}>
            <View style={styles.productNameBlock}>
              <Text style={styles.brandText}>{product.brand}</Text>
              <Text style={styles.productName}>{product.name}</Text>
              <Text style={styles.categoryText}>{product.category}</Text>
            </View>
            <View style={[styles.impactCircle, { borderColor: severityColor }]}>
              <Text style={[styles.impactNum, { color: severityColor }]}>+{severity}%</Text>
              <Text style={[styles.impactLabel, { color: severityColor }]}>total{"\n"}impact</Text>
            </View>
          </View>

          <View style={styles.summaryCard}>
            <Ionicons name="alert-circle" size={18} color={Colors.amber} />
            <Text style={styles.summaryCardText}>{product.shrinkflationSummary}</Text>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <View style={[styles.statBox, { backgroundColor: Colors.accentSoft, borderColor: Colors.accent + "44" }]}>
            <Ionicons name="trending-up" size={20} color={Colors.accent} />
            <Text style={[styles.statBoxNum, { color: Colors.accent }]}>+{product.totalPriceIncrease}%</Text>
            <Text style={styles.statBoxLabel}>Price Increase</Text>
            <Text style={styles.statBoxSub}>${first.price.toFixed(2)} → ${latest.price.toFixed(2)}</Text>
          </View>

          <View style={[styles.statBox, { backgroundColor: Colors.amberSoft, borderColor: Colors.amber + "44" }]}>
            <Ionicons name="resize" size={20} color={Colors.amber} />
            <Text style={[styles.statBoxNum, { color: Colors.amber }]}>-{product.totalSizeReduction}%</Text>
            <Text style={styles.statBoxLabel}>Size Reduction</Text>
            <Text style={styles.statBoxSub}>{first.size} → {latest.size}</Text>
          </View>

          <View style={[styles.statBox, { backgroundColor: Colors.blueSoft, borderColor: Colors.blue + "44" }]}>
            <Ionicons name="repeat" size={20} color={Colors.blue} />
            <Text style={[styles.statBoxNum, { color: Colors.blue }]}>{priceChangeCount}x</Text>
            <Text style={styles.statBoxLabel}>Price Hikes</Text>
            <Text style={styles.statBoxSub}>since {first.date}</Text>
          </View>

          <View style={[styles.statBox, { backgroundColor: "#9B59B622", borderColor: "#9B59B644" }]}>
            <Ionicons name="contract" size={20} color="#9B59B6" />
            <Text style={[styles.statBoxNum, { color: "#9B59B6" }]}>{shrinkCount}x</Text>
            <Text style={styles.statBoxLabel}>Shrinks</Text>
            <Text style={styles.statBoxSub}>silent size cuts</Text>
          </View>
        </View>

        <View style={styles.historySection}>
          <Text style={styles.sectionTitle}>Full Timeline</Text>
          {product.priceHistory.map((event, i) => {
            const isFirst = i === 0;
            const isLast = i === product.priceHistory.length - 1;
            const prev = product.priceHistory[i - 1];
            const priceDiff = prev ? event.price - prev.price : 0;
            const sizeDiff = prev ? event.sizeOz - prev.sizeOz : 0;

            return (
              <View key={i} style={styles.timelineEntry}>
                <View style={styles.timelineLeft}>
                  <View style={[styles.timelineDot, {
                    backgroundColor: event.tactic
                      ? TACTIC_COLORS[event.tactic as keyof typeof TACTIC_COLORS]
                      : isFirst
                      ? Colors.green
                      : Colors.textMuted,
                  }]} />
                  {!isLast && <View style={styles.timelineLine} />}
                </View>

                <View style={[styles.timelineContent, isLast && styles.timelineContentLast]}>
                  <View style={styles.timelineRow}>
                    <Text style={styles.timelineDate}>{event.date}</Text>
                    {event.tactic && (
                      <View style={[styles.timelineTacticBadge, {
                        backgroundColor: TACTIC_COLORS[event.tactic as keyof typeof TACTIC_COLORS] + "22",
                      }]}>
                        <Text style={[styles.timelineTacticText, {
                          color: TACTIC_COLORS[event.tactic as keyof typeof TACTIC_COLORS],
                        }]}>
                          {TACTIC_LABELS[event.tactic as keyof typeof TACTIC_LABELS]}
                        </Text>
                      </View>
                    )}
                    {isFirst && (
                      <View style={styles.baselineBadge}>
                        <Text style={styles.baselineText}>BASELINE</Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.timelinePriceRow}>
                    <Text style={styles.timelinePrice}>${event.price.toFixed(2)}</Text>
                    <Text style={styles.timelineSize}>{event.size}</Text>
                    {priceDiff !== 0 && (
                      <Text style={[styles.timelineDelta, { color: priceDiff > 0 ? Colors.accent : Colors.green }]}>
                        {priceDiff > 0 ? "+" : ""}{priceDiff.toFixed(2)}
                      </Text>
                    )}
                    {sizeDiff !== 0 && (
                      <Text style={[styles.timelineDelta, { color: sizeDiff < 0 ? Colors.amber : Colors.green }]}>
                        {sizeDiff > 0 ? "+" : ""}{sizeDiff.toFixed(2)} oz
                      </Text>
                    )}
                  </View>

                  {event.note && (
                    <Text style={styles.timelineNote}>{event.note}</Text>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.graphSection}>
          <PriceTimeline priceHistory={product.priceHistory} initialPrice={first.price} />
        </View>

        <View style={styles.storesSection}>
          <StoreComparison stores={product.storePrices} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.cardBorder,
    gap: 12,
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: Colors.card,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    color: Colors.text,
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
  },
  scrollContent: {
    gap: 0,
  },
  heroSection: {
    padding: 20,
    gap: 16,
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 16,
  },
  productNameBlock: {
    flex: 1,
    gap: 4,
  },
  brandText: {
    color: Colors.textMuted,
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  productName: {
    color: Colors.text,
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    lineHeight: 32,
  },
  categoryText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  impactCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.card,
  },
  impactNum: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  impactLabel: {
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  summaryCard: {
    backgroundColor: Colors.amberSoft,
    borderRadius: 12,
    padding: 14,
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-start",
    borderWidth: 1,
    borderColor: Colors.amber + "33",
  },
  summaryCardText: {
    color: Colors.text,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
    flex: 1,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  statBox: {
    flex: 1,
    minWidth: "45%",
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 4,
  },
  statBoxNum: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    marginTop: 4,
  },
  statBoxLabel: {
    color: Colors.text,
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  statBoxSub: {
    color: Colors.textMuted,
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  historySection: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 8,
  },
  sectionTitle: {
    color: Colors.text,
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    marginBottom: 16,
  },
  timelineEntry: {
    flexDirection: "row",
    gap: 12,
  },
  timelineLeft: {
    alignItems: "center",
    width: 14,
  },
  timelineDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginTop: 4,
  },
  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: Colors.cardBorder,
    marginTop: 4,
  },
  timelineContent: {
    flex: 1,
    paddingBottom: 20,
    gap: 4,
  },
  timelineContentLast: {
    paddingBottom: 8,
  },
  timelineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  timelineDate: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  timelineTacticBadge: {
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  timelineTacticText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  baselineBadge: {
    backgroundColor: Colors.greenSoft,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  baselineText: {
    color: Colors.green,
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  timelinePriceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  timelinePrice: {
    color: Colors.text,
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  timelineSize: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  timelineDelta: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  timelineNote: {
    color: Colors.textMuted,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    fontStyle: "italic",
    lineHeight: 16,
  },
  graphSection: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.cardBorder,
    marginTop: 8,
  },
  storesSection: {
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: Colors.cardBorder,
    marginTop: 8,
  },
  notFound: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    padding: 40,
  },
  notFoundText: {
    color: Colors.textSecondary,
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
  },
  backBtn: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backBtnText: {
    color: Colors.text,
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
});
