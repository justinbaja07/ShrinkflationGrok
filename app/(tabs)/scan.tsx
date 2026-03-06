import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  Animated,
  Easing,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { getProductByBarcode, PRODUCTS, Product } from "@/constants/products";
import { storeAIProduct } from "@/constants/aiProductCache";
import { ProductCard } from "@/components/ProductCard";
import Colors from "@/constants/colors";
import { useWatchlist } from "@/contexts/WatchlistContext";
import { getApiUrl } from "@/lib/query-client";

type ScanState = "idle" | "loading" | "found" | "error";

function ScanAnimation({ state }: { state: ScanState }) {
  const laserY = useRef(new Animated.Value(0)).current;
  const successScale = useRef(new Animated.Value(0)).current;
  const successOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (state === "idle" || state === "loading") {
      const sweep = Animated.loop(
        Animated.sequence([
          Animated.timing(laserY, {
            toValue: 1,
            duration: 1800,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(laserY, {
            toValue: 0,
            duration: 1800,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ])
      );
      sweep.start();
      return () => sweep.stop();
    }
  }, [state]);

  useEffect(() => {
    if (state === "found") {
      Animated.parallel([
        Animated.spring(successScale, {
          toValue: 1,
          friction: 5,
          tension: 100,
          useNativeDriver: true,
        }),
        Animated.timing(successOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      successScale.setValue(0);
      successOpacity.setValue(0);
    }
  }, [state]);

  const translateY = laserY.interpolate({
    inputRange: [0, 1],
    outputRange: [0, FRAME_SIZE - 4],
  });

  const cornerColor =
    state === "found" ? Colors.green : state === "error" ? Colors.accent : "#fff";
  const isScanning = state === "idle" || state === "loading";

  return (
    <View style={styles.scanFrame}>
      <View style={styles.cornersContainer}>
        <View style={[styles.corner, styles.cornerTL, { borderColor: cornerColor }]} />
        <View style={[styles.corner, styles.cornerTR, { borderColor: cornerColor }]} />
        <View style={[styles.corner, styles.cornerBL, { borderColor: cornerColor }]} />
        <View style={[styles.corner, styles.cornerBR, { borderColor: cornerColor }]} />
      </View>

      {isScanning && (
        <Animated.View
          style={[styles.laser, { transform: [{ translateY }] }]}
          pointerEvents="none"
        />
      )}

      {state === "found" && (
        <Animated.View
          style={[
            styles.successOverlay,
            { opacity: successOpacity, transform: [{ scale: successScale }] },
          ]}
        >
          <View style={styles.successCircle}>
            <Ionicons name="checkmark" size={48} color="#fff" />
          </View>
        </Animated.View>
      )}

      {state === "error" && (
        <View style={styles.successOverlay}>
          <View style={[styles.successCircle, { backgroundColor: Colors.accent }]}>
            <Ionicons name="close" size={48} color="#fff" />
          </View>
        </View>
      )}

      {state === "loading" && (
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingPill}>
            <ActivityIndicator size="small" color="#fff" />
            <Text style={styles.loadingPillText}>AI looking up product...</Text>
          </View>
        </View>
      )}
    </View>
  );
}

export default function ScanScreen() {
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanState, setScanState] = useState<ScanState>("idle");
  const [foundProduct, setFoundProduct] = useState<Product | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const { addRecentlyScan } = useWatchlist();
  const isProcessingRef = useRef(false);
  const autoResetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearAutoReset = () => {
    if (autoResetTimer.current) {
      clearTimeout(autoResetTimer.current);
      autoResetTimer.current = null;
    }
  };

  const resetScanner = useCallback(() => {
    clearAutoReset();
    isProcessingRef.current = false;
    setScanState("idle");
    setFoundProduct(null);
    setErrorMsg("");
  }, []);

  useEffect(() => {
    return () => clearAutoReset();
  }, []);

  const handleBarcodeScan = useCallback(
    async ({ data }: { data: string }) => {
      if (isProcessingRef.current) return;
      if (scanState !== "idle") return;

      isProcessingRef.current = true;
      setScanState("loading");
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      const localProduct = getProductByBarcode(data);
      if (localProduct) {
        setScanState("found");
        setFoundProduct(localProduct);
        addRecentlyScan(localProduct);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        autoResetTimer.current = setTimeout(resetScanner, 8000);
        return;
      }

      try {
        const baseUrl = getApiUrl();
        const url = new URL(`/api/product-lookup/${encodeURIComponent(data)}`, baseUrl);
        const response = await fetch(url.toString(), { credentials: "include" });

        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const json = await response.json();
        const product: Product = json.product;

        await storeAIProduct(product);
        addRecentlyScan(product);
        setScanState("found");
        setFoundProduct(product);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        autoResetTimer.current = setTimeout(resetScanner, 10000);
      } catch (err) {
        console.error("Scan lookup failed:", err);
        setScanState("error");
        setErrorMsg("Couldn't look up this product. Check your connection and try again.");
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        autoResetTimer.current = setTimeout(resetScanner, 5000);
      }
    },
    [scanState, addRecentlyScan, resetScanner]
  );

  const handleProductPress = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: "/product/[id]", params: { id } });
  };

  const topPad = Platform.OS === "web" ? 67 : 0;

  if (!permission) {
    return (
      <View style={[styles.container, { paddingTop: topPad }]}>
        <View style={[styles.centeredContent, { paddingTop: insets.top }]}>
          <ActivityIndicator color={Colors.accent} />
        </View>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={[styles.container, { paddingTop: topPad }]}>
        <View style={[styles.centeredContent, { paddingTop: insets.top + 20 }]}>
          <View style={styles.permIconWrap}>
            <Ionicons name="barcode-outline" size={56} color={Colors.accent} />
          </View>
          <Text style={styles.permTitle}>Camera Access Needed</Text>
          <Text style={styles.permSubtitle}>
            Point your camera at any product barcode to instantly see price history and where to buy it cheapest.
          </Text>
          {permission.canAskAgain && (
            <Pressable
              style={({ pressed }) => [styles.permBtn, { opacity: pressed ? 0.85 : 1 }]}
              onPress={requestPermission}
            >
              <Ionicons name="camera" size={20} color="#fff" />
              <Text style={styles.permBtnText}>Enable Camera</Text>
            </Pressable>
          )}
        </View>
      </View>
    );
  }

  if (Platform.OS === "web") {
    return (
      <View style={[styles.container, { paddingTop: topPad }]}>
        <View style={[styles.scanHeader, { paddingTop: insets.top + 16 }]}>
          <Text style={styles.scanTitle}>Scan a Product</Text>
          <Text style={styles.scanSubtitle}>Use Expo Go on your phone to scan barcodes</Text>
        </View>
        <View style={styles.webPlaceholder}>
          <Ionicons name="phone-portrait-outline" size={48} color={Colors.textMuted} />
          <Text style={styles.webPlaceholderText}>Scan with your phone</Text>
          <Text style={styles.webPlaceholderSub}>
            Open Expo Go and scan the QR code in the URL bar, then use the camera to scan products
          </Text>
        </View>
        <Text style={styles.popularLabel}>Browse popular products</Text>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, gap: 12, paddingBottom: 100 }}>
          {PRODUCTS.slice(0, 4).map((p) => (
            <ProductCard key={p.id} product={p} onPress={() => handleProductPress(p.id)} />
          ))}
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={[styles.scanHeader, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.scanTitle}>Scan a Product</Text>
        <Text style={styles.scanSubtitle}>
          {scanState === "idle"
            ? "Point at any barcode — AI identifies it instantly"
            : scanState === "loading"
            ? "Researching this product..."
            : scanState === "found"
            ? "Product identified"
            : "Scan failed"}
        </Text>
      </View>

      <View style={styles.cameraWrapper}>
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          barcodeScannerSettings={{
            barcodeTypes: ["ean13", "ean8", "upc_a", "upc_e", "code128", "code39", "qr"],
          }}
          onBarcodeScanned={handleBarcodeScan}
        />

        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <View style={styles.darkEdgeTop} />
          <View style={styles.darkEdgeBottom} />
          <View style={styles.scanFrameWrapper}>
            <ScanAnimation state={scanState} />
          </View>
        </View>
      </View>

      {scanState === "found" && foundProduct && (
        <View style={styles.resultPanel}>
          <View style={styles.resultHeader}>
            <Ionicons name="checkmark-circle" size={18} color={Colors.green} />
            <Text style={styles.resultTitle}>Product Found</Text>
            <Text style={styles.autoResetHint}>Auto-resets in a few seconds</Text>
          </View>
          <ProductCard
            product={foundProduct}
            compact
            onPress={() => handleProductPress(foundProduct.id)}
          />
          <Pressable onPress={resetScanner} style={styles.scanAgainBtn}>
            <Ionicons name="scan-outline" size={18} color={Colors.text} />
            <Text style={styles.scanAgainText}>Scan Another</Text>
          </Pressable>
        </View>
      )}

      {scanState === "error" && (
        <View style={styles.resultPanel}>
          <View style={styles.errorCard}>
            <View style={styles.errorIconWrap}>
              <Ionicons name="wifi-outline" size={32} color={Colors.accent} />
            </View>
            <Text style={styles.errorTitle}>Couldn't look up this product</Text>
            <Text style={styles.errorSub}>{errorMsg}</Text>
            <Text style={styles.autoResetHint}>Auto-retrying in a few seconds...</Text>
          </View>
          <Pressable onPress={resetScanner} style={styles.scanAgainBtn}>
            <Ionicons name="scan-outline" size={18} color={Colors.text} />
            <Text style={styles.scanAgainText}>Try Again Now</Text>
          </Pressable>
        </View>
      )}

      {scanState === "idle" && (
        <View style={styles.tipsSection}>
          <Text style={styles.tipsLabel}>Works with any product</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tipsChips}>
            {[
              { icon: "fast-food-outline" as const, label: "Food & Snacks" },
              { icon: "basket-outline" as const, label: "Grocery" },
              { icon: "home-outline" as const, label: "Household" },
              { icon: "medical-outline" as const, label: "Health" },
              { icon: "paw-outline" as const, label: "Pet" },
            ].map((tip) => (
              <View key={tip.label} style={styles.tipChip}>
                <Ionicons name={tip.icon} size={16} color={Colors.textSecondary} />
                <Text style={styles.tipChipText}>{tip.label}</Text>
              </View>
            ))}
          </ScrollView>
          <View style={styles.aiBanner}>
            <Ionicons name="sparkles" size={16} color={Colors.blue} />
            <Text style={styles.aiBannerText}>
              Not in our database? AI looks it up in real time from any barcode.
            </Text>
          </View>
        </View>
      )}

      {scanState === "loading" && (
        <View style={styles.loadingPanel}>
          <View style={styles.loadingSteps}>
            {[
              "Reading barcode...",
              "Checking price history database...",
              "Comparing store prices...",
            ].map((step, i) => (
              <View key={i} style={styles.loadingStep}>
                <ActivityIndicator size="small" color={Colors.accent} />
                <Text style={styles.loadingStepText}>{step}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const FRAME_SIZE = 230;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  centeredContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
    gap: 20,
  },
  permIconWrap: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  permTitle: {
    color: Colors.text,
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  permSubtitle: {
    color: Colors.textSecondary,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 22,
  },
  permBtn: {
    backgroundColor: Colors.accent,
    borderRadius: 14,
    paddingHorizontal: 28,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
  },
  permBtnText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  scanHeader: {
    paddingHorizontal: 20,
    paddingBottom: 14,
    gap: 4,
  },
  scanTitle: {
    color: Colors.text,
    fontSize: 28,
    fontFamily: "Inter_700Bold",
  },
  scanSubtitle: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  cameraWrapper: {
    height: 300,
    marginHorizontal: 20,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "#000",
    position: "relative",
  },
  darkEdgeTop: {
    height: (300 - FRAME_SIZE) / 2,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  darkEdgeBottom: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  scanFrameWrapper: {
    position: "absolute",
    top: (300 - FRAME_SIZE) / 2,
    left: (320 - FRAME_SIZE) / 2,
    width: FRAME_SIZE,
    height: FRAME_SIZE,
  },
  scanFrame: {
    width: FRAME_SIZE,
    height: FRAME_SIZE,
    position: "relative",
    overflow: "hidden",
  },
  cornersContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  corner: {
    position: "absolute",
    width: 32,
    height: 32,
  },
  cornerTL: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderTopLeftRadius: 5,
  },
  cornerTR: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderTopRightRadius: 5,
  },
  cornerBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderBottomLeftRadius: 5,
  },
  cornerBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderBottomRightRadius: 5,
  },
  laser: {
    position: "absolute",
    left: 4,
    right: 4,
    height: 2,
    borderRadius: 1,
    backgroundColor: Colors.accent,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 6,
  },
  successOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  successCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.green,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingOverlay: {
    position: "absolute",
    bottom: 12,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  loadingPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(0,0,0,0.65)",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  loadingPillText: {
    color: "#fff",
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  resultPanel: {
    flex: 1,
    padding: 20,
    gap: 12,
  },
  resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  resultTitle: {
    color: Colors.green,
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    flex: 1,
  },
  autoResetHint: {
    color: Colors.textMuted,
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  scanAgainBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.card,
    borderRadius: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    shadowColor: "rgba(0,0,0,0.05)",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 1,
  },
  scanAgainText: {
    color: Colors.text,
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  errorCard: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 28,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  errorIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  errorTitle: {
    color: Colors.text,
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  errorSub: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
  tipsSection: {
    paddingTop: 20,
    gap: 14,
  },
  tipsLabel: {
    color: Colors.textMuted,
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    paddingHorizontal: 20,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  tipsChips: {
    paddingHorizontal: 20,
    gap: 8,
  },
  tipChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.card,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  tipChipText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  aiBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: Colors.blueSoft,
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.blue + "33",
  },
  aiBannerText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
    flex: 1,
  },
  loadingPanel: {
    padding: 20,
    flex: 1,
    justifyContent: "center",
  },
  loadingSteps: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 24,
    gap: 16,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  loadingStep: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  loadingStepText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  webPlaceholder: {
    alignItems: "center",
    gap: 12,
    padding: 32,
  },
  webPlaceholderText: {
    color: Colors.text,
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  webPlaceholderSub: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
  popularLabel: {
    color: Colors.textMuted,
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    paddingHorizontal: 20,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 4,
  },
});
