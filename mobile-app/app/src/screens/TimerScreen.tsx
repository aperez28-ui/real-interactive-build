import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Screen } from "../components/Screen";
import { PrimaryButton } from "../components/PrimaryButton";
import { theme } from "../utils/theme";

export function TimerScreen() {
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (seconds === 0) setRunning(false);
  }, [seconds]);

  function reset(minutes: number) {
    setSeconds(minutes * 60);
    setRunning(false);
  }

  const min = Math.floor(seconds / 60).toString().padStart(2, "0");
  const sec = (seconds % 60).toString().padStart(2, "0");

  return (
    <Screen>
      <Text style={styles.title}>Focus Timer</Text>
      <Text style={styles.subtitle}>Use 25/5 or custom focus blocks.</Text>

      <View style={styles.timerCard}>
        <Text style={styles.timer}>{min}:{sec}</Text>
        <View style={styles.row}>
          <PrimaryButton label={running ? "Pause" : "Start"} onPress={() => setRunning((v) => !v)} />
          <PrimaryButton label="Reset" variant="ghost" onPress={() => reset(25)} />
        </View>
      </View>

      <View style={styles.row}>
        <PrimaryButton label="25 min" variant="ghost" onPress={() => reset(25)} />
        <PrimaryButton label="50 min" variant="ghost" onPress={() => reset(50)} />
        <PrimaryButton label="Break" variant="ghost" onPress={() => reset(5)} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: theme.colors.ink,
  },
  subtitle: {
    color: theme.colors.muted,
  },
  timerCard: {
    padding: theme.spacing.lg,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: "center",
    gap: theme.spacing.md,
  },
  timer: {
    fontSize: 48,
    fontWeight: "700",
    color: theme.colors.ink,
  },
  row: {
    flexDirection: "row",
    gap: theme.spacing.sm,
    flexWrap: "wrap",
  },
});
