import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { fetchGoogleConfig } from '../../api/auth.js';

const GSI_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';
let googleScriptPromise = null;

const loadGoogleScript = () => {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Google Sign-In is only available in the browser.'));
  }

  if (window.google?.accounts?.oauth2) {
    return Promise.resolve(window.google);
  }

  if (googleScriptPromise) {
    return googleScriptPromise;
  }

  googleScriptPromise = new Promise((resolve, reject) => {
    let settled = false;
    let pollId = null;
    let timeoutId = null;

    const cleanup = () => {
      if (pollId) clearInterval(pollId);
      if (timeoutId) clearTimeout(timeoutId);
    };

    const finishSuccess = () => {
      if (settled) return;
      if (window.google?.accounts?.oauth2) {
        settled = true;
        cleanup();
        resolve(window.google);
      }
    };

    const finishError = (message, staleScriptEl) => {
      if (settled) return;
      settled = true;
      cleanup();
      googleScriptPromise = null;
      if (staleScriptEl && staleScriptEl.parentNode) {
        staleScriptEl.parentNode.removeChild(staleScriptEl);
      }
      reject(new Error(message));
    };

    let script = document.querySelector(`script[src="${GSI_SCRIPT_SRC}"]`);

    // Poll briefly in case an existing <script> tag already fired 'load' before listener attachment
    pollId = setInterval(() => {
      if (window.google?.accounts?.oauth2) {
        finishSuccess();
      }
    }, 50);

    timeoutId = setTimeout(() => {
      finishError('Google Sign-In timed out while loading. Please check your connection and try again.', script);
    }, 8000);

    if (script) {
      script.addEventListener('load', finishSuccess, { once: true });
      script.addEventListener(
        'error',
        () => finishError('Failed to load Google Sign-In. Please allow accounts.google.com.', script),
        { once: true }
      );
      return;
    }

    script = document.createElement('script');
    script.src = GSI_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.addEventListener('load', finishSuccess, { once: true });
    script.addEventListener(
      'error',
      () => finishError('Failed to load Google Sign-In. Please allow accounts.google.com.', script),
      { once: true }
    );
    document.head.appendChild(script);
  });

  return googleScriptPromise;
};

export const GoogleAuthButton = ({
  label = 'Continue with Google',
  onSuccess,
  onError,
  disabled = false,
}) => {
  const { loginWithGoogle } = useAuth();
  const [clientId, setClientId] = useState(import.meta.env.VITE_GOOGLE_CLIENT_ID || '');
  const [loading, setLoading] = useState(false);

  const tokenClientRef = useRef(null);
  const tokenClientIdRef = useRef('');
  const onSuccessRef = useRef(onSuccess);
  const onErrorRef = useRef(onError);
  const loginWithGoogleRef = useRef(loginWithGoogle);

  onSuccessRef.current = onSuccess;
  onErrorRef.current = onError;
  loginWithGoogleRef.current = loginWithGoogle;

  const getOrCreateTokenClient = useCallback((resolvedClientId) => {
    if (!resolvedClientId || !window.google?.accounts?.oauth2) {
      return null;
    }

    if (tokenClientRef.current && tokenClientIdRef.current === resolvedClientId) {
      return tokenClientRef.current;
    }

    tokenClientRef.current = window.google.accounts.oauth2.initTokenClient({
      client_id: resolvedClientId,
      scope: 'openid email profile',
      callback: async (tokenResponse) => {
        if (tokenResponse?.error || !tokenResponse?.access_token) {
          setLoading(false);
          if (tokenResponse?.error !== 'access_denied') {
            onErrorRef.current?.('Google sign-in could not be completed. Please try again.');
          }
          return;
        }

        try {
          const res = await loginWithGoogleRef.current({ accessToken: tokenResponse.access_token });
          setLoading(false);
          onSuccessRef.current?.(res?.data);
        } catch (err) {
          setLoading(false);
          onErrorRef.current?.(err.message || 'Google sign-in failed.');
        }
      },
      error_callback: (err) => {
        setLoading(false);
        if (err?.type === 'popup_closed') {
          return;
        }
        if (err?.type === 'popup_failed_to_open') {
          onErrorRef.current?.(
            'Google sign-in popup was blocked by your browser. Please allow popups for this site and try again.'
          );
          return;
        }
        onErrorRef.current?.(err?.message || 'Unable to open Google Sign-In. Please try again.');
      },
    });
    tokenClientIdRef.current = resolvedClientId;
    return tokenClientRef.current;
  }, []);

  // Preload Google Identity Services SDK + backend Google Client ID immediately on mount
  // so clicking the button triggers requestAccessToken() synchronously within the user gesture.
  useEffect(() => {
    let cancelled = false;

    const preload = async () => {
      const scriptPromise = loadGoogleScript().catch(() => null);
      let resolvedClientId = clientId;

      if (!resolvedClientId) {
        const res = await fetchGoogleConfig().catch(() => null);
        resolvedClientId = res?.data?.clientId || '';
        if (!cancelled && resolvedClientId) {
          setClientId(resolvedClientId);
        }
      }

      await scriptPromise;
      if (!cancelled && resolvedClientId && window.google?.accounts?.oauth2) {
        getOrCreateTokenClient(resolvedClientId);
      }
    };

    preload();

    return () => {
      cancelled = true;
    };
  }, [clientId, getOrCreateTokenClient]);

  const handleClick = async () => {
    onErrorRef.current?.('');

    // Fast synchronous path: preserves browser user-activation so OAuth popup is never blocked.
    if (clientId && window.google?.accounts?.oauth2) {
      const syncClient = getOrCreateTokenClient(clientId);
      if (syncClient) {
        setLoading(true);
        try {
          syncClient.requestAccessToken({ prompt: 'select_account' });
        } catch (err) {
          setLoading(false);
          onErrorRef.current?.(err.message || 'Unable to start Google Sign-In.');
        }
        return;
      }
    }

    // Async fallback if user clicked before mount preload completed
    setLoading(true);
    try {
      let resolvedClientId = clientId;
      if (!resolvedClientId) {
        const res = await fetchGoogleConfig().catch(() => null);
        resolvedClientId = res?.data?.clientId || '';
        if (resolvedClientId) setClientId(resolvedClientId);
      }

      if (!resolvedClientId) {
        throw new Error(
          'Google Sign-In is not configured yet. Please set GOOGLE_CLIENT_ID in server/.env (and VITE_GOOGLE_CLIENT_ID in client/.env).'
        );
      }

      await loadGoogleScript();
      const tokenClient = getOrCreateTokenClient(resolvedClientId);
      if (!tokenClient) {
        throw new Error('Google Sign-In SDK unavailable. Please allow accounts.google.com.');
      }

      tokenClient.requestAccessToken({ prompt: 'select_account' });
    } catch (err) {
      setLoading(false);
      onErrorRef.current?.(err.message || 'Unable to start Google Sign-In.');
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled || loading}
      className="w-full min-h-[44px] bg-white hover:bg-gray-50 text-ink-primary border border-brand-subtle hover:border-gray-300 text-xs sm:text-sm font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2.5 transition-all shadow-2xs cursor-pointer disabled:opacity-50"
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin text-brand-forest" />
      ) : (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
          />
        </svg>
      )}
      <span>{loading ? 'Connecting with Google...' : label}</span>
    </button>
  );
};

export default GoogleAuthButton;
