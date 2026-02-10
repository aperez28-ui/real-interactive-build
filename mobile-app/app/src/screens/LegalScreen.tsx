import React from "react";
import { Linking, StyleSheet, Text, View } from "react-native";
import { Screen } from "../components/Screen";
import { Card } from "../components/Card";
import { PrimaryButton } from "../components/PrimaryButton";
import { theme } from "../utils/theme";
import { LINKS } from "../utils/links";

export function LegalScreen() {
  return (
    <Screen>
      <Text style={styles.title}>Legal</Text>
      <Card>
        <Text style={styles.label}>Privacy Policy</Text>
        <Text style={styles.text}>How we handle your data.</Text>
        <PrimaryButton label="Open Privacy Policy" variant="ghost" onPress={() => Linking.openURL(LINKS.privacy)} />
      </Card>
      <Card>
        <Text style={styles.label}>Terms of Service</Text>
        <Text style={styles.text}>Rules for using StudyFlow AI.</Text>
        <PrimaryButton label="Open Terms" variant="ghost" onPress={() => Linking.openURL(LINKS.terms)} />
      </Card>
      <Card>
        <Text style={styles.label}>Support</Text>
        <Text style={styles.text}>Need help? Contact support.</Text>
        <PrimaryButton label="Open Support" variant="ghost" onPress={() => Linking.openURL(LINKS.support)} />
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
  label: {
    fontWeight: "700",
    color: theme.colors.ink,
  },
  text: {
    color: theme.colors.muted,
  },
});
