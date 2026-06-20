import { createContext, useContext, useState, useEffect } from "react";
import { auth, db, isConfigValid } from "../firebase/firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  setPersistence,
  browserLocalPersistence,
} from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { requestPermissionAndGetToken, listenForForegroundMessages } from "../firebase/messaging";


const AuthContext = createContext();

const assertFirebaseReady = () => {
  if (!isConfigValid || !auth || !db) {
    throw new Error(
      "Firebase is not configured. Add valid credentials to frontend/.env and restart the dev server."
    );
  }
};

const getFirebaseAuthErrorMessage = (error) => {
  const code = error?.code || "unknown";
  console.error("Firebase Auth Error:", code, error?.message || error);

  switch (code) {
    case "auth/api-key-not-valid":
      return "Invalid Firebase API key. Copy the Web API key from Firebase Console > Project Settings > Your apps into frontend/.env as VITE_FIREBASE_API_KEY, then restart the dev server.";
    case "auth/user-not-found":
      return "No account was found for that email.";
    case "auth/wrong-password":
      return "The password is incorrect. Please try again.";
    case "auth/email-already-in-use":
      return "This email is already registered. Please use another email or log in.";
    case "auth/invalid-credential":
      return "The credentials provided are invalid. Please try again.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/weak-password":
      return "The password is too weak. Use at least 6 characters.";
    case "auth/popup-closed-by-user":
      return "Google sign-in popup was closed before completing authentication.";
    case "auth/cancelled-popup-request":
      return "Google sign-in was cancelled. Please try again.";
    case "auth/operation-not-allowed":
      return "This sign-in method is disabled. Enable Email/Password or Google in Firebase Console > Authentication > Sign-in method.";
    default:
      return error?.message || "Authentication failed. Please try again.";
  }
};

const buildUserData = (user) => ({
  uid: user.uid,
  displayName: user.displayName || user.email?.split("@")[0],
  email: user.email,
  photoURL:
    user.photoURL ||
    `https://api.dicebear.com/7.x/initials/svg?seed=${user.displayName || user.email}`,
});

const createUserProfileDocument = async (userData, provider = "password") => {
  if (!userData?.uid) return;

  try {
    const userRef = doc(db, "users", userData.uid);
    const userSnapshot = await getDoc(userRef);
    const userRecord = {
      uid: userData.uid,
      displayName: userData.displayName,
      email: userData.email,
      provider,
      lastLogin: serverTimestamp(),
    };

    if (userSnapshot.exists()) {
      await updateDoc(userRef, {
        ...userRecord,
      });
    } else {
      await setDoc(userRef, {
        ...userRecord,
        createdAt: serverTimestamp(),
      });
    }

    console.log("[Firebase] User document saved to Firestore:", userData.uid);
  } catch (error) {
    console.error(
      "Firestore user profile creation failed:",
      error?.code || error?.message || error
    );
    throw error;
  }
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isConfigValid || !auth) {
      console.error(
        "[Auth] Firebase Auth unavailable — check frontend/.env configuration."
      );
      setLoading(false);
      return;
    }

    const initializePersistence = async () => {
      try {
        await setPersistence(auth, browserLocalPersistence);
      } catch (error) {
        console.warn("[Auth] Could not set local persistence:", error);
      }
    };

    initializePersistence();

    let unsubscribeForeground = null;

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        const userData = buildUserData(user);
        setCurrentUser(userData);
        // Request token and permission on login/session load
        requestPermissionAndGetToken(userData);
        // Listen for foreground FCM messages
        if (typeof unsubscribeForeground === "function") {
          unsubscribeForeground();
        }
        unsubscribeForeground = listenForForegroundMessages();
      } else {
        setCurrentUser(null);
        if (typeof unsubscribeForeground === "function") {
          unsubscribeForeground();
          unsubscribeForeground = null;
        }
      }
      setLoading(false);
    });

    return () => {
      unsubscribe();
      if (typeof unsubscribeForeground === "function") {
        unsubscribeForeground();
      }
    };
  }, []);

  const signup = async (email, password, displayName) => {
    assertFirebaseReady();

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      await updateProfile(userCredential.user, { displayName });

      const updatedUser = {
        uid: userCredential.user.uid,
        displayName,
        email: userCredential.user.email,
        photoURL: `https://api.dicebear.com/7.x/initials/svg?seed=${displayName}`,
      };

      await createUserProfileDocument(updatedUser, "password");
      setCurrentUser(updatedUser);
      return updatedUser;
    } catch (error) {
      throw new Error(getFirebaseAuthErrorMessage(error), { cause: error });
    }
  };

  const signInWithGoogle = async () => {
    assertFirebaseReady();

    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const credential = await signInWithPopup(auth, provider);
      const loggedUser = buildUserData(credential.user);
      await createUserProfileDocument(loggedUser, "google");
      setCurrentUser(loggedUser);
      return loggedUser;
    } catch (error) {
      throw new Error(getFirebaseAuthErrorMessage(error), { cause: error });
    }
  };

  const login = async (email, password) => {
    assertFirebaseReady();

    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      const loggedUser = buildUserData(userCredential.user);
      await createUserProfileDocument(loggedUser, "password");
      setCurrentUser(loggedUser);
      return loggedUser;
    } catch (error) {
      throw new Error(getFirebaseAuthErrorMessage(error), { cause: error });
    }
  };

  const logout = async () => {
    assertFirebaseReady();
    await signOut(auth);
    setCurrentUser(null);
  };

  const resetPassword = async (email) => {
    assertFirebaseReady();

    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error) {
      throw new Error(getFirebaseAuthErrorMessage(error), { cause: error });
    }
  };

  const updateUserProfile = async (displayName, photoURL = null) => {
    if (!currentUser) throw new Error("No authenticated user.");
    assertFirebaseReady();

    if (!auth.currentUser) {
      throw new Error("No active Firebase user session.");
    }

    await updateProfile(auth.currentUser, { displayName, photoURL });

    const updatedUser = {
      ...currentUser,
      displayName,
      photoURL: photoURL || currentUser.photoURL,
    };

    await createUserProfileDocument(updatedUser);
    setCurrentUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        loading,
        signup,
        login,
        logout,
        resetPassword,
        updateUserProfile,
        signInWithGoogle,
        isFirebaseReady: isConfigValid && !!auth && !!db,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
