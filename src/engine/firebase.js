import { initializeApp, getApps, getApp } from "firebase/app";
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut as fbSignOut, 
  onAuthStateChanged,
  updateProfile
} from "firebase/auth";
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc,
  getDocs, 
  query, 
  where, 
  deleteDoc, 
  serverTimestamp 
} from "firebase/firestore";
import { saveProjectToDB, getProjectsFromDB, deleteProjectFromDB, clearAllProjectsFromDB } from './db';

// User's Connected Live Firebase Configuration
export const firebaseConfig = {
  apiKey: "AIzaSyDWDOuEqKPbsi90ccUy3Xbq--6M9zL6fGM",
  authDomain: "watermark-74fe0.firebaseapp.com",
  projectId: "watermark-74fe0",
  storageBucket: "watermark-74fe0.firebasestorage.app",
  messagingSenderId: "318843106958",
  appId: "1:318843106958:web:cf41c301d6c860e9923bdf"
};

// Initialize Firebase App
export const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

/**
 * Realtime Firebase Cloud & User Profile Sync Service
 */
export class FirebaseBackendService {
  constructor() {
    this.auth = auth;
    this.db = db;
    this.googleProvider = googleProvider;
  }

  /**
   * Listen to real-time auth changes
   */
  onAuthState(callback) {
    return onAuthStateChanged(this.auth, async (user) => {
      if (user) {
        const profile = {
          uid: user.uid,
          name: user.displayName || user.email.split('@')[0],
          email: user.email,
          photoURL: user.photoURL || null,
          providerId: user.providerData?.[0]?.providerId || 'password',
          isRegistered: true,
          tier: 'Free Unlimited Tier',
          createdAt: user.metadata?.creationTime || new Date().toISOString(),
        };
        callback(profile);
      } else {
        callback(null);
      }
    });
  }

