import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Check,
  ShieldCheck,
  Truck,
  CreditCard,
  Banknote,
  CheckCircle2,
  PackageCheck,
  ArrowRight,
  Loader2,
} from 'lucide-react';

import { useCart } from '../../context/CartContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { checkoutOrder, verifyPayment } from '../../api/orders.js';
import { formatCurrency } from '../../utils/formatCurrency.js';

export const Checkout = () => {
  const navigate = useNavigate();
  const { items, subtotalPaise, deliveryChargePaise, totalPaise, isFreeDelivery, clearCart } =
    useCart();
  const { user, isAuthenticated } = useAuth();

  // 3 Steps: 1: Shipping, 2: Payment, 3: Confirmation
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  // Shipping Form State
  const defaultAddr = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0];
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    line1: defaultAddr?.line1 || '',
    line2: defaultAddr?.line2 || '',
    city: defaultAddr?.city || '',
    state: defaultAddr?.state || 'Delhi',
    pincode: defaultAddr?.pincode || '',
  });

  const [paymentMethod, setPaymentMethod] = useState('razorpay');

  const statesOfIndia = [
    'Andhra Pradesh',
    'Assam',
    'Bihar',
    'Chandigarh',
    'Chhattisgarh',
    'Delhi',
    'Goa',
    'Gujarat',
    'Haryana',
    'Himachal Pradesh',
    'Jammu and Kashmir',
    'Jharkhand',
    'Karnataka',
    'Kerala',
    'Madhya Pradesh',
    'Maharashtra',
    'Odisha',
    'Punjab',
    'Rajasthan',
    'Tamil Nadu',
    'Telangana',
    'Uttar Pradesh',
    'Uttarakhand',
    'West Bengal',
  ];

  const handleUseSavedAddress = (addr) => {
    setFormData((prev) => ({
      ...prev,
      name: addr.name || prev.name,
      phone: addr.phone || prev.phone,
      line1: addr.line1,
      line2: addr.line2 || '',
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
    }));
  };

  const handleShippingSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone || !formData.line1 || !formData.pincode) {
      setErrorMsg('Please complete all required shipping fields.');
      return;
    }
    setErrorMsg('');
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlaceOrder = async () => {
    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const orderPayload = {
        items: items.map((item) => ({
          productId: item.productId,
          sku: item.sku,
          qty: item.qty,
        })),
        customer: {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
        },
        shippingAddress: {
          name: formData.name,
          phone: formData.phone,
          line1: formData.line1,
          line2: formData.line2,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode,
        },
        paymentMethod,
      };

      const res = await checkoutOrder(orderPayload);

      if (res?.success) {
        const orderData = res.data.order;

        if (paymentMethod === 'cod') {
          setConfirmedOrder(orderData);
          clearCart();
          setStep(3);
        } else {
          // Razorpay flow
          const rzpOrder = res.data.razorpayOrder;

          // If Razorpay SDK is loaded on window
          if (window.Razorpay && rzpOrder) {
            const options = {
              key: rzpOrder.key || 'rzp_test_placeholder',
              amount: rzpOrder.amount,
              currency: 'INR',
              name: 'OKHARIINDIA',
              description: `Order ${orderData.orderNumber}`,
              order_id: rzpOrder.id,
              handler: async (response) => {
                try {
                  const verifyRes = await verifyPayment({
                    orderId: orderData._id,
                    razorpayOrderId: response.razorpay_order_id,
                    razorpayPaymentId: response.razorpay_payment_id,
                    razorpaySignature: response.razorpay_signature,
                  });
                  setConfirmedOrder(verifyRes.data || orderData);
                  clearCart();
                  setStep(3);
                } catch (verifyErr) {
                  setErrorMsg('Payment verification failed: ' + verifyErr.message);
                }
              },
              prefill: {
                name: formData.name,
                email: formData.email,
                contact: formData.phone,
              },
              theme: {
                color: '#1B3B2B',
              },
            };
            const rzp = new window.Razorpay(options);
            rzp.open();
          } else {
            // Dev test-mode simulation
            await verifyPayment({
              orderId: orderData._id,
              razorpayOrderId: rzpOrder?.id || 'order_rzp_mock',
              razorpayPaymentId: 'pay_mock_' + Date.now(),
              razorpaySignature: 'dev_mock_signature',
            });
            setConfirmedOrder({ ...orderData, payment: { ...orderData.payment, status: 'paid' } });
            clearCart();
            setStep(3);
          }
        }
      }
    } catch (err) {
      setErrorMsg(err.message || 'Could not place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0 && step !== 3) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h2 className="font-serif text-2xl font-bold text-brand-forest">
          Your Spice Box is Empty
        </h2>
        <p className="text-xs text-ink-secondary mt-2">
          Please add products to your cart before proceeding to checkout.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-block bg-brand-forest text-brand-cream text-xs font-semibold px-6 py-3 rounded-lg"
        >
          Explore Catalogue
        </Link>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Secure Checkout — OKHARIINDIA</title>
      </Helmet>

      {/* Checkout Progress Stepper */}
      <div className="bg-[#FAF6EE] border-b border-brand-subtle py-6">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex items-center justify-between max-w-md mx-auto">
            {/* Step 1 */}
            <div className="flex flex-col items-center">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-colors ${
                  step > 1
                    ? 'bg-emerald-600 text-white'
                    : step === 1
                    ? 'bg-brand-forest text-brand-cream ring-4 ring-brand-forest/20'
                    : 'bg-white border border-brand-subtle text-ink-secondary'
                }`}
              >
                {step > 1 ? <Check className="w-4 h-4" /> : '1'}
              </div>
              <span className="text-[11px] font-bold mt-1 text-brand-forest">Shipping</span>
            </div>

            <div className={`h-0.5 flex-1 mx-3 ${step > 1 ? 'bg-emerald-600' : 'bg-brand-subtle'}`} />

            {/* Step 2 */}
            <div className="flex flex-col items-center">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-colors ${
                  step > 2
                    ? 'bg-emerald-600 text-white'
                    : step === 2
                    ? 'bg-brand-forest text-brand-cream ring-4 ring-brand-forest/20'
                    : 'bg-white border border-brand-subtle text-ink-secondary'
                }`}
              >
                {step > 2 ? <Check className="w-4 h-4" /> : '2'}
              </div>
              <span className="text-[11px] font-bold mt-1 text-brand-forest">Payment</span>
            </div>

            <div className={`h-0.5 flex-1 mx-3 ${step > 2 ? 'bg-emerald-600' : 'bg-brand-subtle'}`} />

            {/* Step 3 */}
            <div className="flex flex-col items-center">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-colors ${
                  step === 3
                    ? 'bg-emerald-600 text-white ring-4 ring-emerald-600/20'
                    : 'bg-white border border-brand-subtle text-ink-secondary'
                }`}
              >
                {step === 3 ? <Check className="w-4 h-4" /> : '3'}
              </div>
              <span className="text-[11px] font-bold mt-1 text-brand-forest">Confirmed</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {errorMsg && (
          <div className="max-w-4xl mx-auto mb-6 p-4 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
            {errorMsg}
          </div>
        )}

        {/* STEP 1: Shipping Address Form */}
        {step === 1 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-2xl border border-brand-subtle shadow-xs space-y-6">
              <div className="border-b border-brand-subtle pb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-xl font-bold text-brand-forest">
                    1. Delivery Address
                  </h2>
                  <p className="text-xs text-ink-secondary mt-0.5">
                    Where should we deliver your pure harvest?
                  </p>
                </div>
                {!isAuthenticated && (
                  <Link
                    to="/login?redirect=/checkout"
                    className="text-xs font-semibold text-brand-gold hover:underline"
                  >
                    Have an account? Log in
                  </Link>
                )}
              </div>

              {/* Saved addresses selector for authenticated users */}
              {isAuthenticated && user?.addresses?.length > 0 && (
                <div className="bg-brand-cream/40 p-4 rounded-xl border border-brand-subtle">
                  <span className="text-xs font-bold text-brand-forest block mb-2">
                    Use a saved address:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {user.addresses.map((addr) => (
                      <button
                        key={addr._id}
                        type="button"
                        onClick={() => handleUseSavedAddress(addr)}
                        className="text-left text-xs p-3 rounded-lg border border-brand-subtle bg-white hover:border-brand-forest transition-colors"
                      >
                        <strong className="block text-brand-forest">{addr.name}</strong>
                        <span className="text-ink-secondary block truncate">
                          {addr.line1}, {addr.city}
                        </span>
                        <span className="text-[11px] text-brand-gold font-medium">
                          PIN: {addr.pincode}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <form onSubmit={handleShippingSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-1">
                    <label className="block text-xs font-semibold text-ink-primary mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Aditi Sharma"
                      className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-1">
                    <label className="block text-xs font-semibold text-ink-primary mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="aditi@example.com"
                      className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-1">
                    <label className="block text-xs font-semibold text-ink-primary mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+91 88202 80744"
                      className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-primary mb-1">
                    Flat / House No. / Building / Street *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.line1}
                    onChange={(e) => setFormData({ ...formData, line1: e.target.value })}
                    placeholder="e.g. Flat 402, Heritage Greens Apartments"
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-primary mb-1">
                    Landmark / Locality (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.line2}
                    onChange={(e) => setFormData({ ...formData, line2: e.target.value })}
                    placeholder="Near Central Market"
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-ink-primary mb-1">
                      City / District *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      placeholder="e.g. Noida"
                      className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-ink-primary mb-1">
                      State *
                    </label>
                    <select
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none bg-white"
                    >
                      {statesOfIndia.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-ink-primary mb-1">
                      6-Digit PIN Code *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={formData.pincode}
                      onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                      placeholder="201301"
                      className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 bg-brand-forest hover:bg-brand-forest-dark text-brand-cream text-xs font-semibold px-8 py-3.5 rounded-lg transition-all shadow-md active:scale-98"
                  >
                    <span>Continue to Payment</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </div>

            {/* Right Summary Card */}
            <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-brand-subtle shadow-xs space-y-4">
              <h3 className="font-serif text-base font-bold text-brand-forest border-b border-brand-subtle pb-3">
                Order Summary ({items.length} items)
              </h3>

              <div className="divide-y divide-brand-subtle/60 max-h-60 overflow-y-auto">
                {items.map((i) => (
                  <div key={i.sku} className="py-2.5 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-brand-forest">{i.qty}×</span>
                      <span className="truncate max-w-[150px]">{i.name}</span>
                      <span className="text-[10px] text-ink-secondary">({i.variantLabel})</span>
                    </div>
                    <span className="font-medium text-ink-primary">
                      {formatCurrency(i.price * i.qty)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-brand-subtle pt-3 space-y-2 text-xs">
                <div className="flex justify-between text-ink-secondary">
                  <span>Subtotal</span>
                  <span>{formatCurrency(subtotalPaise)}</span>
                </div>
                <div className="flex justify-between text-ink-secondary">
                  <span>Delivery</span>
                  <span>
                    {isFreeDelivery ? (
                      <span className="text-emerald-700 font-bold uppercase text-[10px]">
                        FREE
                      </span>
                    ) : (
                      formatCurrency(deliveryChargePaise)
                    )}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-brand-forest text-sm pt-2 border-t border-brand-subtle">
                  <span>Total Amount</span>
                  <span className="font-serif text-lg">{formatCurrency(totalPaise)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Payment Method Choice */}
        {step === 2 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-2xl border border-brand-subtle shadow-xs space-y-6">
              <div className="border-b border-brand-subtle pb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-xl font-bold text-brand-forest">
                    2. Select Payment Method
                  </h2>
                  <p className="text-xs text-ink-secondary mt-0.5">
                    100% secure payment transactions encrypted with SSL.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-semibold text-brand-gold hover:underline"
                >
                  Edit Address
                </button>
              </div>

              {/* Delivery Address Summary pill */}
              <div className="bg-brand-cream/50 p-4 rounded-xl border border-brand-subtle flex items-start justify-between text-xs">
                <div>
                  <strong className="block text-brand-forest font-bold">
                    Delivering to {formData.name} ({formData.phone})
                  </strong>
                  <p className="text-ink-secondary mt-0.5">
                    {formData.line1}, {formData.line2 ? `${formData.line2}, ` : ''}{formData.city},{' '}
                    {formData.state} - {formData.pincode}
                  </p>
                </div>
              </div>

              {/* Payment Method Cards */}
              <div className="space-y-3">
                {/* Razorpay Online */}
                <label
                  className={`flex items-start gap-3.5 p-4 rounded-xl border cursor-pointer transition-all ${
                    paymentMethod === 'razorpay'
                      ? 'border-brand-forest bg-brand-forest/5 ring-1 ring-brand-forest'
                      : 'border-brand-subtle bg-white hover:border-brand-forest'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="razorpay"
                    checked={paymentMethod === 'razorpay'}
                    onChange={() => setPaymentMethod('razorpay')}
                    className="mt-1 text-brand-forest focus:ring-brand-gold"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-brand-forest" />
                      <strong className="text-sm font-bold text-brand-forest">
                        UPI / Cards / Net Banking (Razorpay)
                      </strong>
                    </div>
                    <p className="text-xs text-ink-secondary mt-1">
                      Instant zero-contact payment via Google Pay, PhonePe, Paytm, BHIM UPI, Visa, Mastercard, RuPay, or Net Banking.
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-[10px] font-semibold bg-white border border-brand-subtle px-2 py-0.5 rounded text-brand-forest">
                        GPay / PhonePe UPI
                      </span>
                      <span className="text-[10px] font-semibold bg-white border border-brand-subtle px-2 py-0.5 rounded text-brand-forest">
                        Debit & Credit Cards
                      </span>
                      <span className="text-[10px] font-semibold bg-white border border-brand-subtle px-2 py-0.5 rounded text-brand-forest">
                        Net Banking
                      </span>
                    </div>
                  </div>
                </label>

                {/* Cash on Delivery */}
                <label
                  className={`flex items-start gap-3.5 p-4 rounded-xl border cursor-pointer transition-all ${
                    paymentMethod === 'cod'
                      ? 'border-brand-forest bg-brand-forest/5 ring-1 ring-brand-forest'
                      : 'border-brand-subtle bg-white hover:border-brand-forest'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="mt-1 text-brand-forest focus:ring-brand-gold"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Banknote className="w-5 h-5 text-brand-forest" />
                      <strong className="text-sm font-bold text-brand-forest">
                        Cash on Delivery (COD)
                      </strong>
                    </div>
                    <p className="text-xs text-ink-secondary mt-1">
                      Pay cash to our courier executive upon doorstep delivery.
                    </p>
                  </div>
                </label>
              </div>

              <div className="pt-4 flex items-center justify-between border-t border-brand-subtle">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-semibold text-ink-secondary hover:text-brand-forest"
                >
                  ← Back to Address
                </button>

                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 bg-brand-forest hover:bg-brand-forest-dark text-brand-cream text-xs font-semibold px-8 py-3.5 rounded-lg transition-all shadow-md active:scale-98 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Processing Order...</span>
                    </>
                  ) : (
                    <>
                      <span>Place Order & Pay {formatCurrency(totalPaise)}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right Summary Card */}
            <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-brand-subtle shadow-xs space-y-4">
              <h3 className="font-serif text-base font-bold text-brand-forest border-b border-brand-subtle pb-3">
                Final Total
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-ink-secondary">
                  <span>Items Total</span>
                  <span>{formatCurrency(subtotalPaise)}</span>
                </div>
                <div className="flex justify-between text-ink-secondary">
                  <span>Shipping</span>
                  <span>{isFreeDelivery ? 'FREE' : formatCurrency(deliveryChargePaise)}</span>
                </div>
                <div className="flex justify-between font-bold text-brand-forest text-base pt-2 border-t border-brand-subtle">
                  <span>Amount to Pay</span>
                  <span className="font-serif text-lg">{formatCurrency(totalPaise)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Order Confirmation */}
        {step === 3 && confirmedOrder && (
          <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-brand-subtle p-8 sm:p-12 text-center shadow-md space-y-6">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-brand-gold">
                Order Confirmed
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-brand-forest mt-1">
                Dhanyavaad, {confirmedOrder.customer?.name}!
              </h2>
              <p className="text-xs sm:text-sm text-ink-secondary mt-1">
                Your order has been recorded and will be packed with care from our fresh harvest.
              </p>
            </div>

            {/* Order Details Badge Box */}
            <div className="bg-[#FAF6EE] p-5 rounded-xl border border-brand-subtle text-left space-y-3">
              <div className="flex flex-col sm:flex-row justify-between text-xs pb-3 border-b border-brand-subtle">
                <div>
                  <span className="text-ink-secondary block">Order Number:</span>
                  <strong className="text-sm font-bold text-brand-forest">
                    {confirmedOrder.orderNumber}
                  </strong>
                </div>
                <div className="mt-2 sm:mt-0 text-left sm:text-right">
                  <span className="text-ink-secondary block">Payment Status:</span>
                  <span
                    className={`font-bold uppercase tracking-wider text-[11px] ${
                      confirmedOrder.payment?.status === 'paid'
                        ? 'text-emerald-700'
                        : 'text-amber-700'
                    }`}
                  >
                    {confirmedOrder.payment?.status === 'paid' ? 'PAID ONLINE' : 'CASH ON DELIVERY'}
                  </span>
                </div>
              </div>

              {/* Items Snapshot */}
              <div className="space-y-1.5 text-xs">
                <span className="text-[11px] font-bold text-ink-secondary uppercase tracking-wider block">
                  Items:
                </span>
                {confirmedOrder.items?.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-ink-primary">
                    <span>
                      {item.qty}× {item.name} ({item.variantLabel})
                    </span>
                    <span className="font-semibold">{formatCurrency(item.price * item.qty)}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-brand-subtle flex justify-between font-bold text-brand-forest text-sm">
                <span>Grand Total:</span>
                <span className="font-serif text-base">{formatCurrency(confirmedOrder.total)}</span>
              </div>
            </div>

            <div className="text-xs text-ink-secondary space-y-1">
              <p>
                A confirmation receipt has been sent to{' '}
                <strong>{confirmedOrder.customer?.email}</strong>.
              </p>
              <p>Estimated dispatch: Within 24-48 hours via BlueDart / Express Courier.</p>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to="/shop"
                className="bg-brand-forest text-brand-cream hover:bg-brand-forest-dark text-xs font-semibold px-6 py-3 rounded-lg transition-colors"
              >
                Continue Shopping
              </Link>
              {isAuthenticated && (
                <Link
                  to="/account/orders"
                  className="bg-white border border-brand-forest text-brand-forest hover:bg-brand-forest hover:text-brand-cream text-xs font-semibold px-6 py-3 rounded-lg transition-colors"
                >
                  View Order in Account
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Checkout;

