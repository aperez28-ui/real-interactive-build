import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Screen } from "../components/Screen";
import { Input } from "../components/Input";
import { PrimaryButton } from "../components/PrimaryButton";
import { theme } from "../utils/theme";
import { useAuth } from "../store/auth";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AuthStackParamList } from "../navigation/AppNavigator";
import { Linking } from "react-native";
import { LINKS } from "../utils/links";

export function LoginScreen() {
  const { login } = useAuth();
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleLogin() {
    setError("");
    try {
      await login(email, password);
    } catch (err) {
      setError("Login failed. Check credentials.");
    }
  }

  return (
    <Screen>
      <View style={styles.hero}>
        <Text style={styles.title}>StudyFlow AI</Text>
        <Text style={styles.subtitle}>Plan smarter. Study better.</Text>
      </View>

      <Input label="Email" value={email} onChangeText={setEmail} placeholder="you@school.edu" />
      <Input label="Password" value={password} onChangeText={setPassword} placeholder="••••••••" />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PrimaryButton label="Log In" onPress={handleLogin} />
      <PrimaryButton label="Create an account" variant="ghost" onPress={() => navigation.navigate("SignUp")} />
      <PrimaryButton label="Legal & Privacy" variant="ghost" onPress={() => Linking.openURL(LINKS.privacy)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: 6,
  },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: theme.colors.ink,
  },
  subtitle: {
    color: theme.colors.muted,
  },
  error: {
    color: theme.colors.danger,
    fontWeight: "600",
  },
});
