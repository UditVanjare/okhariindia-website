import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Gift, CheckCircle, Package, Send, Sparkles, Building, Users } from 'lucide-react';
import { submitEnquiry } from '../../api/enquiries.js';

export const Gifting = () => {
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    company: '',
    quantity: '50-100 hampers',
    budget: '₹1,000 - ₹2,500 per hamper',
    message: '',
  });

  const [status, setStatus] = useState({ loading: false, success: false, error: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, success: false, error: '' });

    try {
      await submitEnquiry({
        type: 'gifting',
        name: formData.name,
        mobile: formData.mobile,
        email: formData.email,
        company: formData.company,
        message: `[Corporate Gifting Request]\nEstimated Qty: ${formData.quantity}\nTarget Budget: ${formData.budget}\nDetails: ${formData.message}`,
      });
      setStatus({ loading: false, success: true, error: '' });
      setFormData({
        name: '',
        mobile: '',
        email: '',
        company: '',
        quantity: '50-100 hampers',
        budget: '₹1,000 - ₹2,500 per hamper',
        message: '',
      });
    } catch (err) {
      setStatus({ loading: false, success: false, error: err.message });
    }
  };

  return (
    <>
      <Helmet>
        <title>Corporate & Festive Luxury Gifting — OKHARIINDIA</title>
        <meta
          name="description"
          content="Bespoke luxury wooden gift boxes and festive hampers of pure Indian spices, royal cardamom, saffron, and roasted makhana."
        />
      </Helmet>

      {/* Hero Banner */}
      <div className="bg-[#FAF6EE] border-b border-brand-subtle py-14 sm:py-20 text-center">
        <div className="max-w-4xl mx-auto px-4">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-gold">
            Festive & Corporate Luxury
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-brand-forest mt-2">
            The Gift of Purity & Heritage
          </h1>
          <p className="font-hindi text-base sm:text-lg text-brand-gold font-medium mt-1">
            शुभ अवसरों पर शुद्धता और स्वास्थ्य का अनुपम उपहार
          </p>
          <p className="text-sm sm:text-base text-ink-secondary mt-3 max-w-2xl mx-auto leading-relaxed">
            Replace perishable sweets and generic gift cards with heirloom wellness: handcrafted wooden boxes and brass-etched jars of certified pure spices, Kashmiri saffron, and royal makhana.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        {/* Gift Boxes Showcase */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white rounded-2xl border border-brand-subtle overflow-hidden shadow-xs hover:shadow-premium transition-all">
            <div className="aspect-4/3 overflow-hidden bg-brand-cream">
              <img
                src="https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=600&q=80"
                alt="The Royal Shahi Wooden Spice Box"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 space-y-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand-gold">
                Heritage Collection
              </span>
              <h3 className="font-serif text-lg font-bold text-brand-forest">
                The Royal Shahi Wooden Box
              </h3>
              <p className="text-xs text-ink-secondary leading-relaxed">
                Handcrafted Sheesham wooden casket with 6 brass spice containers containing 8mm+ Cardamom, Kashmiri Saffron, Lakadong Haldi, Shahi Garam Masala, and Degi Mirch.
              </p>
              <div className="pt-2 text-xs font-semibold text-brand-forest">
                Custom engraving & company logo available
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-brand-subtle overflow-hidden shadow-xs hover:shadow-premium transition-all">
            <div className="aspect-4/3 overflow-hidden bg-brand-cream">
              <img
                src="https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&q=80"
                alt="Festive Wellness & Makhana Hamper"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 space-y-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand-gold">
                Festive Bestseller
              </span>
              <h3 className="font-serif text-lg font-bold text-brand-forest">
                Festive Wellness Hamper
              </h3>
              <p className="text-xs text-ink-secondary leading-relaxed">
                Eco-luxury basket containing Himalayan Pink Salt Makhana, Peri Peri Makhana, Assam Kadak Chai Patti, and Organic Moringa immunity powder with brass measuring spoon.
              </p>
              <div className="pt-2 text-xs font-semibold text-brand-forest">
                Ideal for Diwali, New Year & Annual Celebrations
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-brand-subtle overflow-hidden shadow-xs hover:shadow-premium transition-all">
            <div className="aspect-4/3 overflow-hidden bg-brand-cream">
              <img
                src="https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=600&q=80"
                alt="Executive Leadership Hamper"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 space-y-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand-gold">
                Executive Tier
              </span>
              <h3 className="font-serif text-lg font-bold text-brand-forest">
                Executive Master Collection
              </h3>
              <p className="text-xs text-ink-secondary leading-relaxed">
                Velvet-lined gift presentation box featuring our full culinary repertoire along with handcrafted earthen cups and a personalized handwritten greeting card.
              </p>
              <div className="pt-2 text-xs font-semibold text-brand-forest">
                VIP Clients, Board of Directors & Weddings
              </div>
            </div>
          </div>
        </div>

        {/* Why Choose OKHARIINDIA for Corporate Gifting */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 bg-[#FAF6EE] p-8 rounded-2xl border border-brand-subtle">
          <div className="space-y-1.5">
            <Sparkles className="w-5 h-5 text-brand-gold" />
            <h4 className="font-serif text-sm font-bold text-brand-forest">Bespoke Customization</h4>
            <p className="text-xs text-ink-secondary">Custom ribbons, embossed logos, greeting sleeves, and curated items.</p>
          </div>
          <div className="space-y-1.5">
            <Building className="w-5 h-5 text-brand-forest" />
            <h4 className="font-serif text-sm font-bold text-brand-forest">Corporate Invoicing</h4>
            <p className="text-xs text-ink-secondary">Full GST compliance, purchase orders, and corporate tax receipts.</p>
          </div>
          <div className="space-y-1.5">
            <Package className="w-5 h-5 text-brand-gold" />
            <h4 className="font-serif text-sm font-bold text-brand-forest">Multi-City Delivery</h4>
            <p className="text-xs text-ink-secondary">Doorstep delivery to employee homes across all Indian cities.</p>
          </div>
          <div className="space-y-1.5">
            <Users className="w-5 h-5 text-brand-forest" />
            <h4 className="font-serif text-sm font-bold text-brand-forest">Dedicated Relationship Mgr</h4>
            <p className="text-xs text-ink-secondary">Single point of contact from sample tasting to final delivery.</p>
          </div>
        </div>

        {/* Request a Quote Form */}
        <div className="max-w-3xl mx-auto bg-white p-8 sm:p-10 rounded-2xl border border-brand-subtle shadow-md">
          <div className="text-center mb-6">
            <h3 className="font-serif text-2xl font-bold text-brand-forest">
              Request a Corporate Gifting Proposal
            </h3>
            <p className="text-xs text-ink-secondary mt-1">
              Share your approximate quantities and budget. We will email a custom catalogue and mockups within 24 hours.
            </p>
          </div>

          {status.success ? (
            <div className="p-8 bg-emerald-50 text-center rounded-xl border border-emerald-200 space-y-2">
              <CheckCircle className="w-10 h-10 text-emerald-600 mx-auto" />
              <h4 className="font-serif text-lg font-bold text-emerald-900">
                Gifting Inquiry Received
              </h4>
              <p className="text-xs text-emerald-800">
                Our Corporate Relations Manager will connect with you via email and phone with digital mockups and pricing tiers.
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
                    Contact Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Rajesh Mehra"
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-primary mb-1">
                    Company / Organisation Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="e.g. Apex Tech Solutions"
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-ink-primary mb-1">
                    Official Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="rajesh@company.com"
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-primary mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    placeholder="+91 89895 25595"
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-ink-primary mb-1">
                    Estimated Quantity
                  </label>
                  <select
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none bg-white"
                  >
                    <option value="25-50 hampers">25 - 50 hampers</option>
                    <option value="50-100 hampers">50 - 100 hampers</option>
                    <option value="100-250 hampers">100 - 250 hampers</option>
                    <option value="250-500 hampers">250 - 500 hampers</option>
                    <option value="500+ hampers">500+ hampers (Custom production)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-primary mb-1">
                    Approximate Budget Per Hamper
                  </label>
                  <select
                    value={formData.budget}
                    onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none bg-white"
                  >
                    <option value="₹500 - ₹1,000">₹500 - ₹1,000</option>
                    <option value="₹1,000 - ₹2,500">₹1,000 - ₹2,500</option>
                    <option value="₹2,500 - ₹5,000">₹2,500 - ₹5,000</option>
                    <option value="₹5,000+ Luxury">₹5,000+ (Ultra Luxury Wooden Boxes)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-primary mb-1">
                  Specific Requirements or Event Details
                </label>
                <textarea
                  rows={3}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="e.g. Diwali employee gifting, custom logo on box lid required by October 15..."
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
                  <span>{status.loading ? 'Submitting...' : 'Request Proposal & Pricing'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
};

export default Gifting;

