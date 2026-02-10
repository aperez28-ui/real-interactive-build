import React, { useState } from "react";
import { FlatList, StyleSheet, Text, TextInput, View } from "react-native";
import { Screen } from "../components/Screen";
import { PrimaryButton } from "../components/PrimaryButton";
import { theme } from "../utils/theme";
import { chatWithTutor } from "../services/ai";
import { fetchTasks } from "../services/tasks";

type Message = { id: string; role: "user" | "assistant"; text: string };

export function ChatbotScreen() {
  const [messages, setMessages] = useState<Message[]>([
    { id: "m1", role: "assistant", text: "Hi! Ask me anything about your study plan." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoMode] = useState(true);

  async function handleSend() {
    if (!input.trim()) return;
    const userMsg: Message = { id: `u_${Date.now()}`, role: "user", text: input.trim() };
    setMessages((prev) => [userMsg, ...prev]);
    setInput("");
    setLoading(true);
    try {
      const tasks = await fetchTasks();
      const res = await chatWithTutor(userMsg.text, tasks.tasks);
      const botMsg: Message = { id: `a_${Date.now()}`, role: "assistant", text: res.reply };
      setMessages((prev) => [botMsg, ...prev]);
    } catch (err) {
      const botMsg: Message = {
        id: `a_${Date.now()}`,
        role: "assistant",
        text: "I couldn't respond right now. Try again in a moment.",
      };
      setMessages((prev) => [botMsg, ...prev]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <Text style={styles.title}>StudyFlow Tutor</Text>
      {demoMode ? <Text style={styles.demoBadge}>Demo mode: AI responses are simulated.</Text> : null}
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        inverted
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={[styles.bubble, item.role === "user" ? styles.user : styles.assistant]}>
            <Text style={styles.bubbleText}>{item.text}</Text>
          </View>
        )}
      />
      <View style={styles.composer}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Ask for a study plan, summary, or tips..."
          placeholderTextColor={theme.colors.muted}
          style={styles.input}
        />
        <PrimaryButton label={loading ? "Sending..." : "Send"} onPress={handleSend} />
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
  demoBadge: {
    color: theme.colors.accent,
    fontWeight: "700",
  },
  list: {
    gap: theme.spacing.sm,
  },
  bubble: {
    padding: theme.spacing.sm,
    borderRadius: theme.radius.md,
    maxWidth: "85%",
  },
  user: {
    alignSelf: "flex-end",
    backgroundColor: theme.colors.primary,
  },
  assistant: {
    alignSelf: "flex-start",
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  bubbleText: {
    color: theme.colors.ink,
  },
  composer: {
    gap: theme.spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    padding: theme.spacing.sm,
    backgroundColor: theme.colors.surface,
    color: theme.colors.ink,
  },
});
