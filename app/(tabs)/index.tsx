import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  StyleSheet,
  Platform,
  FlatList,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { PRODUCTS, CATEGORIES } from "@/constants/products";
import { ProductCard } from "@/components/ProductCard";
import Colors from "@/constants/colors";

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filtered = useMemo(() => {
    return PRODUCTS.filter((p) => {
      const matchCategory = selectedCategory === "All" || p.category === selectedCategory;
      const matchSearch =
        !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.brand.toLowerCase().includes(search.toLowerCase());
      return matchCategory && matchSearch;
    }).sort((a, b) => b.totalPriceIncrease + b.totalSizeReduction - (a.totalPriceIncrease + a.totalSizeReduction));
  }, [search, selectedCategory]);

  const topOffender = PRODUCTS.reduce((best, p) =>
    p.totalPriceIncrease + p.totalSizeReduction > best.totalPriceIncrease + best.totalSizeReduction ? p : best
  );

  const handleProductPress = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: "/product/[id]", params: { id } });
  };

  const topPaddingWeb = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { paddingTop: topPaddingWeb }]}>
      <View style={[styles.headerBlock, { paddingTop: insets.top + 16 }]}>
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.appName}>ShrinkAlert</Text>
            <Text style={styles.tagline}>Your money. Your right to know.</Text>
          </View>
          <View style={styles.alertPill}>
            <View style={styles.alertDot} />
            <Text style={styles.alertPillText}>{PRODUCTS.length} tracked</Text>
          </View>
        </View>

        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color={Colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search products or brands..."
            placeholderTextColor={Colors.textMuted}
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
            </Pressable>
          )}
        </View>
      </View>

      {!search && selectedCategory === "All" && (
        <Pressable
          style={({ pressed }) => [styles.featuredCard, { opacity: pressed ? 0.9 : 1 }]}
          onPress={() => handleProductPress(topOffender.id)}
        >
          <View style={styles.featuredBadge}>
            <Ionicons name="flame" size={12} color={Colors.accent} />
            <Text style={styles.featuredBadgeText}>Worst Offender This Month</Text>
          </View>
          <Text style={styles.featuredName}>{topOffender.name}</Text>
          <Text style={styles.featuredBrand}>{topOffender.brand}</Text>
          <Text style={styles.featuredSummary} numberOfLines={2}>{topOffender.shrinkflationSummary}</Text>
          <View style={styles.featuredStats}>
            <View style={styles.featuredStat}>
              <Text style={styles.featuredStatNum}>+{topOffender.totalPriceIncrease}%</Text>
              <Text style={styles.featuredStatLabel}>price hike</Text>
            </View>
            <View style={[styles.featuredSep]} />
            <View style={styles.featuredStat}>
              <Text style={[styles.featuredStatNum, { color: Colors.amber }]}>-{topOffender.totalSizeReduction}%</Text>
              <Text style={styles.featuredStatLabel}>size cut</Text>
            </View>
            <View style={[styles.featuredSep]} />
            <View style={styles.featuredStat}>
              <Text style={[styles.featuredStatNum, { color: "#9B59B6" }]}>
                {topOffender.priceHistory.length} events
              </Text>
              <Text style={styles.featuredStatLabel}>timeline</Text>
            </View>
          </View>
          <View style={styles.featuredArrow}>
            <Ionicons name="arrow-forward" size={16} color={Colors.text} />
          </View>
        </Pressable>
      )}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categories}
        style={styles.categoriesScroll}
      >
        {CATEGORIES.map((cat) => (
          <Pressable
            key={cat}
            onPress={() => {
              Haptics.selectionAsync();
              setSelectedCategory(cat);
            }}
            style={[styles.categoryChip, selectedCategory === cat && styles.categoryChipActive]}
          >
            <Text style={[styles.categoryChipText, selectedCategory === cat && styles.categoryChipTextActive]}>
              {cat}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="search-outline" size={40} color={Colors.textMuted} />
            <Text style={styles.emptyText}>No products found</Text>
            <Text style={styles.emptySubtext}>Try a different search or category</Text>
          </View>
        }
        renderItem={({ item }) => (
          <ProductCard product={item} onPress={() => handleProductPress(item.id)} />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerBlock: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 12,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  appName: {
    color: Colors.text,
    fontSize: 28,
    fontFamily: "Inter_700Bold",
  },
  tagline: {
    color: Colors.textMuted,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  alertPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.accentSoft,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: Colors.accent + "44",
  },
  alertDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.accent,
  },
  alertPillText: {
    color: Colors.accent,
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.card,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  searchInput: {
    flex: 1,
    color: Colors.text,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    padding: 0,
  },
  featuredCard: {
    marginHorizontal: 20,
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.accent + "33",
    marginBottom: 16,
    gap: 8,
    position: "relative",
    shadowColor: "rgba(217, 48, 37, 0.12)",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 3,
  },
  featuredBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  featuredBadgeText: {
    color: Colors.accent,
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  featuredName: {
    color: Colors.text,
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  featuredBrand: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  featuredSummary: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  featuredStats: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    gap: 16,
  },
  featuredStat: {
    gap: 2,
  },
  featuredSep: {
    width: 1,
    height: 28,
    backgroundColor: Colors.cardBorder,
  },
  featuredStatNum: {
    color: Colors.accent,
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  featuredStatLabel: {
    color: Colors.textMuted,
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  featuredArrow: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  categoriesScroll: {
    marginBottom: 8,
  },
  categories: {
    paddingHorizontal: 20,
    gap: 8,
    paddingBottom: 4,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  categoryChipActive: {
    backgroundColor: Colors.accentSoft,
    borderColor: Colors.accent + "66",
  },
  categoryChipText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  categoryChipTextActive: {
    color: Colors.accent,
    fontFamily: "Inter_600SemiBold",
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  emptyState: {
    alignItems: "center",
    paddingTop: 60,
    gap: 8,
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
  },
  emptySubtext: {
    color: Colors.textMuted,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
});
