import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Building2, ShieldCheck, TrendingUp, Handshake, CheckCircle, Send, Truck } from 'lucide-react';
import { submitEnquiry } from '../../api/enquiries.js';

export const Partner = () => {
  const [partnerType, setPartnerType] = useState('distributor');
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    company: '',
    city: '',
    state: 'Madhya Pradesh',
    experienceYears: '3-5 years',
    message: '',
  });

  const [status, setStatus] = useState({ loading: false, success: false, error: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, success: false, error: '' });

    try {
      await submitEnquiry({
        type: partnerType,
        name: formData.name,
        mobile: formData.mobile,
        email: formData.email,
        company: formData.company,
        message: `[${partnerType.toUpperCase()} Application]\nLocation: ${formData.city}, ${formData.state}\nExperience: ${formData.experienceYears}\nDetails: ${formData.message}`,
      });
      setStatus({ loading: false, success: true, error: '' });
      setFormData({
        name: '',
        mobile: '',
        email: '',
        company: '',
        city: '',
        state: 'Delhi',
        experienceYears: '3-5 years',
        message: '',
      });
    } catch (err) {
      setStatus({ loading: false, success: false, error: err.message });
    }
  };

  return (
    <>
      <Helmet>
        <title>Partner With OKHARIINDIA — Distributorship & Wholesale</title>
        <meta
          name="description"
          content="Join the OKHARIINDIA distribution network. Grow your retail or wholesale FMCG business with high-margin, pure Indian spices and natural foods."
        />
      </Helmet>

      {/* Banner */}
      <div className="bg-[#FAF6EE] border-b border-brand-subtle py-14 sm:py-20 text-center">
        <div className="max-w-4xl mx-auto px-4">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-gold">
            B2B & Distribution
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-brand-forest mt-2">
            Grow With OKHARIINDIA
          </h1>
          <p className="font-hindi text-base sm:text-lg text-brand-gold font-medium mt-1">
            शुद्धता और समृद्धि की नई साझेदारी
          </p>
          <p className="text-sm sm:text-base text-ink-secondary mt-3 max-w-2xl mx-auto leading-relaxed">
            Partner with India&apos;s emerging authentic foods brand. We supply distributors, organic supermarkets, boutique grocers, and fine-dining restaurants across the country.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        {/* Value Proposition Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-2xl border border-brand-subtle shadow-xs space-y-3">
            <TrendingUp className="w-8 h-8 text-brand-forest" />
            <h3 className="font-serif text-lg font-bold text-brand-forest">
              Attractive Trade Margins
            </h3>
            <p className="text-xs text-ink-secondary leading-relaxed">
              We offer competitive B2B wholesale pricing designed to maximize profitability for distributors and retailers while maintaining premium customer pricing.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-brand-subtle shadow-xs space-y-3">
            <Truck className="w-8 h-8 text-brand-gold" />
            <h3 className="font-serif text-lg font-bold text-brand-forest">
              Consistent Small-Batch Supply
            </h3>
            <p className="text-xs text-ink-secondary leading-relaxed">
              Direct relationships with farmer collectives ensure reliable, round-the-year availability of high-demand items like Lakadong Haldi and roasted makhana without stockouts.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-brand-subtle shadow-xs space-y-3">
            <Handshake className="w-8 h-8 text-brand-forest" />
            <h3 className="font-serif text-lg font-bold text-brand-forest">
              Marketing & Shelf Support
            </h3>
            <p className="text-xs text-ink-secondary leading-relaxed">
              We furnish your retail presence with high-converting wooden POS display units, sampling jars, product knowledge brochures, and localized social media campaigns.
            </p>
          </div>
        </div>

        {/* Farm-To-Home 4-Step Process */}
        <div className="bg-[#FAF6EE] p-8 sm:p-12 rounded-3xl border border-brand-subtle">
          <div className="text-center max-w-xl mx-auto mb-10">
            <h3 className="font-serif text-2xl font-bold text-brand-forest">
              Our Farm-To-Shelf Integrity
            </h3>
            <p className="text-xs text-ink-secondary mt-1">
              Every packet adheres to rigid quality controls and certified cold processing.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            <div className="bg-white p-6 rounded-xl border border-brand-subtle shadow-xs">
              <span className="text-xs font-bold text-brand-gold uppercase tracking-wider block mb-1">
                Step 1
              </span>
              <h4 className="font-serif text-base font-bold text-brand-forest">Direct Sourcing</h4>
              <p className="text-xs text-ink-secondary mt-1">Sourced from single-origin certified farms without middlemen.</p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-brand-subtle shadow-xs">
              <span className="text-xs font-bold text-brand-gold uppercase tracking-wider block mb-1">
                Step 2
              </span>
              <h4 className="font-serif text-base font-bold text-brand-forest">Aroma Sorting</h4>
              <p className="text-xs text-ink-secondary mt-1">Graded for essential oil percentage and size (e.g. 8mm+ cardamom).</p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-brand-subtle shadow-xs">
              <span className="text-xs font-bold text-brand-gold uppercase tracking-wider block mb-1">
                Step 3
              </span>
              <h4 className="font-serif text-base font-bold text-brand-forest">Cold Milling</h4>
              <p className="text-xs text-ink-secondary mt-1">Stone-ground at room temperature to preserve medicinal bio-actives.</p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-brand-subtle shadow-xs">
              <span className="text-xs font-bold text-brand-gold uppercase tracking-wider block mb-1">
                Step 4
              </span>
              <h4 className="font-serif text-base font-bold text-brand-forest">Airtight Packing</h4>
              <p className="text-xs text-ink-secondary mt-1">Packed in aroma-barrier food grade foil and glass caskets.</p>
            </div>
          </div>
        </div>

        {/* Application Form */}
        <div className="max-w-3xl mx-auto bg-white p-8 sm:p-10 rounded-2xl border border-brand-subtle shadow-md">
          <div className="text-center mb-6">
            <h3 className="font-serif text-2xl font-bold text-brand-forest">
              Submit Partner / Distributor Inquiry
            </h3>
            <p className="text-xs text-ink-secondary mt-1">
              Select your business model and fill in your details. Our B2B head will reach out with territory details.
            </p>
          </div>

          {/* Type Selector tabs */}
          <div className="flex justify-center mb-6">
            <div className="inline-flex p-1 bg-brand-cream border border-brand-subtle rounded-xl text-xs font-semibold">
              <button
                type="button"
                onClick={() => setPartnerType('distributor')}
                className={`px-4 py-2 rounded-lg transition-all ${
                  partnerType === 'distributor'
                    ? 'bg-brand-forest text-brand-cream shadow-xs'
                    : 'text-ink-secondary hover:text-brand-forest'
                }`}
              >
                Distributor
              </button>
              <button
                type="button"
                onClick={() => setPartnerType('wholesale')}
                className={`px-4 py-2 rounded-lg transition-all ${
                  partnerType === 'wholesale'
                    ? 'bg-brand-forest text-brand-cream shadow-xs'
                    : 'text-ink-secondary hover:text-brand-forest'
                }`}
              >
                Wholesaler
              </button>
              <button
                type="button"
                onClick={() => setPartnerType('retailer')}
                className={`px-4 py-2 rounded-lg transition-all ${
                  partnerType === 'retailer'
                    ? 'bg-brand-forest text-brand-cream shadow-xs'
                    : 'text-ink-secondary hover:text-brand-forest'
                }`}
              >
                Retailer / Supermarket
              </button>
            </div>
          </div>

          {status.success ? (
            <div className="p-8 bg-emerald-50 text-center rounded-xl border border-emerald-200 space-y-2">
              <CheckCircle className="w-10 h-10 text-emerald-600 mx-auto" />
              <h4 className="font-serif text-lg font-bold text-emerald-900">
                Partner Application Received
              </h4>
              <p className="text-xs text-emerald-800">
                Thank you for your interest in representing OKHARIINDIA. Our business development team will contact you within 24-48 business hours with the rate card and sample kit details.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {status.error && (
                <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg">{status.error}</div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-ink-primary mb-1">
                    Contact Person Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Suresh Kumar Agrawal"
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-primary mb-1">
                    Firm / Business Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="e.g. Agrawal FMCG Wholesalers"
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-ink-primary mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    placeholder="+91 94140 12345"
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-primary mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="contact@business.com"
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-ink-primary mb-1">
                    Operating City *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="e.g. Jaipur"
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-primary mb-1">
                    State *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    placeholder="e.g. Rajasthan"
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-primary mb-1">
                    FMCG Experience
                  </label>
                  <select
                    value={formData.experienceYears}
                    onChange={(e) => setFormData({ ...formData, experienceYears: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none bg-white"
                  >
                    <option value="1-3 years">1 - 3 years</option>
                    <option value="3-5 years">3 - 5 years</option>
                    <option value="5-10 years">5 - 10 years</option>
                    <option value="10+ years">10+ years</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-primary mb-1">
                  Existing Distribution Reach & Supermarkets Covered
                </label>
                <textarea
                  rows={3}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="e.g. Supplying 150 supermarkets across Rajasthan with fleet of delivery vans..."
                  className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none"
                />
              </div>

              <div className="text-center pt-2">
                <button
                  type="submit"
                  disabled={status.loading}
                  className="inline-flex items-center gap-2 bg-brand-forest hover:bg-brand-forest-dark text-brand-cream text-xs font-semibold px-8 py-3 rounded-lg transition-all shadow-md active:scale-98 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{status.loading ? 'Submitting Application...' : 'Submit Partnership Application'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
};

export default Partner;

