import React, { createContext, useContext, useState, useEffect } from 'react';
import { firebaseBackend } from '../engine/firebase';

const AuthContext = createContext();
const STORAGE_KEY_USER = 'auramark_user_auth';
const STORAGE_KEY_SESSION = 'auramark_active_workspace_session';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_USER);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return null;
  });

  const [history, setHistory] = useState([]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const [isCloudSynced, setIsCloudSynced] = useState(true);

  // Load history from Firebase profile whenever active user changes
  useEffect(() => {
    async function loadUserHistory() {
      if (user && user.uid) {
        const items = await firebaseBackend.getProjects(user.uid);
        setHistory(items);
      } else {
        setHistory([]);
      }
    }
    loadUserHistory();
  }, [user]);

  // Persist logged-in user state
  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY_USER);
    }
  }, [user]);

  // Sign in with Google
  const signInWithGoogle = async () => {
    const googleUser = await firebaseBackend.signInWithGoogle();
    setUser(googleUser);
    setIsAuthModalOpen(false);
    setIsCloudSynced(true);

    const userHistory = await firebaseBackend.getProjects(googleUser.uid);
    setHistory(userHistory);
    return googleUser;
  };

  // Sign in with Email & Password
  const login = async (email, password) => {
    const loggedUser = await firebaseBackend.loginWithEmail(email, password);
    setUser(loggedUser);
    setIsAuthModalOpen(false);
    setIsCloudSynced(true);

    const userHistory = await firebaseBackend.getProjects(loggedUser.uid);
    setHistory(userHistory);
    return loggedUser;
  };

  // Sign up / Register with Email & Password
  const register = async (name, email, password) => {
    const newUser = await firebaseBackend.registerWithEmail(name, email, password);
    setUser(newUser);
    setIsAuthModalOpen(false);
    setIsCloudSynced(true);

    const userHistory = await firebaseBackend.getProjects(newUser.uid);
    setHistory(userHistory);
    return newUser;
  };

  // Logout cleanly and clear active workspace session
  const logout = async () => {
    await firebaseBackend.signOut();
    setUser(null);
    setHistory([]);
    sessionStorage.removeItem(STORAGE_KEY_SESSION);
    localStorage.removeItem(STORAGE_KEY_SESSION);
  };

  // Add work to Firebase Cloud Firestore & user profile
  const addProjectToHistory = async (project) => {
    const currentUserId = user ? user.uid : 'guest';
    const saved = await firebaseBackend.saveProject(
      {
        ...project,
        createdAt: new Date().toISOString(),
      },
      currentUserId
    );
    if (user) {
      setHistory((prev) => [saved, ...prev.filter((p) => p.id !== saved.id)]);
    }
    setIsCloudSynced(true);
  };

  const deleteHistoryItem = async (id) => {
    await firebaseBackend.deleteProject(id);
    setHistory((prev) => prev.filter((h) => h.id !== id));
  };

  const clearHistory = async () => {
    if (user) {
      await firebaseBackend.clearAllProjects(user.uid);
    }
    setHistory([]);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        history,
        isAuthModalOpen,
        setIsAuthModalOpen,
        isDashboardOpen,
        setIsDashboardOpen,
        isCloudSynced,
        signInWithGoogle,
        login,
        register,
        logout,
        addProjectToHistory,
        deleteHistoryItem,
        clearHistory,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
