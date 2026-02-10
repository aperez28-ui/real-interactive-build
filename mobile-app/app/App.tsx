import React from "react";
import "react-native-gesture-handler";
import { StatusBar } from "expo-status-bar";
import { AppNavigator } from "./src/navigation/AppNavigator";
import { AuthProvider } from "./src/store/auth";

export default function App() {
  return (
    <>
      <StatusBar style="dark" />
      <AuthProvider>
        <AppNavigator />
      </AuthProvider>
    </>
  );
}
