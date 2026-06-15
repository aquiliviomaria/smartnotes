import React, { useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { colors } from "../constants/theme";
import { useAuth } from "../hooks/useAuth";
import { RootStackParamList } from "../types";
import { getFirebaseErrorMessage } from "../utils/firebaseError";

type Props = NativeStackScreenProps<RootStackParamList, "Register">;

function isStrongPassword(password: string) {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}

export function RegisterScreen({ navigation }: Props) {
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleRegister() {
    if (!name || !email || !password || !confirmPassword) {
      Alert.alert("Campos obrigatorios", "Preencha todos os campos.");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Senha invalida", "As senhas precisam ser iguais.");
      return;
    }

    if (!isStrongPassword(password)) {
      Alert.alert(
        "Senha fraca",
        "Use pelo menos 8 caracteres com maiuscula, minuscula, numero e simbolo."
      );
      return;
    }

    try {
      setIsSubmitting(true);
      await register(name, email, password);
    } catch (error) {
      Alert.alert("Falha no registo", getFirebaseErrorMessage(error));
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
      extraHeight={140}
    >
      <View style={styles.brand}>
        <View style={styles.logoWrap}>
          <Image
            source={require("../../assets/logo-source.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>
        <Text style={styles.kicker}>SMARTNOTES</Text>
        <Text style={styles.title}>Criar conta</Text>
      </View>

      <View style={styles.card}>
        <Input
          label="Nome"
          autoCapitalize="words"
          value={name}
          onChangeText={setName}
          placeholder="Seu nome"
        />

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
          placeholder="Sua senha"
        />
        <Input
          label="Confirmar senha"
          secureTextEntry
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="Repita a senha"
        />

        <Button
          title="Criar conta"
          onPress={handleRegister}
          loading={isSubmitting}
        />
        <Pressable onPress={() => navigation.goBack()}>
          <Text style={styles.secondaryLink}>Voltar para login</Text>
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
  brand: {
    alignItems: "center",
    gap: 10,
  },
  logoWrap: {
    width: 88,
    height: 88,
    borderRadius: 26,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.primaryDark,
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 4,
  },
  logo: {
    width: 60,
    height: 60,
  },
  kicker: {
    color: colors.primaryDark,
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 2.2,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 28,
    padding: 22,
    gap: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: "800",
  },
  secondaryLink: {
    textAlign: "center",
    color: colors.primaryDark,
    fontWeight: "700",
  },
});
