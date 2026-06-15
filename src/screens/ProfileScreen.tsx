import { Feather } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { colors } from "../constants/theme";
import { useAuth } from "../hooks/useAuth";
import { getFirebaseErrorMessage } from "../utils/firebaseError";

function isStrongPassword(password: string) {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}

export function ProfileScreen() {
  const { user, updateProfileAccount, logout } = useAuth();
  const [name, setName] = useState(user?.displayName ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setName(user?.displayName ?? "");
    setEmail(user?.email ?? "");
  }, [user?.displayName, user?.email]);

  async function handleSave() {
    if (!name.trim() || !email.trim()) {
      Alert.alert("Campos obrigatorios", "Preencha nome e email.");
      return;
    }

    if (newPassword && !isStrongPassword(newPassword)) {
      Alert.alert(
        "Senha invalida",
        "A nova senha precisa de maiuscula, minuscula, numero e simbolo."
      );
      return;
    }

    try {
      setIsSubmitting(true);
      await updateProfileAccount({
        name,
        email,
        currentPassword,
        newPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      Alert.alert("Perfil atualizado", "Os seus dados foram guardados.");
    } catch (error) {
      const fallback =
        error instanceof Error &&
        error.message === "A senha atual e obrigatoria."
          ? error.message
          : getFirebaseErrorMessage(error);

      Alert.alert("Erro", fallback);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <KeyboardAwareScrollView
      style={styles.flex}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      enableOnAndroid
      extraScrollHeight={40}
      extraHeight={150}
    >
      <View style={styles.hero}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(user?.displayName?.trim() || user?.email || "U")
              .charAt(0)
              .toUpperCase()}
          </Text>
        </View>
        <Text style={styles.title}>Editar perfil</Text>
      </View>

      <View style={styles.card}>
        <Input
          label="Nome"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          placeholder="Seu nome"
        />

        <Input
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="seuemail@exemplo.com"
        />

        <Input
          label="Senha atual"
          value={currentPassword}
          onChangeText={setCurrentPassword}
          secureTextEntry
          placeholder="Obrigatoria para trocar email ou senha"
        />

        <Input
          label="Nova senha"
          value={newPassword}
          onChangeText={setNewPassword}
          secureTextEntry
          placeholder="Deixe vazio para manter"
        />

        <Button
          title="Guardar alteracoes"
          onPress={handleSave}
          loading={isSubmitting}
        />

        <Pressable onPress={logout} style={styles.logoutButton}>
          <Feather name="log-out" size={16} color={colors.danger} />
          <Text style={styles.logoutText}>Sair</Text>
        </Pressable>
      </View>
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 40,
    paddingBottom: 40,
    gap: 24,
  },
  hero: {
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.primaryDark,
    shadowOpacity: 0.18,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  avatarText: {
    color: "#ffffff",
    fontSize: 30,
    fontWeight: "800",
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "800",
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 26,
    padding: 20,
    gap: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#f3d1cb",
    backgroundColor: "#fff1ef",
    paddingVertical: 14,
  },
  logoutText: {
    color: colors.danger,
    fontWeight: "700",
  },
});
