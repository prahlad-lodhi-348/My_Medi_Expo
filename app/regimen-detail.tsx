import { useAuth } from "@/context/AuthContext";
import { getRegimen, getStockStatus, reorderResponse, restock, updateStock } from "@/src/api/phase2";
import { Regimen, StockStatus } from "@/src/types/phase2";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function RegimenDetailScreen() {
  const { token } = useAuth();
  const router = useRouter();
  const params = useLocalSearchParams<{ regimenId?: string }>();
  const regimenId = useMemo(() => Number(params.regimenId ?? 0), [params.regimenId]);

  const [regimen, setRegimen] = useState<Regimen | null>(null);
  const [status, setStatus] = useState<StockStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [qty, setQty] = useState("10");
  const [addQty, setAddQty] = useState("10");
  const [saving, setSaving] = useState(false);

  const load = async (isRefresh = false) => {
    if (!regimenId) return;
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const [r, st] = await Promise.all([
        getRegimen(regimenId),
        getStockStatus(regimenId),
      ]);
      setRegimen(r);
      setStatus(st);
      setQty(String(Math.round(Number(st.quantity_remaining))));
    } catch (e) {
      console.error("Failed to load regimen detail", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, [regimenId]);

  // medicine_detail is the read-only nested Medicine object (backend patch).
  // The write-only `medicine` key is never present on a GET response, so we
  // don't reference it here.
  const medicineName = regimen?.medicine_detail?.name ?? regimen?.name ?? "Medicine";
  const medicineStrength = regimen?.medicine_detail?.strength;
  const medicineForm = regimen?.medicine_detail?.form;

  const onUpdateStock = async () => {
    if (!regimenId || saving) return;
    const parsed = Number(qty);
    if (!Number.isFinite(parsed) || parsed < 0) return;
    setSaving(true);
    try {
      await updateStock(regimenId, parsed);
      await load();
    } catch (e) {
      console.error("Failed to update stock", e);
    } finally {
      setSaving(false);
    }
  };

  const onRestock = async () => {
    if (!regimenId || saving) return;
    const parsed = Number(addQty);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    setSaving(true);
    try {
      await restock(regimenId, parsed);
      await load();
    } catch (e) {
      console.error("Failed to restock", e);
    } finally {
      setSaving(false);
    }
  };

  const onReorder = async (ordered: boolean) => {
    if (!regimenId || saving) return;
    setSaving(true);
    try {
      await reorderResponse(regimenId, ordered);
      await load();
    } catch (e) {
      console.error("Failed to update reorder response", e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor="#0d9488" />
        }
      >
        {loading && !refreshing && (
          <ActivityIndicator color="#0d9488" style={{ marginVertical: 20 }} />
        )}

        {!loading && regimen && (
          <>
            {/* Header */}
            <Text style={styles.medicineName}>
              {medicineName}{medicineStrength ? ` • ${medicineStrength}` : ""}
            </Text>
            <Text style={styles.medicineSubtitle}>
              {[medicineForm, regimen.start_date ? `Start ${regimen.start_date}` : null]
                .filter(Boolean)
                .join(" • ")}
              {regimen.end_date ? ` • End ${regimen.end_date}` : ""}
            </Text>

            {/* Open Calendar */}
            <TouchableOpacity
              onPress={() => router.push({ pathname: "/calendar", params: { regimenId: String(regimenId) } })}
              style={styles.calendarButton}
            >
              <Text style={styles.calendarButtonText}>Open Calendar</Text>
            </TouchableOpacity>

            {/* Stock Status */}
            {status && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Stock Status</Text>
                <Text style={[styles.daysRemaining, { color: status.is_low_stock ? "#dc2626" : "#16a34a" }]}>
                  {status.is_low_stock ? "Low stock" : "Stock OK"}
                </Text>
                <Text style={styles.stockDetail}>
                  Current: {status.quantity_remaining} • Threshold: {status.threshold}
                </Text>
              </View>
            )}

            {/* Set Stock Quantity */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Set Stock Quantity</Text>
              <TextInput
                value={qty}
                onChangeText={setQty}
                keyboardType="numeric"
                style={styles.input}
                placeholderTextColor="#9ca3af"
              />
              <TouchableOpacity onPress={onUpdateStock} disabled={saving} style={[styles.primaryButton, saving && styles.buttonDisabled]}>
                {saving ? <ActivityIndicator color="#fff" size={16} /> : <Text style={styles.primaryButtonText}>Update</Text>}
              </TouchableOpacity>
            </View>

            {/* Restock */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Restock (add to current)</Text>
              <TextInput
                value={addQty}
                onChangeText={setAddQty}
                keyboardType="numeric"
                style={styles.input}
                placeholderTextColor="#9ca3af"
              />
              <TouchableOpacity onPress={onRestock} disabled={saving} style={[styles.restockButton, saving && styles.buttonDisabled]}>
                {saving ? <ActivityIndicator color="#fff" size={16} /> : <Text style={styles.primaryButtonText}>Add</Text>}
              </TouchableOpacity>
            </View>

            {/* Reorder Response — only meaningful when stock is actually low */}
            {status?.is_low_stock && (
              <View style={styles.reorderRow}>
                <TouchableOpacity onPress={() => onReorder(true)} disabled={saving} style={[styles.orderedButton, saving && styles.buttonDisabled]}>
                  <Text style={styles.primaryButtonText}>Ordered</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => onReorder(false)} disabled={saving} style={[styles.notNowButton, saving && styles.buttonDisabled]}>
                  <Text style={styles.primaryButtonText}>Not now</Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9fafb",
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  medicineName: {
    fontSize: 22,
    fontWeight: "800",
    color: "#111827",
    marginTop: 8,
  },
  medicineSubtitle: {
    fontSize: 14,
    color: "#6b7280",
    marginTop: 6,
  },
  calendarButton: {
    marginTop: 14,
    backgroundColor: "#0d9488",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  calendarButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
  card: {
    marginTop: 16,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
  },
  daysRemaining: {
    marginTop: 8,
    fontSize: 16,
    fontWeight: "800",
  },
  stockDetail: {
    color: "#6b7280",
    marginTop: 6,
    fontSize: 13,
  },
  input: {
    marginTop: 12,
    backgroundColor: "#f3f4f6",
    color: "#111827",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    fontSize: 15,
  },
  primaryButton: {
    marginTop: 12,
    backgroundColor: "#0d9488",
    padding: 13,
    borderRadius: 12,
    alignItems: "center",
  },
  restockButton: {
    marginTop: 12,
    backgroundColor: "#2563eb",
    padding: 13,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  primaryButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
  reorderRow: {
    marginTop: 16,
    flexDirection: "row",
    gap: 12,
  },
  orderedButton: {
    flex: 1,
    backgroundColor: "#16a34a",
    padding: 13,
    borderRadius: 12,
    alignItems: "center",
  },
  notNowButton: {
    flex: 1,
    backgroundColor: "#ef4444",
    padding: 13,
    borderRadius: 12,
    alignItems: "center",
  },
});