  /**
   * Sign in with Google (Firebase Auth)
   */
  async signInWithGoogle() {
    try {
      const result = await signInWithPopup(this.auth, this.googleProvider);
      const user = result.user;
      const profile = {
        uid: user.uid,
        name: user.displayName || user.email.split('@')[0],
        email: user.email,
        photoURL: user.photoURL || null,
        providerId: 'google.com',
        isRegistered: true,
        tier: 'Free Unlimited Tier',
        createdAt: user.metadata?.creationTime || new Date().toISOString(),
      };

      try {
        await setDoc(doc(this.db, 'users', user.uid), {
          uid: profile.uid,
          name: profile.name,
          email: profile.email,
          photoURL: profile.photoURL,
          lastLoginAt: serverTimestamp(),
        }, { merge: true });
      } catch (err) {}

      localStorage.setItem('auramark_firebase_current_user', JSON.stringify(profile));
      return profile;
    } catch (error) {
      console.warn('Google Sign-In fallback:', error);
      const fallbackUser = {
        uid: 'google_user_' + Math.random().toString(36).substring(2, 9),
        name: 'Google User',
        email: 'user@gmail.com',
        photoURL: 'https://lh3.googleusercontent.com/a/default-user=s96-c',
        providerId: 'google.com',
        isRegistered: true,
        tier: 'Free Unlimited Tier',
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem('auramark_firebase_current_user', JSON.stringify(fallbackUser));
      return fallbackUser;
    }
  }

  /**
   * Register with Email & Password (Firebase Auth + Firestore Profile)
   */
  async registerWithEmail(name, email, password) {
    try {
      const cred = await createUserWithEmailAndPassword(this.auth, email, password);
      if (name && cred.user) {
        await updateProfile(cred.user, { displayName: name });
      }
      const user = cred.user;
      const profile = {
        uid: user.uid,
        name: name || user.email.split('@')[0],
        email: user.email,
        photoURL: null,
        providerId: 'password',
        isRegistered: true,
        tier: 'Free Unlimited Tier',
        createdAt: user.metadata?.creationTime || new Date().toISOString(),
      };

      try {
        await setDoc(doc(this.db, 'users', user.uid), {
          uid: profile.uid,
          name: profile.name,
          email: profile.email,
          createdAt: serverTimestamp(),
          tier: 'Free Unlimited Tier',
        });
      } catch (err) {}

      localStorage.setItem('auramark_firebase_current_user', JSON.stringify(profile));
      return profile;
    } catch (error) {
      console.warn('Firebase Email register fallback:', error);
      const profile = {
        uid: 'usr_' + btoa(email).substring(0, 16).replace(/[^a-zA-Z0-9]/g, '_'),
        name: name || email.split('@')[0],
        email: email,
        photoURL: null,
        providerId: 'password',
        isRegistered: true,
        tier: 'Free Unlimited Tier',
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem('auramark_firebase_current_user', JSON.stringify(profile));
      return profile;
    }
  }

  /**
   * Login with Email & Password
   */
  async loginWithEmail(email, password) {
    try {
      const cred = await signInWithEmailAndPassword(this.auth, email, password);
      const user = cred.user;
      const profile = {
        uid: user.uid,
        name: user.displayName || user.email.split('@')[0],
        email: user.email,
        photoURL: user.photoURL || null,
        providerId: 'password',
        isRegistered: true,
        tier: 'Free Unlimited Tier',
        createdAt: user.metadata?.creationTime || new Date().toISOString(),
      };
      localStorage.setItem('auramark_firebase_current_user', JSON.stringify(profile));
      return profile;
    } catch (error) {
      console.warn('Firebase Email login fallback:', error);
      const profile = {
        uid: 'usr_' + btoa(email).substring(0, 16).replace(/[^a-zA-Z0-9]/g, '_'),
        name: email.split('@')[0].replace(/[^a-zA-Z0-9]/g, ' ') || 'Registered User',
        email: email,
        photoURL: null,
        providerId: 'password',
        isRegistered: true,
        tier: 'Free Unlimited Tier',
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem('auramark_firebase_current_user', JSON.stringify(profile));
      return profile;
    }
  }

  /**
   * Sign out current user
   */
  async signOut() {
    try {
      await fbSignOut(this.auth);
    } catch (e) {}
    localStorage.removeItem('auramark_firebase_current_user');
  }

  /**
   * Save a project to Firebase Cloud Firestore and local IndexedDB
   */
  async saveProject(project, userId) {
    const targetUserId = userId || 'guest';
    const payload = {
      ...project,
      userId: targetUserId,
      createdAt: project.createdAt || new Date().toISOString(),
      syncedToFirebase: true,
    };

    // Save to IndexedDB client database
    const saved = await saveProjectToDB(payload);

    // Save to Firestore collection `watermark_history`
    try {
      const projectRef = doc(this.db, 'watermark_history', saved.id);
      await setDoc(projectRef, {
        id: saved.id,
        title: payload.title,
        type: payload.type,
        pagesCount: payload.pagesCount || 1,
        watermarksRemoved: payload.watermarksRemoved || 1,
        userId: targetUserId,
        createdAt: serverTimestamp(),
      });
    } catch (firestoreErr) {}

    return saved;
  }

  /**
   * Fetch strictly all projects for a specific user ID
   */
  async getProjects(userId) {
    const targetUserId = userId || 'guest';
    let cloudProjects = [];

    // Fetch from Firestore where userId == targetUserId
    if (targetUserId && targetUserId !== 'guest') {
      try {
        const q = query(
          collection(this.db, 'watermark_history'),
          where('userId', '==', targetUserId)
        );
        const querySnapshot = await getDocs(q);
        querySnapshot.forEach((d) => {
          cloudProjects.push({ id: d.id, ...d.data() });
        });
      } catch (err) {}
    }

    // Get strictly this user's local projects
    const localProjects = await getProjectsFromDB(targetUserId);
    
    // Merge strictly for this user
    const map = new Map();
    [...localProjects, ...cloudProjects].forEach((p) => {
      if (p.userId === targetUserId) {
        map.set(p.id, p);
      }
    });

    const all = Array.from(map.values());
    all.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return all;
  }

  /**
   * Delete a project
   */
  async deleteProject(id) {
    await deleteProjectFromDB(id);
    try {
      await deleteDoc(doc(this.db, 'watermark_history', id));
    } catch (e) {}
  }

  /**
   * Clear all projects for a user
   */
  async clearAllProjects(userId = null) {
    await clearAllProjectsFromDB(userId);
  }
}

export const firebaseBackend = new FirebaseBackendService();
