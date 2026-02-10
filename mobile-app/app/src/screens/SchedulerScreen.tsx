import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Screen } from "../components/Screen";
import { Card } from "../components/Card";
import { PrimaryButton } from "../components/PrimaryButton";
import { theme } from "../utils/theme";
import { syncStudyBlockToCalendar } from "../services/calendar";
import { fetchTasks } from "../services/tasks";
import { suggestSchedule } from "../services/scheduler";

type Block = { id: string; label: string; day: string; hours: number };

export function SchedulerScreen() {
  const [syncMessage, setSyncMessage] = useState("");
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [error, setError] = useState("");

  async function handleSync() {
    if (blocks.length === 0) return;
    const block = blocks[0];
    const start = new Date();
    const end = new Date(start.getTime() + block.hours * 60 * 60 * 1000);
    try {
      const result = await syncStudyBlockToCalendar(block.label, start, end);
      setSyncMessage(result.conflict ? "Conflict detected. Choose another time." : "Synced study block to your calendar.");
    } catch (err) {
      setSyncMessage("Unable to sync calendar.");
    }
  }

  async function loadSchedule() {
    setError("");
    try {
      const tasksRes = await fetchTasks();
      const scheduleRes = await suggestSchedule(tasksRes.tasks);
      setBlocks(scheduleRes.schedule);
    } catch (err) {
      setError("Unable to generate schedule.");
    }
  }

  useEffect(() => {
    loadSchedule();
  }, []);

  return (
    <Screen>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>AI Schedule</Text>
          <Text style={styles.subtitle}>Balanced around your deadlines.</Text>
        </View>
        <PrimaryButton label="Resync" onPress={loadSchedule} />
      </View>

      {syncMessage ? <Text style={styles.syncMessage}>{syncMessage}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {blocks.map((block) => (
        <Card key={block.id}>
          <Text style={styles.blockTitle}>{block.label}</Text>
          <Text style={styles.blockTime}>{block.day} • {block.hours} hrs</Text>
          <PrimaryButton label="Sync to calendar" variant="ghost" onPress={handleSync} />
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: theme.colors.ink,
  },
  subtitle: {
    color: theme.colors.muted,
  },
  blockTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.ink,
  },
  blockTime: {
    color: theme.colors.muted,
  },
  syncMessage: {
    color: theme.colors.success,
    fontWeight: "600",
  },
  error: {
    color: theme.colors.danger,
    fontWeight: "600",
  },
});
