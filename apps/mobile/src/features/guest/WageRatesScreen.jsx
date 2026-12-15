import { useMemo, useState } from "react";
import { View, Text, TextInput, ScrollView, StyleSheet, ActivityIndicator, Pressable } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Card, EmptyState, Button, ScreenHeader } from "@/components/ui";
import { formatINR } from "@/components/interactive";
import { usePublicWorkTypes } from "./api";
import { DEFAULT_WORK_TYPES } from "@ananta/constants/src/workTypes";
import { colors, spacing, radius, shadow } from "@/theme";
import { useAccent } from "@/stores/prefsStore";
import { GuestHomeButton } from "./GuestHomeButton";

const HOURS_PER_DAY = 8;
const WORKING_DAYS_PER_MONTH = 26;

/**
 * Indicative figures. Rupees are kept to the paisa: a ₹750 day is ₹93.75/hr
 * (÷ 8) and ₹19,500.00/month (× 26), never rounded to whole rupees.
 */
function rateBreakdown(dailyRupees) {
  const dailyPaise = Math.round(Number(dailyRupees) * 100);
  return {
    daily: formatINR(dailyPaise / 100),
    hourly: formatINR(dailyPaise / HOURS_PER_DAY / 100),
    monthly: formatINR((dailyPaise * WORKING_DAYS_PER_MONTH) / 100),
  };
}

/** Public list of trades and their indicative daily / hourly / monthly wage. */
export function WageRatesScreen({ navigation }) {
  const { data, isLoading, isError, refetch, isFetching } = usePublicWorkTypes();
  const accent = useAccent();
  const [query, setQuery] = useState("");

  // Offline / server down: show the built-in default trades so guests still see rates.
  const offlineFallback = isError && !data;
  const list = useMemo(() => {
    const source = offlineFallback ? DEFAULT_WORK_TYPES : data ?? [];
    const q = query.trim().toLowerCase();
    return [...source]
      .filter((w) => w.isActive !== false)
      .filter((w) => !q || w.name.toLowerCase().includes(q))
      .sort((a, b) => Number(b.defaultDailyRate) - Number(a.defaultDailyRate));
  }, [data, offlineFallback, query]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <GuestHomeButton navigation={navigation} />
      <ScreenHeader title="Daily wage rates" subtitle="Indicative pay for each trade, to help you plan" />

      <View style={styles.searchWrap}>
        <Ionicons name="search-outline" size={18} color={colors.graphite300} />
        <TextInput
          style={styles.search}
          placeholder="Search trade, e.g. mason, carpenter"
          placeholderTextColor={colors.graphite300}
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
        />
        {!!query && (
          <Pressable onPress={() => setQuery("")} hitSlop={8} accessibilityLabel="Clear search">
            <Ionicons name="close-circle" size={18} color={colors.graphite300} />
          </Pressable>
        )}
      </View>

      {offlineFallback && (
        <Card style={styles.notice}>
          <Text style={styles.noticeText}>You are offline. Showing standard indicative rates. Pull to refresh when connected.</Text>
          <Button title={isFetching ? "Retrying…" : "Retry"} variant="ghost" onPress={() => refetch()} loading={isFetching} />
        </Card>
      )}

      {isLoading && <ActivityIndicator color={accent.main} style={{ marginTop: spacing.xl }} />}

      {!isLoading && list.length === 0 && (
        <EmptyState title="No trades found" body={query ? "Try a different word." : "Rates will appear here soon."} />
      )}

      {list.map((w) => {
        const r = rateBreakdown(w.defaultDailyRate);
        return (
          <View key={w.code ?? w.name} style={styles.card}>
            <View style={styles.cardTop}>
              <Text style={styles.name} numberOfLines={2}>{w.name}</Text>
              <View style={styles.dailyBox}>
                <Text style={styles.dailyLabel}>per day</Text>
                <Text style={styles.daily}>{r.daily}</Text>
              </View>
            </View>
            <View style={styles.breakRow}>
              <View style={styles.breakItem}>
                <Text style={styles.breakLabel}>Per hour (≈)</Text>
                <Text style={styles.breakValue}>{r.hourly}</Text>
              </View>
              <View style={styles.breakItem}>
                <Text style={styles.breakLabel}>Per month (≈, {WORKING_DAYS_PER_MONTH} days)</Text>
                <Text style={styles.breakValue}>{r.monthly}</Text>
              </View>
            </View>
          </View>
        );
      })}

      <Text style={styles.footnote}>
        Indicative rates set by Ananta Infratech. Your exact rate is confirmed when you join a site, and your payslip
        shows the exact calculation for each day.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.paper },
  content: { padding: spacing.lg, paddingTop: 56, paddingBottom: 120 },
  searchWrap: {
    flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: colors.surface,
    borderRadius: radius.pill, paddingHorizontal: spacing.md, height: 46, marginBottom: spacing.md, ...shadow.soft,
  },
  search: { flex: 1, fontSize: 14, color: colors.graphite900 },
  notice: { marginBottom: spacing.md },
  noticeText: { fontSize: 13, color: colors.graphite700, marginBottom: spacing.sm },
  card: {
    backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md,
    marginBottom: spacing.sm, ...shadow.soft,
  },
  cardTop: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: spacing.sm },
  name: { flex: 1, fontSize: 15, fontWeight: "800", color: colors.graphite900 },
  dailyBox: { alignItems: "flex-end" },
  dailyLabel: { fontSize: 10, color: colors.graphite300, fontWeight: "700", textTransform: "uppercase" },
  daily: { fontSize: 16, fontWeight: "800", color: colors.teal },
  breakRow: { flexDirection: "row", gap: spacing.md, marginTop: spacing.md, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.steel100 },
  breakItem: { flex: 1 },
  breakLabel: { fontSize: 11, color: colors.graphite500, fontWeight: "600" },
  breakValue: { fontSize: 14, fontWeight: "800", color: colors.graphite900, marginTop: 2 },
  footnote: { fontSize: 11, color: colors.graphite500, textAlign: "center", marginTop: spacing.lg, lineHeight: 16 },
});
