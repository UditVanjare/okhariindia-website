import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Lock, Mail, ArrowRight, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

export const Login = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const res = await login({ email, password });
      if (res?.success) {
        if (res.data?.role === 'admin' && redirect === '/') {
          navigate('/admin');
        } else if (res.data?.role !== 'admin' && redirect.startsWith('/admin')) {
          navigate('/account');
        } else {
          navigate(redirect);
        }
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
        <title>Customer Login — OKHARIINDIA</title>
      </Helmet>

      <div className="min-h-[75vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full bg-white p-8 sm:p-10 rounded-2xl border border-brand-subtle shadow-md space-y-6">
          <div className="text-center space-y-1">
            <span className="font-serif text-2xl font-bold text-brand-forest">
              OKHARI<span className="text-brand-gold">INDIA</span>
            </span>
            <h2 className="font-serif text-xl font-bold text-ink-primary pt-2">
              Sign In to Your Account
            </h2>
            <p className="text-xs text-ink-secondary">
              Access your order tracking, address book, and harvest history.
            </p>
          </div>

          {errorMsg && (
            <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg border border-red-200">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-ink-primary mb-1">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="aditi@example.com"
                  className="w-full pl-9 pr-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none"
                />
                <Mail className="w-4 h-4 text-ink-secondary absolute left-3 top-3 pointer-events-none" />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-semibold text-ink-primary">
                  Password
                </label>
              </div>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none"
                />
                <Lock className="w-4 h-4 text-ink-secondary absolute left-3 top-3 pointer-events-none" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-forest hover:bg-brand-forest-dark text-brand-cream text-xs font-semibold py-3 px-4 rounded-lg flex items-center justify-center space-x-2 transition-all shadow-md active:scale-98 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Credentials Tip */}
          <div className="bg-[#FAF6EE] p-3.5 rounded-xl border border-brand-subtle text-[11px] text-ink-secondary space-y-1">
            <span className="font-bold text-brand-forest block">Demo Accounts:</span>
            <div className="flex justify-between">
              <span>Admin: <code>admin@okhariindia.com</code></span>
              <button
                type="button"
                onClick={() => {
                  setEmail('admin@okhariindia.com');
                  setPassword('Admin@Okhari2026');
                }}
                className="text-brand-gold hover:underline font-semibold"
              >
                Fill Admin
              </button>
            </div>
            <div className="flex justify-between">
              <span>Customer: <code>aditi@example.com</code></span>
              <button
                type="button"
                onClick={() => {
                  setEmail('aditi@example.com');
                  setPassword('Password123');
                }}
                className="text-brand-gold hover:underline font-semibold"
              >
                Fill Customer
              </button>
            </div>
          </div>

          <div className="text-center text-xs text-ink-secondary pt-2 border-t border-brand-subtle">
            Don&apos;t have an account?{' '}
            <Link
              to={`/register?redirect=${encodeURIComponent(redirect)}`}
              className="text-brand-gold hover:underline font-semibold"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;

