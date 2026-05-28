import { FirebaseError } from "firebase/app";

/** Maps Firebase Auth failures to short, actionable copy for toasts. */
export function formatFirebaseAuthError(err: unknown): string {
  const msg =
    err instanceof Error
      ? err.message
      : typeof err === "string"
        ? err
        : "";

  if (/CONFIGURATION_NOT_FOUND/i.test(msg) || /configuration-not-found/i.test(msg)) {
    return (
      "Firebase Authentication is not set up for this project, or your .env does not match it. " +
      "In Firebase Console: Authentication → Get started, then Sign-in method → enable Email/Password. " +
      "In Google Cloud: ensure the Identity Toolkit API is enabled for the same project. " +
      "Re-copy apiKey, authDomain, and projectId from Project settings → Your apps (web)."
    );
  }

  if (err instanceof FirebaseError) {
    switch (err.code) {
      case "auth/configuration-not-found":
        return formatFirebaseAuthError(new Error("CONFIGURATION_NOT_FOUND"));
      case "auth/invalid-api-key":
        return "Invalid Firebase API key. Copy the web app value again from Firebase → Project settings.";
      case "auth/operation-not-allowed":
        return "Email/password sign-in is disabled. Enable it under Authentication → Sign-in method.";
      case "auth/email-already-in-use":
        return "That email is already registered. Try signing in instead.";
      case "auth/invalid-email":
        return "That email address does not look valid.";
      case "auth/weak-password":
        return "Password is too weak. Use at least 6 characters.";
      case "auth/user-not-found":
      case "auth/wrong-password":
      case "auth/invalid-credential":
        return "Incorrect email or password.";
      default:
        break;
    }
  }

  return msg || "Authentication failed.";
}
