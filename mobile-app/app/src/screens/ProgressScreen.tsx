import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Screen } from "../components/Screen";
import { Card } from "../components/Card";
import { theme } from "../utils/theme";
import { getProgressInsight } from "../services/analytics";
import { PrimaryButton } from "../components/PrimaryButton";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/AppNavigator";

export function ProgressScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [insight, setInsight] = useState<{
    completionRate: number;
    overdue: number;
    upcoming: number;
    risk: string;
    recommendation: string;
  } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await getProgressInsight();
        setInsight(res.insight);
      } catch (err) {
        setError("Unable to load analytics.");
      }
    }
    load();
  }, []);

  return (
    <Screen>
      <Text style={styles.title}>Progress Dashboard</Text>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Card>
        <Text style={styles.label}>On-time completion rate</Text>
        <Text style={styles.value}>{insight ? `${insight.completionRate}%` : "--"}</Text>
        <Text style={styles.caption}>
          {insight ? `Upcoming tasks: ${insight.upcoming} • Overdue: ${insight.overdue}` : "Loading insights..."}
        </Text>
      </Card>

      <Card>
        <Text style={styles.label}>Workload pressure</Text>
        <Text style={styles.value}>{insight ? insight.risk : "--"}</Text>
        <View style={styles.bar}>
          <View style={[styles.fill, { width: insight ? `${Math.max(15, 100 - insight.completionRate)}%` : "35%" }]} />
        </View>
        <Text style={styles.caption}>{insight ? insight.recommendation : "Loading recommendations..."}</Text>
      </Card>

      <Card>
        <Text style={styles.label}>Focus streak</Text>
        <Text style={styles.value}>5 days</Text>
        <Text style={styles.caption}>Keep it up to unlock premium insights.</Text>
      </Card>

      <PrimaryButton label="Legal & Privacy" variant="ghost" onPress={() => navigation.navigate("Legal")} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: theme.colors.ink,
  },
  label: {
    color: theme.colors.muted,
  },
  value: {
    fontSize: 20,
    fontWeight: "700",
    color: theme.colors.ink,
  },
  caption: {
    color: theme.colors.muted,
  },
  bar: {
    height: 10,
    backgroundColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    backgroundColor: theme.colors.accent,
  },
  error: {
    color: theme.colors.danger,
    fontWeight: "600",
  },
});
