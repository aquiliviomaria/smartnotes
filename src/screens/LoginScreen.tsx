import React, { useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { colors } from "../constants/theme";
import { useAuth } from "../hooks/useAuth";
import { RootStackParamList } from "../types";
import { getFirebaseErrorMessage } from "../utils/firebaseError";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

export function LoginScreen({ navigation }: Props) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleLogin() {
    if (!email || !password) {
      Alert.alert("Campos obrigatorios", "Preencha o email e a senha.");
      return;
    }

    try {
      setIsSubmitting(true);
      await login(email, password);
    } catch (error) {
      Alert.alert("Falha no login", getFirebaseErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Text style={styles.badge}>Notas seguras na nuvem</Text>
          <Text style={styles.title}>SMARTNOTES</Text>
          <Text style={styles.subtitle}>
            Organize ideias, tarefas e apontamentos com sincronizacao em tempo
            real.
          </Text>
        </View>

        <View style={styles.card}>
          <Input
            label="Email"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            value={email}
            onChangeText={setEmail}
            placeholder="seuemail@exemplo.com"
          />
          <Input
            label="Senha"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            placeholder="Digite sua senha"
          />
          <Button
            title="Entrar"
            onPress={handleLogin}
            loading={isSubmitting}
          />

          <Pressable onPress={() => navigation.navigate("ForgotPassword")}>
            <Text style={styles.link}>Esqueci a senha</Text>
          </Pressable>

          <Pressable onPress={() => navigation.navigate("Register")}>
            <Text style={styles.link}>Criar uma nova conta</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
    gap: 24,
  },
  hero: {
    gap: 12,
  },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: "#f3d7ca",
    color: colors.primaryDark,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    fontWeight: "700",
  },
  title: {
    fontSize: 38,
    fontWeight: "900",
    color: colors.text,
    letterSpacing: 1.5,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.muted,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 20,
    gap: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  link: {
    textAlign: "center",
    color: colors.secondary,
    fontWeight: "600",
  },
});
