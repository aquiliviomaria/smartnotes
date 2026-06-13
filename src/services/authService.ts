import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";

import { auth } from "../config/firebase";

export const authService = {
  register(email: string, password: string) {
    return createUserWithEmailAndPassword(auth, email.trim(), password);
  },

  login(email: string, password: string) {
    return signInWithEmailAndPassword(auth, email.trim(), password);
  },

  logout() {
    return signOut(auth);
  },

  resetPassword(email: string) {
    return sendPasswordResetEmail(auth, email.trim());
  },
};
