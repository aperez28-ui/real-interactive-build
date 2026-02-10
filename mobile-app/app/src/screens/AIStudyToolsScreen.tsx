import React, { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text } from "react-native";
import { Screen } from "../components/Screen";
import { Input } from "../components/Input";
import { Card } from "../components/Card";
import { PrimaryButton } from "../components/PrimaryButton";
import { theme } from "../utils/theme";
import { summarizeText, generateFlashcards, generateQuestions } from "../services/ai";
import { getEntitlements, verifyPurchase } from "../services/subscription";
import { purchasePremium } from "../services/iap";

export function AIStudyToolsScreen() {
  const [sourceText, setSourceText] = useState("");
  const [output, setOutput] = useState("AI-generated notes will appear here.");
  const [loading, setLoading] = useState(false);
  const [premium, setPremium] = useState(false);
  const [demoMode, setDemoMode] = useState(false);

  useEffect(() => {
    async function loadEntitlements() {
      try {
        const entitlements = await getEntitlements();
        setPremium(entitlements.premium);
      } catch (err) {
        setPremium(false);
      }
    }
    loadEntitlements();
    setDemoMode(true);
  }, []);

  async function handleSummarize() {
    setLoading(true);
    try {
      const { summary } = await summarizeText(sourceText);
      setOutput(summary.join("\n• "));
    } catch (err) {
      setOutput("Unable to summarize. Check your backend connection.");
    } finally {
      setLoading(false);
    }
  }

  async function handleFlashcards() {
    setLoading(true);
    try {
      const { flashcards } = await generateFlashcards(sourceText);
      setOutput(flashcards.map((c) => `Q: ${c.front}\nA: ${c.back}`).join("\n\n"));
    } catch (err) {
      setOutput("Unable to generate flashcards. Check your backend connection.");
    } finally {
      setLoading(false);
    }
  }

  async function handleQuestions() {
    setLoading(true);
    try {
      const { questions } = await generateQuestions(sourceText);
      setOutput(questions.map((q) => `• ${q}`).join("\n"));
    } catch (err) {
      setOutput("Unable to generate questions. Check your backend connection.");
    } finally {
      setLoading(false);
    }
  }

  async function handleUpgrade() {
    setLoading(true);
    try {
      const purchase = await purchasePremium("demo_user");
      await verifyPurchase(purchase.receipt);
      const entitlements = await getEntitlements();
      setPremium(entitlements.premium);
      setOutput("Premium unlocked. AI tools are ready.");
    } catch (err) {
      setOutput("Unable to complete purchase. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <Text style={styles.title}>AI Study Tools</Text>
      {demoMode ? <Text style={styles.demoBadge}>Demo mode: AI responses are simulated.</Text> : null}
      <Input
        label="Paste study text"
        value={sourceText}
        onChangeText={setSourceText}
        placeholder="Paste lecture notes or textbook paragraphs..."
        multiline
      />

      {!premium ? (
        <PrimaryButton label="Upgrade to Premium" onPress={handleUpgrade} />
      ) : null}
      <PrimaryButton label="Summarize into bullets" onPress={handleSummarize} disabled={!premium} />
      <PrimaryButton label="Generate flashcards" variant="ghost" onPress={handleFlashcards} disabled={!premium} />
      <PrimaryButton label="Create practice questions" variant="ghost" onPress={handleQuestions} disabled={!premium} />

      <Card>
        <Text style={styles.sectionTitle}>Output</Text>
        {!premium ? <Text style={styles.paywall}>Upgrade to unlock AI study tools.</Text> : null}
        {loading ? (
          <ActivityIndicator />
        ) : (
          <Text style={styles.outputText}>{output}</Text>
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: theme.colors.ink,
  },
  sectionTitle: {
    fontWeight: "700",
    color: theme.colors.ink,
  },
  outputText: {
    color: theme.colors.muted,
  },
  paywall: {
    color: theme.colors.danger,
    fontWeight: "600",
  },
  demoBadge: {
    color: theme.colors.accent,
    fontWeight: "700",
  },
});
