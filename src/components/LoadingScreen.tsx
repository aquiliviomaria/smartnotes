import React from "react";
import { ActivityIndicator, Image, StyleSheet, Text, View } from "react-native";

import { colors } from "../constants/theme";

export function LoadingScreen() {
  return (
    <View style={styles.container}>
      <Image
        source={require("../../assets/logo-source.png")}
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={styles.title}>SmartNotes</Text>
      <Text style={styles.subtitle}>A preparar as suas notas...</Text>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
    padding: 24,
    gap: 16,
  },
  logo: {
    width: 132,
    height: 132,
    borderRadius: 28,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "900",
    letterSpacing: 1,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 15,
  },
});
