import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Loader2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import AuthSplitLayout from '../../components/common/AuthSplitLayout.jsx';
import GoogleAuthButton from '../../components/common/GoogleAuthButton.jsx';

export const Login = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const navigateAfterAuth = (userData) => {
    if (userData?.role === 'admin' && redirect === '/') {
      navigate('/admin');
    } else if (userData?.role !== 'admin' && redirect.startsWith('/admin')) {
      navigate('/account');
    } else {
      navigate(redirect);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const res = await login({ email, password });
      if (res?.success) {
        navigateAfterAuth(res.data);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Login failed. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Login — OKHARIINDIA</title>
      </Helmet>

      <AuthSplitLayout
        panelHeading="Welcome back to your pure harvest circle"
        panelSubtitle="Sign in to track active spice deliveries, manage saved addresses, and reorder your favourites."
        formTitle="Sign in to your account"
      >
        {errorMsg && (
          <div
            role="alert"
            aria-live="assertive"
            className="p-3 bg-red-50 text-red-700 text-xs rounded-md border border-red-200"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-medium text-ink-secondary mb-1.5"
            >
              Email Address <span aria-hidden="true" className="text-red-600">*</span>
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              required
              autoComplete="username"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="next"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm rounded-md border border-gray-300 bg-white text-ink-primary focus:border-brand-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-forest transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-medium text-ink-secondary mb-1.5"
            >
              Password <span aria-hidden="true" className="text-red-600">*</span>
            </label>
            <div className="relative flex items-center">
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                enterKeyHint="done"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full min-h-[44px] pl-3.5 pr-10 py-2.5 text-base sm:text-sm rounded-md border border-gray-300 bg-white text-ink-primary focus:border-brand-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-forest transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-pressed={showPassword}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2 p-1.5 text-ink-secondary hover:text-brand-forest rounded cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="pt-2 flex justify-center">
            <button
              type="submit"
              disabled={loading}
              className="min-w-[160px] min-h-[44px] bg-brand-forest hover:bg-brand-forest-dark text-white text-xs font-bold uppercase tracking-wider px-8 py-3 rounded-md transition-all shadow-sm cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Login'}
            </button>
          </div>
        </form>

        <div className="relative flex items-center justify-center">
          <div className="border-t border-gray-200 w-full" />
          <span className="bg-white px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
            or
          </span>
          <div className="border-t border-gray-200 w-full" />
        </div>

        <GoogleAuthButton
          label="Continue with Google"
          disabled={loading}
          onError={setErrorMsg}
          onSuccess={(userData) => navigateAfterAuth(userData)}
        />

        <p className="text-xs sm:text-sm text-center text-ink-primary pt-1">
          New to OKHARIINDIA?{' '}
          <Link
            to={`/register?redirect=${encodeURIComponent(redirect)}`}
            className="text-brand-forest font-semibold hover:text-brand-gold underline"
          >
            Sign Up
          </Link>
        </p>
      </AuthSplitLayout>
    </>
  );
};

export default Login;
