import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Shield, Truck, RotateCcw, FileText } from 'lucide-react';

export const Policies = () => {
  const { slug } = useParams();

  const policyMap = {
    shipping: {
      title: 'Shipping & Delivery Policy',
      icon: Truck,
      content: (
        <div className="space-y-4">
          <p>
            At OKHARIINDIA, we understand that authentic spices and roasted snacks are best enjoyed fresh. We ensure that your orders are packed with care in aroma-preserving barrier packaging and dispatched at the earliest.
          </p>
          <h3 className="font-serif text-lg font-bold text-brand-forest mt-4">1. Delivery Zones & Timeline</h3>
          <p>
            We ship to over 19,000 PIN codes across India through premier courier partners including BlueDart Express, Delhivery, and DTDC. Orders placed before 1:00 PM IST on working days are typically processed and dispatched within 24 hours.
          </p>
          <p>
            Metro cities usually receive deliveries within 2 to 4 business days. Regional and interior destinations may take 4 to 7 business days depending on courier connectivity.
          </p>
          <h3 className="font-serif text-lg font-bold text-brand-forest mt-4">2. Shipping Charges</h3>
          <p>
            <strong>Standard Shipping:</strong> A flat delivery charge of ₹40 applies to orders below ₹999.
          </p>
          <p>
            <strong>Free Shipping:</strong> All orders with a subtotal of ₹999 or higher qualify automatically for 100% Free Doorstep Delivery.
          </p>
          <h3 className="font-serif text-lg font-bold text-brand-forest mt-4">3. Order Tracking</h3>
          <p>
            Once dispatched, a tracking AWB number and live tracking link will be sent to your registered phone number and email address. You may also track the shipment status anytime directly under your account orders dashboard.
          </p>
        </div>
      ),
    },
    returns: {
      title: 'Returns & Refund Policy',
      icon: RotateCcw,
      content: (
        <div className="space-y-4">
          <p>
            We take immense pride in the uncompromising purity and quality of our stone-ground spices, roasted makhana, and teas. Because these are food grade edible products, our returns policy is crafted to protect safety and hygiene.
          </p>
          <h3 className="font-serif text-lg font-bold text-brand-forest mt-4">1. Damaged or Tampered Shipments</h3>
          <p>
            If your package arrives physically damaged, punctured, or tampered with in transit, please take a photograph and notify our care team within 48 hours of delivery at <strong>okhariindia@gmail.com</strong> or WhatsApp <strong>+91 88202 80744</strong>.
          </p>
          <p>
            Upon quick verification, we will immediately initiate an express free replacement dispatch or issue a 100% full refund to your original payment method.
          </p>
          <h3 className="font-serif text-lg font-bold text-brand-forest mt-4">2. Taste & Satisfaction Guarantee</h3>
          <p>
            If you genuinely feel our spices did not live up to our promise of 100% purity, please contact our customer relationship team. We will arrange a replacement or refund credit.
          </p>
        </div>
      ),
    },
    privacy: {
      title: 'Privacy Policy',
      icon: Shield,
      content: (
        <div className="space-y-4">
          <p>
            OKHARIINDIA respects and protects your digital privacy. This Privacy Policy details how we collect, store, and utilize your personal information when you browse our website or make a purchase.
          </p>
          <h3 className="font-serif text-lg font-bold text-brand-forest mt-4">1. Information We Collect</h3>
          <p>
            We collect personal details strictly necessary for order processing, billing, and logistics delivery: Name, Email Address, Contact Mobile Number, and Shipping Address.
          </p>
          <h3 className="font-serif text-lg font-bold text-brand-forest mt-4">2. Zero Payment Data Storage</h3>
          <p>
            We do not store or process your credit/debit card numbers, CVVs, or UPI PINs on our servers. All financial transactions are securely handled directly through RBI-licensed payment aggregators (Razorpay) using 256-bit SSL encryption.
          </p>
          <h3 className="font-serif text-lg font-bold text-brand-forest mt-4">3. No Selling of Customer Data</h3>
          <p>
            We will never sell, rent, or trade your personal information to third-party telemarketers or external advertising networks.
          </p>
        </div>
      ),
    },
    terms: {
      title: 'Terms & Conditions',
      icon: FileText,
      content: (
        <div className="space-y-4">
          <p>
            Welcome to the OKHARIINDIA website (owned and operated by OKHARIINDIA Heritage Foods Pvt. Ltd.). By browsing or ordering from this platform, you agree to comply with and be bound by the following terms of use.
          </p>
          <h3 className="font-serif text-lg font-bold text-brand-forest mt-4">1. Product Information & Pricing</h3>
          <p>
            We strive to display accurate descriptions, ingredients, and prices. Prices are subject to revision without prior notice. All weights specified are net weight at the time of packaging.
          </p>
          <h3 className="font-serif text-lg font-bold text-brand-forest mt-4">2. Statutory Compliance & FSSAI</h3>
          <p>
            All food products are manufactured, packed, and sold in strict compliance with the Food Safety and Standards Authority of India (FSSAI) guidelines under License Number 10023011000123.
          </p>
          <h3 className="font-serif text-lg font-bold text-brand-forest mt-4">3. Governing Law</h3>
          <p>
            These terms are governed by and construed in accordance with the laws of India. Any disputes arising shall be subject to the exclusive jurisdiction of the courts of Betul, Madhya Pradesh.
          </p>
        </div>
      ),
    },
  };

  const currentPolicy = policyMap[slug] || policyMap['shipping'];
  const Icon = currentPolicy.icon;

  return (
    <>
      <Helmet>
        <title>{`${currentPolicy.title} — OKHARIINDIA`}</title>
      </Helmet>

      <div className="bg-[#FAF6EE] border-b border-brand-subtle py-12 text-center">
        <div className="max-w-3xl mx-auto px-4">
          <Icon className="w-8 h-8 text-brand-forest mx-auto mb-2" />
          <h1 className="font-serif text-3xl font-bold text-brand-forest">
            {currentPolicy.title}
          </h1>
          <p className="text-xs text-ink-secondary mt-1">OKHARIINDIA Heritage Foods Pvt. Ltd.</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-wrap gap-2 mb-8 pb-4 border-b border-brand-subtle">
          {[
            { id: 'shipping', label: 'Shipping Policy' },
            { id: 'returns', label: 'Returns & Refunds' },
            { id: 'privacy', label: 'Privacy Policy' },
            { id: 'terms', label: 'Terms & Conditions' },
          ].map((tab) => (
            <Link
              key={tab.id}
              to={`/policies/${tab.id}`}
              className={`text-xs px-3.5 py-1.5 rounded-lg font-semibold transition-all ${
                slug === tab.id
                  ? 'bg-brand-forest text-brand-cream'
                  : 'bg-white border border-brand-subtle text-ink-primary hover:border-brand-forest'
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>

        <div className="bg-white p-8 sm:p-10 rounded-2xl border border-brand-subtle shadow-xs text-xs sm:text-sm text-ink-secondary leading-relaxed">
          {currentPolicy.content}
        </div>
      </div>
    </>
  );
};

export default Policies;

