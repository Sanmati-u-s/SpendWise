import { auth } from './firebase';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile,
    setPersistence,
    browserLocalPersistence,
    GoogleAuthProvider,
    signInWithPopup,
    signInWithRedirect,
    getRedirectResult
} from "firebase/auth";

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const registerUser = async (username, email, password) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(userCredential.user, { displayName: username });
    return userCredential;
};

export const updateUsername = async (user, newUsername) => {
    return updateProfile(user, { displayName: newUsername });
};

export const loginUser = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
};

/**
 * Sign in using Google Single Sign-On (OAuth 2.0 / OIDC).
 * Uses popup flow and falls back to full-page redirect if popups are blocked.
 */
export const loginWithGoogle = async () => {
    await setPersistence(auth, browserLocalPersistence);
    try {
        return await signInWithPopup(auth, googleProvider);
    } catch (error) {
        if (
            error.code === 'auth/popup-blocked' ||
            error.code === 'auth/operation-not-supported-in-this-environment'
        ) {
            return signInWithRedirect(auth, googleProvider);
        }
        throw error;
    }
};

export const logoutUser = () => {
    return signOut(auth);
};

export const initAuth = async (onUserChanged, onAuthError) => {
    try {
        await setPersistence(auth, browserLocalPersistence);
    } catch (error) {
        console.error("Error setting persistence:", error);
    }

    try {
        await getRedirectResult(auth);
    } catch (error) {
        console.error("Error completing SSO redirect:", error);
        if (onAuthError) onAuthError(error);
    }

    onAuthStateChanged(auth, onUserChanged);
};
