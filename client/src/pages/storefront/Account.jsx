import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { User, MapPin, Plus, Trash2, CheckCircle2, Package, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

export const Account = () => {
  const { user, addAddress, deleteAddress, logout } = useAuth();
  const [showAddForm, setShowAddForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    name: user?.name || '',
    phone: user?.phone || '',
    line1: '',
    line2: '',
    city: '',
    state: 'Madhya Pradesh',
    pincode: '',
    isDefault: false,
  });

  const handleAddAddress = async (e) => {
    e.preventDefault();
    await addAddress(addrForm);
    setShowAddForm(false);
    setAddrForm({
      label: 'Home',
      name: user?.name || '',
      phone: user?.phone || '',
      line1: '',
      line2: '',
      city: '',
      state: 'Madhya Pradesh',
      pincode: '',
      isDefault: false,
    });
  };

  return (
    <>
      <Helmet>
        <title>My Account & Addresses — OKHARIINDIA</title>
      </Helmet>

      <div className="bg-[#FAF6EE] border-b border-brand-subtle py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-brand-forest">
              Welcome, {user?.name}
            </h1>
            <p className="text-xs text-ink-secondary mt-0.5">{user?.email}</p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/account/orders"
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white border border-brand-subtle px-4 py-2 rounded-lg text-brand-forest hover:border-brand-forest transition-colors"
            >
              <Package className="w-4 h-4" />
              <span>Order History</span>
            </Link>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-700 bg-red-50 px-3 py-2 rounded-lg transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Profile Card */}
          <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-brand-subtle shadow-xs space-y-4">
            <div className="flex items-center gap-3 pb-4 border-b border-brand-subtle">
              <div className="w-12 h-12 rounded-full bg-brand-forest/10 text-brand-forest flex items-center justify-center font-bold text-lg">
                {user?.name?.[0] || 'U'}
              </div>
              <div>
                <strong className="block text-sm text-brand-forest font-bold">{user?.name}</strong>
                <span className="text-xs text-ink-secondary">{user?.role === 'admin' ? 'Administrator' : 'Valued Customer'}</span>
              </div>
            </div>

            <div className="space-y-2 text-xs text-ink-secondary">
              <div>
                <span className="block font-semibold text-ink-primary">Email:</span>
                <span>{user?.email}</span>
              </div>
              <div>
                <span className="block font-semibold text-ink-primary">Phone:</span>
                <span>{user?.phone || 'Not provided'}</span>
              </div>
            </div>
          </div>

          {/* Addresses Book */}
          <div className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-2xl border border-brand-subtle shadow-xs space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-brand-subtle">
              <div>
                <h3 className="font-serif text-lg font-bold text-brand-forest flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-brand-gold" />
                  <span>Saved Delivery Addresses</span>
                </h3>
                <p className="text-xs text-ink-secondary mt-0.5">
                  Manage your delivery destinations for rapid checkout.
                </p>
              </div>

              {!showAddForm && (
                <button
                  type="button"
                  onClick={() => setShowAddForm(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold bg-brand-forest text-brand-cream hover:bg-brand-forest-dark px-3.5 py-2 rounded-lg transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Address</span>
                </button>
              )}
            </div>

            {/* Add Address Form */}
            {showAddForm && (
              <form onSubmit={handleAddAddress} className="p-5 bg-brand-cream/40 rounded-xl border border-brand-subtle space-y-3">
                <span className="text-xs font-bold text-brand-forest block">Enter New Address</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-ink-primary mb-1">Recipient Name *</label>
                    <input
                      type="text"
                      required
                      value={addrForm.name}
                      onChange={(e) => setAddrForm({ ...addrForm, name: e.target.value })}
                      className="w-full p-2 text-xs rounded border border-brand-subtle"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-ink-primary mb-1">Contact Phone *</label>
                    <input
                      type="tel"
                      required
                      value={addrForm.phone}
                      onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                      className="w-full p-2 text-xs rounded border border-brand-subtle"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-ink-primary mb-1">House / Flat / Street *</label>
                  <input
                    type="text"
                    required
                    value={addrForm.line1}
                    onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })}
                    className="w-full p-2 text-xs rounded border border-brand-subtle"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-ink-primary mb-1">City *</label>
                    <input
                      type="text"
                      required
                      value={addrForm.city}
                      onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                      className="w-full p-2 text-xs rounded border border-brand-subtle"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-ink-primary mb-1">State *</label>
                    <input
                      type="text"
                      required
                      value={addrForm.state}
                      onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                      className="w-full p-2 text-xs rounded border border-brand-subtle"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-ink-primary mb-1">PIN Code *</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={addrForm.pincode}
                      onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })}
                      className="w-full p-2 text-xs rounded border border-brand-subtle"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <label className="flex items-center gap-2 text-xs text-ink-secondary cursor-pointer">
                    <input
                      type="checkbox"
                      checked={addrForm.isDefault}
                      onChange={(e) => setAddrForm({ ...addrForm, isDefault: e.target.checked })}
                    />
                    <span>Set as default address</span>
                  </label>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="text-xs px-3 py-1.5 rounded border border-brand-subtle"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="text-xs font-semibold px-4 py-1.5 rounded bg-brand-forest text-brand-cream"
                    >
                      Save Address
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Address List */}
            {user?.addresses?.length === 0 ? (
              <p className="text-xs text-ink-secondary py-4">No saved addresses yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {user?.addresses?.map((addr) => (
                  <div
                    key={addr._id}
                    className="p-4 rounded-xl border border-brand-subtle bg-white relative space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <strong className="text-xs font-bold text-brand-forest">
                        {addr.name}
                      </strong>
                      {addr.isDefault && (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-ink-secondary leading-relaxed">
                      {addr.line1}, {addr.line2 ? `${addr.line2}, ` : ''}{addr.city}, {addr.state} - {addr.pincode}
                    </p>
                    <p className="text-[11px] text-ink-secondary font-medium">
                      Phone: {addr.phone}
                    </p>

                    <div className="pt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => deleteAddress(addr._id)}
                        className="text-red-600 hover:text-red-700 p-1"
                        title="Delete address"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Account;

