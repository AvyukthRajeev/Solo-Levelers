/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { auth } from '../services/firebase';
import { 
  onAuthStateChanged, 
  signOut as firebaseSignOut, 
  sendPasswordResetEmail, 
  getRedirectResult,
  signInAnonymously
} from 'firebase/auth';
import type { User } from 'firebase/auth';
import { createUserProfile } from '../services/db';
import { cleanName } from '../utils/filter';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signInGuest: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  authError: null,
  clearAuthError: () => {},
  logout: async () => {},
  resetPassword: async () => {},
  signInGuest: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  useEffect(() => {
    let isMounted = true;

    // Safety timeout: If Firebase auth takes more than 2.5 seconds to initialize,
    // unblock the UI so the user isn't stuck on an infinite loading spinner.
    const safetyTimer = setTimeout(() => {
      if (isMounted) {
        setLoading(false);
      }
    }, 2500);

    // 1. Subscribe to auth state changes immediately so cached/restored sessions boot without delay
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (!isMounted) return;
      clearTimeout(safetyTimer);
      
      setUser(firebaseUser);
      setLoading(false);

      if (firebaseUser) {
        // Background check (deduplicated & cached in db service)
        createUserProfile(
          firebaseUser.uid,
          cleanName(firebaseUser.displayName || (firebaseUser.isAnonymous ? 'Guest Hunter' : firebaseUser.email?.split('@')[0]) || 'Hunter'),
          firebaseUser.email || '',
          firebaseUser.photoURL || undefined
        ).catch((e) => {
          console.warn("Could not ensure profile on auth change:", e);
        });
      }
    });

    // 2. Only check redirect results if a redirect sign-in was explicitly initiated by this app
    const hasPendingRedirect = sessionStorage.getItem('sl_auth_redirect') === '1';
    if (hasPendingRedirect) {
      sessionStorage.removeItem('sl_auth_redirect');
      getRedirectResult(auth)
        .then((credential) => {
          if (!isMounted) return;
          clearTimeout(safetyTimer);
          if (credential?.user) {
            setUser(credential.user);
            createUserProfile(
              credential.user.uid,
              cleanName(credential.user.displayName || credential.user.email?.split('@')[0] || 'Hunter'),
              credential.user.email || '',
              credential.user.photoURL || undefined
            ).catch((e) => {
              console.warn("Could not create profile from redirect:", e);
            });
          }
        })
        .catch((err: any) => {
          console.error("Redirect sign-in error:", err);
          if (isMounted) {
            if (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request') {
              // User cancelled, ignore
            } else if (err.code === 'auth/unauthorized-domain') {
              setAuthError('This domain is not authorized in Firebase Auth. Add your domain to Firebase Console > Auth > Settings.');
            } else {
              setAuthError(err.message || 'Redirect sign-in failed. Please try again.');
            }
          }
        })
        .finally(() => {
          if (isMounted) {
            setLoading(false);
          }
        });
    }

    return () => {
      isMounted = false;
      clearTimeout(safetyTimer);
      unsubscribe();
    };
  }, []);

  const logout = async () => {
    try {
      await firebaseSignOut(auth);
      setUser(null);
    } catch (error) {
      console.error("Error signing out", error);
    }
  };

  const resetPassword = async (email: string) => {
    return sendPasswordResetEmail(auth, email);
  };

  const signInGuest = async () => {
    setAuthError(null);
    try {
      const cred = await signInAnonymously(auth);
      if (cred.user) {
        setUser(cred.user);
        createUserProfile(
          cred.user.uid,
          'Guest Hunter',
          '',
          undefined
        ).catch(console.error);
      }
    } catch (err: any) {
      console.error("Guest login error:", err);
      if (err.code === 'auth/operation-not-allowed' || err.code === 'auth/admin-restricted-operation') {
        throw new Error('Guest access is currently disabled in Firebase Console. Please sign in with Google.');
      }
      throw err;
    }
  };

  if (loading) {
    return (
      <div style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-base, #0a0a0f)',
        gap: '1rem',
        padding: '1rem'
      }}>
        <div style={{
          width: '48px',
          height: '48px',
          border: '3px solid rgba(123,47,255,0.2)',
          borderTop: '3px solid #7b2fff',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }} />
        <span style={{
          fontFamily: 'var(--font-display, sans-serif)',
          fontSize: '0.75rem',
          letterSpacing: '2px',
          color: 'var(--text-muted, #888)'
        }}>
          SYNCING SYSTEM...
        </span>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, loading, authError, clearAuthError, logout, resetPassword, signInGuest }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
