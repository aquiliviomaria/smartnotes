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

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

export function LoginScreen({ navigation }: Props) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
    <KeyboardAwareScrollView
      style={styles.flex}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      enableOnAndroid
      extraScrollHeight={32}
      extraHeight={120}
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
        <Text style={styles.title}>Entre na sua conta</Text>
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
          secureTextEntry={!showPassword}
          value={password}
          onChangeText={setPassword}
          placeholder="Sua senha"
          rightIcon={showPassword ? "eye-off" : "eye"}
          onRightIconPress={() => setShowPassword((prev) => !prev)}
        />
        <Button
          title="Entrar"
          onPress={handleLogin}
          loading={isSubmitting}
        />

        <Pressable onPress={() => navigation.navigate("ForgotPassword")}>
          <Text style={styles.link}>Recuperar senha</Text>
        </Pressable>

        <View style={styles.divider} />

        <Pressable onPress={() => navigation.navigate("Register")}>
          <Text style={styles.secondaryLink}>Criar conta</Text>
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
    paddingTop: 56,
    paddingBottom: 40,
    gap: 28,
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
  title: {
    fontSize: 30,
    fontWeight: "800",
    color: colors.text,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 28,
    padding: 22,
    gap: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  link: {
    textAlign: "center",
    color: colors.secondary,
    fontWeight: "600",
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  secondaryLink: {
    textAlign: "center",
    color: colors.primaryDark,
    fontWeight: "700",
  },
});
