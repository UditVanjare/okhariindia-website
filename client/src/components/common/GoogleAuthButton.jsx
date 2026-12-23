import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { fetchGoogleConfig } from '../../api/auth.js';

const loadGoogleScript = () =>
  new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) {
      resolve(window.google);
      return;
    }

    const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.google), { once: true });
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Sign-In')), {
        once: true,
      });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(window.google);
    script.onerror = () => reject(new Error('Failed to load Google Sign-In'));
    document.head.appendChild(script);
  });

export const GoogleAuthButton = ({
  label = 'Continue with Google',
  onSuccess,
  onError,
  disabled = false,
}) => {
  const { loginWithGoogle } = useAuth();
  const [clientId, setClientId] = useState(import.meta.env.VITE_GOOGLE_CLIENT_ID || '');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (clientId) return;
    fetchGoogleConfig()
      .then((res) => {
        if (res?.data?.clientId) {
          setClientId(res.data.clientId);
        }
      })
      .catch(() => {});
  }, [clientId]);

  const handleClick = async () => {
    if (onError) onError('');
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
      if (!window.google?.accounts?.oauth2) {
        throw new Error('Google Sign-In SDK unavailable. Please allow accounts.google.com.');
      }

      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: resolvedClientId,
        scope: 'openid email profile',
        callback: async (tokenResponse) => {
          if (tokenResponse?.error || !tokenResponse?.access_token) {
            setLoading(false);
            if (onError && tokenResponse?.error !== 'access_denied') {
              onError('Google sign-in could not be completed. Please try again.');
            }
            return;
          }

          try {
            const res = await loginWithGoogle({ accessToken: tokenResponse.access_token });
            setLoading(false);
            if (onSuccess) onSuccess(res?.data);
          } catch (err) {
            setLoading(false);
            if (onError) onError(err.message || 'Google sign-in failed.');
          }
        },
        error_callback: () => {
          setLoading(false);
        },
      });

      tokenClient.requestAccessToken({ prompt: 'select_account' });
    } catch (err) {
      setLoading(false);
      if (onError) onError(err.message || 'Unable to start Google Sign-In.');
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
