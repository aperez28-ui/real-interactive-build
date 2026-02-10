import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Screen } from "../components/Screen";
import { Card } from "../components/Card";
import { PrimaryButton } from "../components/PrimaryButton";
import { theme } from "../utils/theme";
import { useAuth } from "../store/auth";

export function OnboardingScreen() {
  const { completeOnboarding } = useAuth();
  const [goal, setGoal] = useState<"Grades" | "Balance" | "Time">("Grades");

  return (
    <Screen>
      <Text style={styles.title}>Welcome to StudyFlow</Text>
      <Text style={styles.subtitle}>Tell us your week and we’ll build it.</Text>

      <Card>
        <Text style={styles.cardTitle}>Choose your goal</Text>
        <View style={styles.row}>
          {["Grades", "Balance", "Time"].map((item) => (
            <PrimaryButton
              key={item}
              label={item}
              variant={goal === item ? "primary" : "ghost"}
              onPress={() => setGoal(item as typeof goal)}
            />
          ))}
        </View>
      </Card>

      <Card>
        <Text style={styles.cardTitle}>Recommended weekly focus</Text>
        <Text style={styles.meta}>6–8 study hours based on your courses.</Text>
      </Card>

      <PrimaryButton label="Start planning" onPress={() => completeOnboarding()} />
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
  cardTitle: {
    fontWeight: "700",
    color: theme.colors.ink,
  },
  meta: {
    color: theme.colors.muted,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm,
  },
});
