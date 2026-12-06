import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getDatabase } from "firebase-admin/database";
import { logger } from "firebase-functions";
import { defineString } from "firebase-functions/params";
import { HttpsError, onCall } from "firebase-functions/v2/https";

initializeApp();

const bootstrapAdminEmail = defineString("BOOTSTRAP_ADMIN_EMAIL", {
  default: "Victoria2023oyekola@gmail.com",
});

export const bootstrapFirstAdmin = onCall({ region: "us-central1" }, async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Sign in to finish initial admin setup.");
  }
  if (request.auth.token.email_verified !== true) {
    throw new HttpsError("failed-precondition", "Verify the admin email before continuing.");
  }

  const email = String(request.auth.token.email || "").trim().toLowerCase();
  if (email !== bootstrapAdminEmail.value().trim().toLowerCase()) {
    throw new HttpsError("permission-denied", "This email is not authorized for initial admin setup.");
  }

  const uid = request.auth.uid;
  const adminsRef = getDatabase().ref("admins");
  const result = await adminsRef.transaction((admins) => {
    if (admins && Object.keys(admins).length > 0) return;
    return { [uid]: true };
  });
  if (!result.committed) {
    throw new HttpsError("failed-precondition", "Initial admin setup has already been completed.");
  }

  try {
    await getAuth().setCustomUserClaims(uid, { admin: true });
    await getDatabase().ref().update({
      [`adminProfiles/${uid}`]: {
        email,
        createdAt: new Date().toISOString(),
        createdBy: "initial-setup",
      },
    });
    return { uid, email };
  } catch (error) {
    try {
      await adminsRef.child(uid).remove();
      await getAuth().setCustomUserClaims(uid, {});
    } catch (cleanupError) {
      logger.error("Could not roll back incomplete initial admin setup.", cleanupError);
    }
    logger.error("Could not finish initial admin setup.", error);
    throw new HttpsError("internal", "Could not finish initial admin setup.");
  }
});

export const createAdminUser = onCall({ region: "us-central1" }, async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Sign in as an administrator first.");
  }

  const callerIsAdmin = await getDatabase()
    .ref(`admins/${request.auth.uid}`)
    .get();
  if (callerIsAdmin.val() !== true) {
    throw new HttpsError("permission-denied", "Only administrators can create admin accounts.");
  }

  const email = typeof request.data?.email === "string"
    ? request.data.email.trim().toLowerCase()
    : "";
  const password = typeof request.data?.password === "string"
    ? request.data.password
    : "";

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpsError("invalid-argument", "Enter a valid email address.");
  }
  if (password.length < 8) {
    throw new HttpsError("invalid-argument", "Password must be at least 8 characters.");
  }

  let user;
  try {
    user = await getAuth().createUser({ email, password });
  } catch (error) {
    if (error.code === "auth/email-already-exists") {
      throw new HttpsError("already-exists", "An account already uses that email.");
    }
    if (error.code === "auth/invalid-password" || error.code === "auth/invalid-email") {
      throw new HttpsError("invalid-argument", error.message);
    }
    logger.error("Could not create admin authentication user.", error);
    throw new HttpsError("internal", "Could not create the admin account.");
  }

  try {
    await getAuth().setCustomUserClaims(user.uid, { admin: true });
    await getDatabase().ref().update({
      [`admins/${user.uid}`]: true,
      [`adminProfiles/${user.uid}`]: {
        email: user.email,
        createdAt: new Date().toISOString(),
        createdBy: request.auth.uid,
      },
    });
    return { uid: user.uid, email: user.email };
  } catch (error) {
    try {
      await getAuth().deleteUser(user.uid);
    } catch (cleanupError) {
      logger.error("Could not roll back an incomplete admin account.", cleanupError);
    }
    logger.error("Could not grant admin access.", error);
    throw new HttpsError("internal", "The account was created but could not be granted admin access.");
  }
});
