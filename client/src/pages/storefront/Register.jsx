import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Loader2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import AuthSplitLayout from '../../components/common/AuthSplitLayout.jsx';
import GoogleAuthButton from '../../components/common/GoogleAuthButton.jsx';

export const Register = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const { register } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password.length < 8) {
      setErrorMsg('Password must be at least 8 characters.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const res = await register(formData);
      if (res?.success) {
        navigate(redirect);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Create new account — OKHARIINDIA</title>
      </Helmet>

      <AuthSplitLayout
        panelHeading="Pure harvests for your kitchen, delivered fresh"
        panelSubtitle="Join OKHARIINDIA to enjoy stone-ground spices from Betul, saved addresses, and instant checkout."
        formTitle="Create new account"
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
              htmlFor="register-name"
              className="block text-xs font-medium text-ink-secondary mb-1.5"
            >
              Name <span aria-hidden="true" className="text-red-600">*</span>
            </label>
            <input
              id="register-name"
              name="name"
              type="text"
              required
              minLength={2}
              autoComplete="name"
              enterKeyHint="next"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm rounded-md border border-gray-300 bg-white text-ink-primary focus:border-brand-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-forest transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="block text-xs font-medium text-ink-secondary mb-1.5"
            >
              Email Address <span aria-hidden="true" className="text-red-600">*</span>
            </label>
            <input
              id="register-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="next"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm rounded-md border border-gray-300 bg-white text-ink-primary focus:border-brand-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-forest transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="register-phone"
              className="block text-xs font-medium text-ink-secondary mb-1.5"
            >
              Mobile Number <span className="text-[11px] opacity-75">(Optional)</span>
            </label>
            <input
              id="register-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              enterKeyHint="next"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm rounded-md border border-gray-300 bg-white text-ink-primary focus:border-brand-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-forest transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="block text-xs font-medium text-ink-secondary mb-1.5"
            >
              Password <span className="text-[11px] opacity-75">(Min. 8 chars)</span>{' '}
              <span aria-hidden="true" className="text-red-600">*</span>
            </label>
            <div className="relative flex items-center">
              <input
                id="register-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete="new-password"
                enterKeyHint="done"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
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
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sign Up'}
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
          onSuccess={() => navigate(redirect)}
        />

        <p className="text-[11px] text-center text-ink-secondary leading-relaxed">
          By registering, you agree to the{' '}
          <Link to="/policies/terms" className="text-brand-forest font-semibold underline">
            Terms and Conditions
          </Link>
        </p>

        <p className="text-xs sm:text-sm text-center text-ink-primary">
          Already registered?{' '}
          <Link
            to={`/login?redirect=${encodeURIComponent(redirect)}`}
            className="text-brand-forest font-semibold hover:text-brand-gold underline"
          >
            Login
          </Link>
        </p>
      </AuthSplitLayout>
    </>
  );
};

export default Register;
