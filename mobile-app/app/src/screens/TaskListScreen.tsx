import React, { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Screen } from "../components/Screen";
import { Card } from "../components/Card";
import { PrimaryButton } from "../components/PrimaryButton";
import { theme } from "../utils/theme";
import { RootStackParamList } from "../navigation/AppNavigator";
import { scheduleReminder } from "../services/notifications";
import { fetchTasks, deleteTask } from "../services/tasks";
import { useAuth } from "../store/auth";
import { getItem, setItem } from "../services/storage";

type Task = {
  id: string;
  title: string;
  deadline: string;
  estimatedHours: number;
  difficulty: "Easy" | "Medium" | "Hard";
};

export function TaskListScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { logout } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [reminder, setReminder] = useState("");
  const [error, setError] = useState("");

  async function loadTasks() {
    setError("");
    try {
      const res = await fetchTasks();
      setTasks(res.tasks);
      await setItem("tasks_cache", res.tasks);
    } catch (err) {
      const cached = await getItem<Task[]>("tasks_cache");
      if (cached) {
        setTasks(cached);
        setError("Offline mode: showing cached tasks.");
      } else {
        setError("Unable to load tasks. Check backend connection.");
      }
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  async function handleReminders() {
    await scheduleReminder(
      "StudyFlow AI",
      "Time to tackle your next study block.",
      3600
    );
    setReminder("Reminders scheduled based on workload.");
  }

  async function handleDelete(id: string) {
    try {
      await deleteTask(id);
      setTasks((prev) => prev.filter((task) => task.id !== id));
    } catch (err) {
      setError("Unable to delete task.");
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Your Tasks</Text>
          <Text style={styles.subtitle}>Stay ahead with AI scheduling.</Text>
        </View>
        <View style={styles.headerActions}>
          <PrimaryButton label="Logout" variant="ghost" onPress={logout} />
          <PrimaryButton label="+ Add" onPress={() => navigation.navigate("AddTask")} />
        </View>
      </View>

      <PrimaryButton label="Schedule reminders" variant="ghost" onPress={handleReminders} />
      {reminder ? <Text style={styles.reminder}>{reminder}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Card>
            <Text style={styles.taskTitle}>{item.title}</Text>
            <Text style={styles.meta}>Deadline: {item.deadline}</Text>
            <Text style={styles.meta}>Study time: {item.estimatedHours} hrs</Text>
            <Text style={styles.meta}>Difficulty: {item.difficulty}</Text>
            <View style={styles.actions}>
              <PrimaryButton label="Edit" variant="ghost" />
              <PrimaryButton label="Delete" variant="danger" onPress={() => handleDelete(item.id)} />
            </View>
          </Card>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerActions: {
    flexDirection: "row",
    gap: theme.spacing.sm,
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
  list: {
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.lg,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.ink,
  },
  meta: {
    color: theme.colors.muted,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: theme.spacing.sm,
  },
  reminder: {
    color: theme.colors.success,
    fontWeight: "600",
  },
  error: {
    color: theme.colors.danger,
    fontWeight: "600",
  },
});
