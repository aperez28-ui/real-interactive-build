import React, { useState } from "react";
import { StyleSheet, Text } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Screen } from "../components/Screen";
import { Input } from "../components/Input";
import { PrimaryButton } from "../components/PrimaryButton";
import { theme } from "../utils/theme";
import { createTask } from "../services/tasks";
import { RootStackParamList } from "../navigation/AppNavigator";

export function AddTaskScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [title, setTitle] = useState("");
  const [deadline, setDeadline] = useState("");
  const [hours, setHours] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [error, setError] = useState("");

  async function handleSave() {
    setError("");
    try {
      await createTask({
        title,
        deadline,
        estimatedHours: Number(hours),
        difficulty: (difficulty || "Medium") as "Easy" | "Medium" | "Hard",
        status: "todo",
      });
      navigation.goBack();
    } catch (err) {
      setError("Unable to save task.");
    }
  }

  return (
    <Screen>
      <Text style={styles.title}>Add Task</Text>
      <Input label="Task name" value={title} onChangeText={setTitle} placeholder="Chemistry lab report" />
      <Input label="Deadline" value={deadline} onChangeText={setDeadline} placeholder="Feb 20" />
      <Input label="Estimated study time (hrs)" value={hours} onChangeText={setHours} placeholder="4" />
      <Input label="Difficulty" value={difficulty} onChangeText={setDifficulty} placeholder="Easy / Medium / Hard" />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PrimaryButton label="Save task" onPress={handleSave} />
      <PrimaryButton label="Cancel" variant="ghost" onPress={() => navigation.goBack()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: theme.colors.ink,
  },
  error: {
    color: theme.colors.danger,
    fontWeight: "600",
  },
});
