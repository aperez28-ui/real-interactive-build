import React from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { theme } from "../utils/theme";

export function PrimaryButton({
  label,
  onPress,
  variant = "primary",
  disabled = false,
}: {
  label: string;
  onPress?: () => void;
  variant?: "primary" | "ghost" | "danger";
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      style={({ pressed }) => [
        styles.base,
        variantStyles[variant],
        pressed && { opacity: 0.85 },
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.label, variant === "ghost" && styles.ghostLabel]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: theme.radius.md,
    paddingVertical: theme.spacing.sm,
    alignItems: "center",
  },
  label: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  ghostLabel: {
    color: theme.colors.primary,
  },
  disabled: {
    opacity: 0.5,
  },
});

const variantStyles = {
  primary: {
    backgroundColor: theme.colors.primary,
  },
  ghost: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  danger: {
    backgroundColor: theme.colors.danger,
  },
} as const;
