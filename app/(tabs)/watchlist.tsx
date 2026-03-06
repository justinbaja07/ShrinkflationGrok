import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  SectionList,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useWatchlist } from "@/contexts/WatchlistContext";
import { ProductCard } from "@/components/ProductCard";
import Colors from "@/constants/colors";
import { Product } from "@/constants/products";

export default function WatchlistScreen() {
  const insets = useSafeAreaInsets();
  const { watchlist, removeFromWatchlist, recentlyScanned } = useWatchlist();

  const handleProductPress = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: "/product/[id]", params: { id } });
  };

  const handleRemove = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    removeFromWatchlist(id);
  };

  const topPad = Platform.OS === "web" ? 67 : 0;

  const sections = [
    ...(watchlist.length > 0
      ? [{ title: "Watching", data: watchlist as Product[] }]
      : []),
    ...(recentlyScanned.length > 0
      ? [{ title: "Recently Scanned", data: recentlyScanned.filter((p) => !watchlist.find((w) => w.id === p.id)) as Product[] }]
      : []),
  ].filter((s) => s.data.length > 0);

  const totalSavingsOpportunity = watchlist.reduce((acc, p) => {
    const storePrices = p.storePrices.filter((s) => s.inStock);
    if (storePrices.length < 2) return acc;
    const sorted = [...storePrices].sort((a, b) => {
      const pa = a.isOnSale && a.salePrice ? a.salePrice : a.price;
      const pb = b.isOnSale && b.salePrice ? b.salePrice : b.price;
      return pa - pb;
    });
    const best = sorted[0].isOnSale && sorted[0].salePrice ? sorted[0].salePrice! : sorted[0].price;
    const worst = sorted[sorted.length - 1].price;
    return acc + (worst - best);
  }, 0);

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.title}>My Watchlist</Text>
        {watchlist.length > 0 && (
          <View style={styles.savingsBadge}>
            <Ionicons name="cash-outline" size={14} color={Colors.green} />
            <Text style={styles.savingsText}>Save up to ${totalSavingsOpportunity.toFixed(2)}</Text>
          </View>
        )}
      </View>

      {sections.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconContainer}>
            <Ionicons name="bookmark-outline" size={48} color={Colors.textMuted} />
          </View>
          <Text style={styles.emptyTitle}>No saved products yet</Text>
          <Text style={styles.emptySubtitle}>
            Bookmark products from the Discover tab or after scanning a barcode to track their price changes here.
          </Text>
          <Pressable
            style={({ pressed }) => [styles.discoverBtn, { opacity: pressed ? 0.85 : 1 }]}
            onPress={() => router.push("/(tabs)/")}
          >
            <Ionicons name="compass-outline" size={18} color="#000" />
            <Text style={styles.discoverBtnText}>Browse Products</Text>
          </Pressable>
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 100 }]}
          stickySectionHeadersEnabled={false}
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <Text style={styles.sectionCount}>{section.data.length}</Text>
            </View>
          )}
          renderItem={({ item, section }) => (
            <View style={styles.itemWrapper}>
              <ProductCard
                product={item}
                onPress={() => handleProductPress(item.id)}
              />
              {section.title === "Watching" && (
                <Pressable
                  style={styles.removeBtn}
                  onPress={() => handleRemove(item.id)}
                  hitSlop={8}
                >
                  <Ionicons name="bookmark" size={16} color={Colors.amber} />
                </Pressable>
              )}
            </View>
          )}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          SectionSeparatorComponent={() => <View style={{ height: 4 }} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 8,
  },
  title: {
    color: Colors.text,
    fontSize: 28,
    fontFamily: "Inter_700Bold",
  },
  savingsBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.greenSoft,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: Colors.green + "33",
  },
  savingsText: {
    color: Colors.green,
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
    marginTop: 8,
  },
  sectionTitle: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  sectionCount: {
    color: Colors.textMuted,
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    backgroundColor: Colors.card,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  itemWrapper: {
    position: "relative",
  },
  removeBtn: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.amberSoft,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
    gap: 16,
  },
  emptyIconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.card,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  emptyTitle: {
    color: Colors.text,
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  emptySubtitle: {
    color: Colors.textSecondary,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 22,
  },
  discoverBtn: {
    backgroundColor: Colors.green,
    borderRadius: 14,
    paddingHorizontal: 24,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
  },
  discoverBtnText: {
    color: "#000",
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
});
