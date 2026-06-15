import firebase from "firebase/compat/app";

import { auth } from "../config/firebase";

export const authService = {
  async register(name: string, email: string, password: string) {
    const credential = await auth.createUserWithEmailAndPassword(
      email.trim(),
      password
    );

    await credential.user?.updateProfile({
      displayName: name.trim(),
    });

    return credential;
  },

  login(email: string, password: string) {
    return auth.signInWithEmailAndPassword(email.trim(), password);
  },

  logout() {
    return auth.signOut();
  },

  resetPassword(email: string) {
    return auth.sendPasswordResetEmail(email.trim());
  },

  async updateProfileAccount(params: {
    name: string;
    email: string;
    currentPassword: string;
    newPassword: string;
  }) {
    if (!auth.currentUser) {
      throw new Error("Utilizador nao autenticado.");
    }

    const trimmedName = params.name.trim();
    const trimmedEmail = params.email.trim();
    const currentEmail = auth.currentUser.email ?? "";
    const shouldUpdateEmail = trimmedEmail !== currentEmail;
    const shouldUpdatePassword = params.newPassword.trim().length > 0;

    if ((shouldUpdateEmail || shouldUpdatePassword) && !params.currentPassword) {
      throw new Error("A senha atual e obrigatoria.");
    }

    if (shouldUpdateEmail || shouldUpdatePassword) {
      const credential = firebase.auth.EmailAuthProvider.credential(
        currentEmail,
        params.currentPassword
      );

      await auth.currentUser.reauthenticateWithCredential(credential);
    }

    await auth.currentUser.updateProfile({
      displayName: trimmedName,
    });

    if (shouldUpdateEmail) {
      await auth.currentUser.updateEmail(trimmedEmail);
    }

    if (shouldUpdatePassword) {
      await auth.currentUser.updatePassword(params.newPassword);
    }
  },
};
