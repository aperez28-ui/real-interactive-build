import React, { useState } from "react";
import { StyleSheet, Text } from "react-native";
import { Screen } from "../components/Screen";
import { Input } from "../components/Input";
import { PrimaryButton } from "../components/PrimaryButton";
import { theme } from "../utils/theme";
import { useAuth } from "../store/auth";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AuthStackParamList } from "../navigation/AppNavigator";

export function SignUpScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const { signUp } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSignUp() {
    setError("");
    try {
      await signUp(name, email, password);
    } catch (err) {
      setError("Sign up failed. Try a different email.");
    }
  }

  return (
    <Screen>
      <Text style={styles.title}>Create Account</Text>
      <Input label="Full name" value={name} onChangeText={setName} placeholder="Ava Khan" />
      <Input label="Email" value={email} onChangeText={setEmail} placeholder="you@school.edu" />
      <Input label="Password" value={password} onChangeText={setPassword} placeholder="••••••••" />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PrimaryButton label="Sign Up" onPress={handleSignUp} />
      <PrimaryButton label="Back to login" variant="ghost" onPress={() => navigation.navigate("Login")} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: theme.colors.ink,
  },
  error: {
    color: theme.colors.danger,
    fontWeight: "600",
  },
});
