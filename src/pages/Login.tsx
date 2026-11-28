import React, { useState, useEffect } from 'react';
import { auth } from '../services/firebase';
import { 
  signInWithPopup,
  signInWithRedirect, 
  GoogleAuthProvider, 
  OAuthProvider, 
  setPersistence, 
  browserLocalPersistence,
  browserSessionPersistence 
} from 'firebase/auth';
import { createUserProfile } from '../services/db';
import { cleanName } from '../utils/filter';
import { AlertTriangle, Shield, UserCheck, Loader2, Info } from 'lucide-react';
import { SLLogo } from '../components/SLLogo';
import { useAuth } from '../context/AuthContext';

export const Login: React.FC = () => {
  const { user, authError, clearAuthError, signInGuest } = useAuth();
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingProvider, setLoadingProvider] = useState<'google' | 'apple' | 'guest' | null>(null);
  const [statusText, setStatusText] = useState('');
  const [isInAppBrowser, setIsInAppBrowser] = useState(false);

  useEffect(() => {
    // Detect in-app browsers (Instagram, TikTok, FB, WeChat, etc.) that block Google OAuth
    const ua = navigator.userAgent || navigator.vendor || (window as any).opera || '';
    const inApp = /FBAN|FBAV|Instagram|TikTok|Line|Twitter|MicroMessenger|Snapchat|musical_ly/i.test(ua);
    setIsInAppBrowser(inApp);
  }, []);

  useEffect(() => {
    if (authError) {
      setError(authError);
    }
  }, [authError]);

  // If user is already authenticated or just authenticated, display fast entering screen
  if (user) {
    return (
      <div className="login-page">
        <div className="bg-grid"></div>
        <div className="bg-glow"></div>
        <div className="login-container" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
          <div className="login-logo" style={{ marginBottom: '1.5rem' }}>
            <SLLogo size={56} />
          </div>
          <Loader2 className="w-8 h-8 animate-spin text-[#00e5ff] mx-auto mb-4" />
          <h2 style={{ color: '#fff', fontFamily: 'var(--font-display)', letterSpacing: '2px', fontSize: '1.2rem', marginBottom: '0.5rem' }}>
            AWAKENING SYSTEM...
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            Welcome, Hunter. Preparing your dashboard.
          </p>
        </div>
      </div>
    );
  }

  const handleGoogleLogin = async () => {
    setError('');
    clearAuthError();
    setLoading(true);
    setLoadingProvider('google');
    setStatusText('Authenticating...');

    const provider = new GoogleAuthProvider();

    try {
      await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
    } catch (pErr) {
      console.warn("Could not set persistence:", pErr);
    }

    try {
      const result = await signInWithPopup(auth, provider);
      if (result?.user) {
        setStatusText('Welcome Hunter! Entering System...');
        createUserProfile(
          result.user.uid,
          cleanName(result.user.displayName || result.user.email?.split('@')[0] || 'Hunter'),
          result.user.email || '',
          result.user.photoURL || undefined
        ).catch(console.warn);
        return;
      }
    } catch (popupErr: any) {
      console.warn('Popup login failed, evaluating fallback:', popupErr);
      
      // If user closed the popup or duplicate request was cancelled, clean up gracefully
      if (
        popupErr.code === 'auth/popup-closed-by-user' || 
        popupErr.code === 'auth/cancelled-popup-request'
      ) {
        setLoading(false);
        setLoadingProvider(null);
        setStatusText('');
        return;
      }

      // If popup was blocked or inside a restrictive webview, use redirect fallback
      if (
        popupErr.code === 'auth/popup-blocked' ||
        isInAppBrowser ||
        (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
      ) {
        setStatusText('Redirecting to Google Sign-In...');
        try {
          sessionStorage.setItem('sl_auth_redirect', '1');
          await signInWithRedirect(auth, provider);
          return;
        } catch (redirectErr: any) {
          sessionStorage.removeItem('sl_auth_redirect');
          console.error('Redirect login failed:', redirectErr);
          if (redirectErr.code === 'auth/unauthorized-domain') {
            setError('Domain not authorized in Firebase Auth. Add your URL to Firebase Console > Authentication > Settings.');
          } else {
            setError(redirectErr.message || 'Login failed. Please try again.');
          }
        }
      } else {
        setError(popupErr.message || 'Login failed. Please try again.');
      }
    } finally {
      if (!auth.currentUser) {
        setLoading(false);
        setLoadingProvider(null);
        setStatusText('');
      }
    }
  };

  const handleAppleLogin = async () => {
    setError('');
    clearAuthError();
    setLoading(true);
    setLoadingProvider('apple');
    setStatusText('Authenticating...');

    const provider = new OAuthProvider('apple.com');

    try {
      await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
    } catch (pErr) {
      console.warn("Could not set persistence:", pErr);
    }

    try {
      const result = await signInWithPopup(auth, provider);
      if (result?.user) {
        setStatusText('Welcome Hunter! Entering System...');
        createUserProfile(
          result.user.uid,
          cleanName(result.user.displayName || result.user.email?.split('@')[0] || 'Hunter'),
          result.user.email || '',
          result.user.photoURL || undefined
        ).catch(console.warn);
        return;
      }
    } catch (popupErr: any) {
      if (
        popupErr.code === 'auth/popup-closed-by-user' || 
        popupErr.code === 'auth/cancelled-popup-request'
      ) {
        setLoading(false);
        setLoadingProvider(null);
        setStatusText('');
        return;
      }

      if (
        popupErr.code === 'auth/popup-blocked' ||
        isInAppBrowser ||
        (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
      ) {
        setStatusText('Redirecting to Apple Sign-In...');
        try {
          sessionStorage.setItem('sl_auth_redirect', '1');
          await signInWithRedirect(auth, provider);
          return;
        } catch (redirectErr: any) {
          sessionStorage.removeItem('sl_auth_redirect');
          console.error('Redirect failed:', redirectErr);
          setError(redirectErr.message || 'Login failed. Please try again.');
        }
      } else {
        setError(popupErr.message || 'Login failed. Please try again.');
      }
    } finally {
      if (!auth.currentUser) {
        setLoading(false);
        setLoadingProvider(null);
        setStatusText('');
      }
    }
  };

  const handleGuestLogin = async () => {
    setError('');
    clearAuthError();
    setLoading(true);
    setLoadingProvider('guest');
    setStatusText('Awakening Guest Profile...');

    try {
      await signInGuest();
      return;
    } catch (err: any) {
      console.error('Guest login failed:', err);
      setError(err.message || 'Guest login is currently unavailable. Please use Google sign-in.');
    } finally {
      if (!auth.currentUser) {
        setLoading(false);
        setLoadingProvider(null);
        setStatusText('');
      }
    }
  };

  return (
    <div className="login-page">
      {/* Background effects */}
      <div className="bg-grid"></div>
      <div className="bg-glow"></div>

      <div className="login-container">
        {/* Logo */}
        <div className="login-logo">
          <SLLogo size={48} />
        </div>

        <h1 className="login-title text-gradient">SOLO LEVELERS</h1>
        <p className="login-subtitle">Initialize Your Hunter Profile</p>

        {/* In-app browser warning banner */}
        {isInAppBrowser && (
          <div className="in-app-banner">
            <Info size={16} className="shrink-0" />
            <span>
              In-app browser detected. For best Google sign-in experience on phone, tap <strong>⋯</strong> and select <strong>Open in Safari</strong> or <strong>Chrome</strong>.
            </span>
          </div>
        )}

        {/* Error notification banner */}
        {error && (
          <div className="error-banner">
            <AlertTriangle size={16} className="shrink-0" />
            <div className="flex flex-col gap-1">
              <span>{error}</span>
              {error.includes('cancelled') && (
                <span style={{ fontSize: '0.75rem', opacity: 0.85 }}>
                  Tip: If popups are blocked by your phone, tap sign-in again to redirect.
                </span>
              )}
            </div>
          </div>
        )}

        {/* Status text */}
        {statusText && (
          <div className="status-banner">
            <Loader2 size={14} className="animate-spin shrink-0" />
            <span>{statusText}</span>
          </div>
        )}

        <div className="login-form">
          {/* Google Sign In */}
          <button 
            type="button"
            onClick={handleGoogleLogin} 
            className="w-full login-btn google-btn" 
            disabled={loading}
            aria-label="Sign in with Google"
          >
            {loadingProvider === 'google' ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
            )}
            <span>{loadingProvider === 'google' ? 'SIGNING IN...' : 'SIGN IN WITH GOOGLE'}</span>
          </button>
          
          {/* Apple Sign In */}
          <button 
            type="button"
            onClick={handleAppleLogin} 
            className="w-full login-btn apple-btn" 
            disabled={loading}
            aria-label="Sign in with Apple"
          >
            {loadingProvider === 'apple' ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
                <path d="M16.365 14.363c-.022-2.628 2.144-3.89 2.24-3.95-1.22-1.782-3.118-2.023-3.79-2.046-1.614-.162-3.15.952-3.97 9.52-.82.02-1.892-1.127-3.327-2.996-1.464-1.9-2.585-4.553-2.61-4.6-2.12 6.012 1.603 9.426 3.655 12.39 1.002 1.442 2.158 3.084 3.738 3.02 1.515-.06 2.095-.98 3.934-.98 1.837 0 2.378.98 3.956.96 1.62-.02 2.612-1.503 3.59-2.94 1.13-1.65 1.597-3.245 1.62-3.323-.035-.015-3.056-1.17-3.036-3.882zm-2.548-6.177c.837-1.01 1.402-2.422 1.248-3.834-1.213.05-2.695.81-3.555 1.847-.77.925-1.455 2.372-1.278 3.76 1.36.105 2.748-.755 3.585-1.773z" />
              </svg>
            )}
            <span>{loadingProvider === 'apple' ? 'SIGNING IN...' : 'SIGN IN WITH APPLE'}</span>
          </button>

          {/* Divider */}
          <div className="login-divider">
            <span>OR</span>
          </div>

          {/* Guest Hunter Login */}
          <button
            type="button"
            onClick={handleGuestLogin}
            className="w-full login-btn guest-btn"
            disabled={loading}
            aria-label="Continue as Guest Hunter"
          >
            {loadingProvider === 'guest' ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Shield size={18} className="shrink-0 text-cyan-400" />
            )}
            <span>{loadingProvider === 'guest' ? 'INITIALIZING...' : 'CONTINUE AS GUEST HUNTER'}</span>
          </button>

          {/* Remember me toggle */}
          <div className="remember-row">
            <input 
              type="checkbox" 
              id="rememberMe" 
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="remember-checkbox"
            />
            <label htmlFor="rememberMe" className="remember-label">
              Keep terminal session active (Remember me)
            </label>
          </div>
        </div>

        {/* Security / System Footer */}
        <div className="login-footer">
          <UserCheck size={12} />
          <span>Secured by Firebase Military-Grade Encryption</span>
        </div>
      </div>

      <style>{`
        .login-page {
          min-height: 100vh;
          min-height: 100dvh;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--bg-base, #050510);
          position: relative;
          overflow-y: auto;
          -webkit-overflow-scrolling: touch;
          padding: 2rem 1rem;
          box-sizing: border-box;
        }

        .bg-grid {
          position: fixed;
          inset: 0;
          background-image: 
            linear-gradient(rgba(123, 47, 255, 0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(123, 47, 255, 0.04) 1px, transparent 1px);
          background-size: 50px 50px;
          pointer-events: none;
        }

        .bg-glow {
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: min(600px, 90vw);
          height: min(600px, 90vw);
          background: radial-gradient(circle, rgba(123, 47, 255, 0.15) 0%, transparent 70%);
          pointer-events: none;
        }

        .login-container {
          position: relative;
          width: 100%;
          max-width: 480px;
          margin: auto;
          background: var(--bg-panel, #0b0b18);
          border: 1px solid var(--border, rgba(255, 255, 255, 0.1));
          border-radius: var(--radius-xl, 16px);
          padding: 2.75rem 2.25rem;
          text-align: center;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.6), 0 0 50px rgba(123, 47, 255, 0.15);
          animation: fadeInUp 0.4s ease-out;
          z-index: 10;
        }

        .login-container::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 2px;
          background: linear-gradient(90deg, transparent, var(--primary, #7b2fff), var(--secondary, #00e5ff), transparent);
          border-radius: var(--radius-xl, 16px) var(--radius-xl, 16px) 0 0;
        }

        .login-logo {
          width: 72px;
          height: 72px;
          border-radius: 50%;
          border: 2px solid var(--primary, #7b2fff);
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1.25rem;
          background: var(--bg-base, #050510);
          box-shadow: 0 0 30px rgba(123, 47, 255, 0.35);
          animation: pulseGlow 3s ease-in-out infinite;
        }

        .login-title {
          font-size: 1.85rem;
          font-weight: 900;
          letter-spacing: 4px;
          margin-bottom: 0.35rem;
          line-height: 1.2;
        }

        .login-subtitle {
          font-size: 0.82rem;
          color: var(--text-muted, #71718a);
          letter-spacing: 1px;
          margin-bottom: 1.75rem;
        }

        .in-app-banner {
          display: flex;
          align-items: flex-start;
          gap: 0.6rem;
          padding: 0.75rem 0.9rem;
          border-radius: var(--radius-sm, 8px);
          background: rgba(0, 229, 255, 0.08);
          border: 1px solid rgba(0, 229, 255, 0.25);
          color: #a5f3fc;
          font-size: 0.78rem;
          line-height: 1.4;
          margin-bottom: 1.25rem;
          text-align: left;
        }

        .error-banner {
          display: flex;
          align-items: flex-start;
          gap: 0.6rem;
          padding: 0.75rem 0.9rem;
          border-radius: var(--radius-sm, 8px);
          background: rgba(255, 51, 102, 0.1);
          border: 1px solid rgba(255, 51, 102, 0.35);
          color: #ff4d6d;
          font-size: 0.8rem;
          line-height: 1.4;
          margin-bottom: 1.25rem;
          text-align: left;
        }

        .status-banner {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.6rem;
          border-radius: var(--radius-sm, 8px);
          background: rgba(123, 47, 255, 0.1);
          border: 1px solid rgba(123, 47, 255, 0.3);
          color: var(--primary, #a855f7);
          font-size: 0.78rem;
          font-weight: 600;
          letter-spacing: 1px;
          margin-bottom: 1.25rem;
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
          text-align: left;
        }

        .login-btn {
          height: 48px;
          min-height: 48px;
          border-radius: var(--radius-sm, 8px);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          font-family: var(--font-display, sans-serif);
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 1.5px;
          cursor: pointer;
          touch-action: manipulation;
          user-select: none;
          -webkit-tap-highlight-color: transparent;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .login-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .login-btn:active:not(:disabled) {
          transform: scale(0.98);
        }

        .google-btn {
          background: #ffffff;
          color: #1f2937;
          border: 1px solid #e5e7eb;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }

        .google-btn:hover:not(:disabled) {
          background: #f9fafb;
          box-shadow: 0 4px 15px rgba(255, 255, 255, 0.15);
        }

        .apple-btn {
          background: #000000;
          color: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.15);
        }

        .apple-btn:hover:not(:disabled) {
          background: #111111;
          border-color: rgba(255, 255, 255, 0.3);
        }

        .guest-btn {
          background: rgba(0, 229, 255, 0.05);
          color: #e0f2fe;
          border: 1px solid rgba(0, 229, 255, 0.3);
        }

        .guest-btn:hover:not(:disabled) {
          background: rgba(0, 229, 255, 0.12);
          border-color: rgba(0, 229, 255, 0.5);
          box-shadow: 0 0 15px rgba(0, 229, 255, 0.2);
        }

        .login-divider {
          display: flex;
          align-items: center;
          text-align: center;
          margin: 0.5rem 0;
          color: var(--text-muted, #555570);
          font-size: 0.7rem;
          font-family: var(--font-display, sans-serif);
          letter-spacing: 2px;
        }

        .login-divider::before,
        .login-divider::after {
          content: '';
          flex: 1;
          border-bottom: 1px solid var(--border, rgba(255, 255, 255, 0.08));
        }

        .login-divider span {
          padding: 0 0.75rem;
        }

        .remember-row {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          justify-content: center;
          margin-top: 0.75rem;
          padding: 0.25rem 0;
        }

        .remember-checkbox {
          accent-color: var(--primary, #7b2fff);
          width: 18px;
          height: 18px;
          cursor: pointer;
          touch-action: manipulation;
        }

        .remember-label {
          color: var(--text-secondary, #94a3b8);
          font-size: 0.8rem;
          cursor: pointer;
          user-select: none;
          touch-action: manipulation;
        }

        .login-footer {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.4rem;
          margin-top: 1.75rem;
          padding-top: 1.25rem;
          border-top: 1px solid var(--border, rgba(255, 255, 255, 0.06));
          color: var(--text-muted, #555570);
          font-size: 0.68rem;
          letter-spacing: 0.5px;
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 480px) {
          .login-page {
            padding: 1.5rem 0.85rem;
            align-items: flex-start;
          }
          .login-container {
            padding: 1.75rem 1.25rem;
            border-radius: var(--radius-lg, 12px);
            box-shadow: 0 4px 25px rgba(0, 0, 0, 0.5);
          }
          .login-title {
            font-size: 1.55rem !important;
            letter-spacing: 3px !important;
          }
          .login-subtitle {
            font-size: 0.76rem;
            margin-bottom: 1.25rem;
          }
          .login-btn {
            height: 46px;
            min-height: 46px;
            font-size: 0.72rem;
            letter-spacing: 1px;
          }
        }
      `}</style>
    </div>
  );
};
