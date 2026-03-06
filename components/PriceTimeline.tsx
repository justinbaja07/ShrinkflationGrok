import React, { useRef } from "react";
import { View, Text, ScrollView, StyleSheet, Dimensions } from "react-native";
import { PriceEvent, TACTIC_LABELS, TACTIC_COLORS } from "@/constants/products";
import Colors from "@/constants/colors";

const { width } = Dimensions.get("window");

interface PriceTimelineProps {
  priceHistory: PriceEvent[];
  initialPrice: number;
}

function AnimatedDot({ tactic }: { tactic?: string }) {
  const color = tactic ? TACTIC_COLORS[tactic as keyof typeof TACTIC_COLORS] : Colors.textMuted;
  return (
    <View style={[styles.dot, { backgroundColor: color, borderColor: color + "40" }]} />
  );
}

export function PriceTimeline({ priceHistory, initialPrice }: PriceTimelineProps) {
  const maxPrice = Math.max(...priceHistory.map((e) => e.price));
  const minPrice = Math.min(...priceHistory.map((e) => e.price));
  const priceRange = maxPrice - minPrice || 1;
  const GRAPH_HEIGHT = 120;
  const GRAPH_PAD = 16;

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Price History</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.graphWrapper}>
          <View style={[styles.graph, { height: GRAPH_HEIGHT + GRAPH_PAD * 2 }]}>
            {priceHistory.map((event, i) => {
              const y = GRAPH_PAD + ((maxPrice - event.price) / priceRange) * GRAPH_HEIGHT;
              const x = i * 80 + 30;
              return (
                <View key={i} style={[styles.dataPoint, { left: x - 20, top: y - 16 }]}>
                  <Text style={styles.priceLabel}>${event.price.toFixed(2)}</Text>
                  <AnimatedDot tactic={event.tactic} />
                </View>
              );
            })}

            {priceHistory.map((event, i) => {
              if (i === 0) return null;
              const prev = priceHistory[i - 1];
              const y1 = GRAPH_PAD + ((maxPrice - prev.price) / priceRange) * GRAPH_HEIGHT;
              const y2 = GRAPH_PAD + ((maxPrice - event.price) / priceRange) * GRAPH_HEIGHT;
              const x1 = (i - 1) * 80 + 30;
              const x2 = i * 80 + 30;
              const lineColor = event.price > prev.price ? Colors.accent : Colors.green;
              const dx = x2 - x1;
              const dy = y2 - y1;
              const length = Math.sqrt(dx * dx + dy * dy);
              const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
              return (
                <View
                  key={`line-${i}`}
                  style={[
                    styles.line,
                    {
                      left: x1,
                      top: y1,
                      width: length,
                      backgroundColor: lineColor,
                      transform: [{ rotate: `${angle}deg` }],
                    },
                  ]}
                />
              );
            })}
          </View>

          <View style={styles.timelineRow}>
            {priceHistory.map((event, i) => (
              <View key={i} style={styles.timelineItem}>
                <View style={[styles.eventDot, { backgroundColor: event.tactic ? TACTIC_COLORS[event.tactic as keyof typeof TACTIC_COLORS] : Colors.textMuted }]} />
                <Text style={styles.dateLabel}>{event.date}</Text>
                <Text style={styles.sizeLabel}>{event.size}</Text>
                {event.tactic && (
                  <View style={[styles.tacticBadge, { backgroundColor: TACTIC_COLORS[event.tactic as keyof typeof TACTIC_COLORS] + "22" }]}>
                    <Text style={[styles.tacticText, { color: TACTIC_COLORS[event.tactic as keyof typeof TACTIC_COLORS] }]}>
                      {TACTIC_LABELS[event.tactic as keyof typeof TACTIC_LABELS]}
                    </Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Colors.accent }]} />
          <Text style={styles.legendText}>Price Hike</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Colors.amber }]} />
          <Text style={styles.legendText}>Shrinkflation</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Colors.green }]} />
          <Text style={styles.legendText}>Price Drop</Text>
        </View>
      </View>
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
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  graphWrapper: {
    paddingBottom: 8,
  },
  graph: {
    position: "relative",
    width: "100%",
    minWidth: 600,
  },
  dataPoint: {
    position: "absolute",
    alignItems: "center",
    width: 40,
  },
  priceLabel: {
    color: Colors.text,
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 4,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
  },
  line: {
    position: "absolute",
    height: 2,
    transformOrigin: "left center",
    borderRadius: 1,
  },
  timelineRow: {
    flexDirection: "row",
    paddingTop: 8,
    minWidth: 600,
    gap: 20,
  },
  timelineItem: {
    width: 60,
    alignItems: "center",
    gap: 4,
  },
  eventDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dateLabel: {
    color: Colors.textSecondary,
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    textAlign: "center",
  },
  sizeLabel: {
    color: Colors.textMuted,
    fontSize: 9,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  tacticBadge: {
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  tacticText: {
    fontSize: 8,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
  },
  legend: {
    flexDirection: "row",
    gap: 16,
    paddingHorizontal: 20,
    marginTop: 12,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
});
