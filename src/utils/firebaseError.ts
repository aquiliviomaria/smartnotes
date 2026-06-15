export function getFirebaseErrorMessage(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
  ) {
    switch (error.code) {
      case "auth/invalid-email":
        return "Email invalido.";
      case "auth/invalid-credential":
      case "auth/wrong-password":
      case "auth/user-not-found":
        return "Credenciais invalidas.";
      case "auth/email-already-in-use":
        return "Este email ja esta em uso.";
      case "auth/weak-password":
        return "Use uma senha forte com letras maiusculas, minusculas, numeros e simbolos.";
      case "auth/operation-not-allowed":
        return "Ative o login por Email/Senha no Firebase Authentication.";
      case "auth/network-request-failed":
        return "Falha de rede. Verifique a internet e tente novamente.";
      case "auth/too-many-requests":
        return "Muitas tentativas. Tente novamente mais tarde.";
      default:
        return "Ocorreu um erro. Tente novamente.";
    }
  }

  return "Ocorreu um erro. Tente novamente.";
}
