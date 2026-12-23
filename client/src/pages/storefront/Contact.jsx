import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  MessageSquare,
  Package,
  Building2,
  Gift,
  Check,
  Send,
  CheckCircle2,
  UserCheck,
} from 'lucide-react';
import { submitEnquiry } from '../../api/enquiries.js';
import { fetchPublicSettings } from '../../api/settings.js';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  DEFAULT_WHATSAPP_NUMBER,
  SECONDARY_PHONE_NUMBER,
  buildWhatsAppOrderUrl,
} from '../../utils/social.js';

const ENQUIRY_CATEGORIES = [
  {
    id: 'contact',
    label: 'Any Query',
    tagline: 'Orders, purity & general help',
    badge: 'Customer Support',
    icon: MessageSquare,
    companyLabel: 'Order ID or Topic (Optional)',
    companyPlaceholder: 'e.g. Order #OKH-1024 or Product question',
    messagePlaceholder:
      'Ask us anything about our spices, ingredients, delivery, or an existing order...',
    ctaText: 'Send Query',
    highlights: [
      'Quick assistance on orders, ingredients & batch freshness',
      'Direct support from our Betul, Madhya Pradesh care desk',
      'Guaranteed response within 24 working hours',
    ],
  },
  {
    id: 'wholesale',
    label: 'Bulk Orders',
    tagline: 'Kitchens, cafés & wholesale lots',
    badge: 'Wholesale Supply',
    icon: Package,
    companyLabel: 'Kitchen / Business Name (Optional)',
    companyPlaceholder: 'e.g. Annapurna Kitchen / Mart',
    messagePlaceholder:
      'Share the spices or foods you need, pack sizes (1kg–25kg), and approximate quantity...',
    ctaText: 'Request Bulk Quote',
    highlights: [
      'Direct farm-gate wholesale pricing for large quantities',
      'Freshly cold-milled custom batches sealed for aroma',
      'GST billing & dependable pan-India transport dispatch',
    ],
  },
  {
    id: 'distributor',
    label: 'Corporate',
    tagline: 'Office pantry & B2B tie-ups',
    badge: 'Corporate & B2B',
    icon: Building2,
    companyLabel: 'Company / Organization Name',
    companyPlaceholder: 'e.g. Apex Technologies Pvt. Ltd.',
    messagePlaceholder:
      'Tell us about your corporate requirement, pantry supply, or distribution partnership...',
    ctaText: 'Submit Corporate Inquiry',
    highlights: [
      'Dedicated corporate account desk with GST tax invoicing',
      'Employee wellness hampers & recurring office supply',
      'Custom pricing slabs for teams, events & distributors',
    ],
  },
  {
    id: 'gifting',
    label: 'Gift',
    tagline: 'Festive, wedding & custom hampers',
    badge: 'Curated Gifting',
    icon: Gift,
    companyLabel: 'Occasion / Organization (Optional)',
    companyPlaceholder: 'e.g. Diwali Gifting, Wedding Favours, Family Event',
    messagePlaceholder:
      'Tell us the occasion, number of gift boxes needed, and preferred items or budget...',
    ctaText: 'Request Gift Proposal',
    highlights: [
      'Handcrafted wooden boxes & festive velvet gift hampers',
      'Custom company branding, ribbons & personalized greeting cards',
      'Flexible budgets with multi-address pan-India dispatch',
    ],
  },
];

export const Contact = () => {
  const { user, isAuthenticated } = useAuth();
  const { data: settingsData } = useQuery({
    queryKey: ['publicSettings'],
    queryFn: fetchPublicSettings,
  });

  const siteSettings = settingsData?.data || {};
  const contactPhone = siteSettings.contact?.phone || DEFAULT_WHATSAPP_NUMBER;
  const whatsappNumber = siteSettings.contact?.whatsapp || DEFAULT_WHATSAPP_NUMBER;
  const whatsappUrl = buildWhatsAppOrderUrl(
    whatsappNumber,
    'Namaste OKHARIINDIA! I would like to connect with customer care.'
  );

  const defaultUserPhone =
    user?.phone ||
    user?.addresses?.find((a) => a.isDefault)?.phone ||
    user?.addresses?.[0]?.phone ||
    '';

  const [enquiryForm, setEnquiryForm] = useState({
    name: '',
    mobile: '',
    email: '',
    company: '',
    type: 'contact',
    message: '',
  });
  const [enquiryStatus, setEnquiryStatus] = useState({ loading: false, success: false, error: '' });

  // Auto-fill logged-in user details automatically
  useEffect(() => {
    if (!user) return;
    setEnquiryForm((prev) => ({
      ...prev,
      name: prev.name || user.name || '',
      email: prev.email || user.email || '',
      mobile: prev.mobile || defaultUserPhone,
    }));
  }, [user, defaultUserPhone]);

  const selectedCategory =
    ENQUIRY_CATEGORIES.find((item) => item.id === enquiryForm.type) || ENQUIRY_CATEGORIES[0];

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    setEnquiryStatus({ loading: true, success: false, error: '' });
    try {
      await submitEnquiry(enquiryForm);
      setEnquiryStatus({ loading: false, success: true, error: '' });
      setEnquiryForm((prev) => ({
        name: user?.name || '',
        mobile: defaultUserPhone || '',
        email: user?.email || '',
        company: '',
        type: prev.type,
        message: '',
      }));
    } catch (err) {
      setEnquiryStatus({ loading: false, success: false, error: err.message });
    }
  };

  return (
    <>
      <Helmet>
        <title>Connect Us — Customer Care, Bulk, Corporate &amp; Gifting — OKHARIINDIA</title>
        <meta
          name="description"
          content="Connect with OKHARIINDIA for customer queries, bulk wholesale orders, corporate partnerships, or curated festive gift hampers."
        />
      </Helmet>

      <div className="bg-[#FAF6EE] py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Two-Column "Let's Connect" Concierge Showcase */}
          <section
            aria-labelledby="connect-heading"
            className="bg-white rounded-3xl border border-brand-subtle shadow-premium overflow-hidden grid grid-cols-1 lg:grid-cols-12"
          >
            {/* Left Heritage Concierge Info Panel */}
            <div className="lg:col-span-5 bg-brand-forest text-brand-cream p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-8 relative overflow-hidden">
              <div className="space-y-5 relative z-10">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-brand-gold font-bold bg-white/10 px-3 py-1 rounded-full">
                    Let&apos;s Connect
                  </span>
                  <h1
                    id="connect-heading"
                    className="font-serif text-2xl sm:text-3xl font-bold text-brand-cream mt-3 leading-snug"
                  >
                    Tell Us What You Need — We&apos;ll Handle the Rest
                  </h1>
                  <p className="text-xs sm:text-sm text-brand-cream/80 mt-2 leading-relaxed">
                    Choose your requirement type to connect directly with our customer care, wholesale, corporate, or curated gifting specialists.
                  </p>
                </div>

                {/* Live Contextual Preview for Selected Category */}
                <div className="bg-white/10 border border-white/15 rounded-2xl p-4 sm:p-5 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-brand-gold/20 text-brand-gold flex items-center justify-center shrink-0">
                      <selectedCategory.icon className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-widest text-brand-gold font-bold block">
                        Selected Category
                      </span>
                      <strong className="font-serif text-sm sm:text-base text-brand-cream">
                        {selectedCategory.label} — {selectedCategory.badge}
                      </strong>
                    </div>
                  </div>
                  <ul className="space-y-2 text-xs text-brand-cream/85">
                    {selectedCategory.highlights.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-brand-gold shrink-0 mt-0.5" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Direct Contact Quick Info */}
              <div className="space-y-2.5 pt-5 border-t border-white/15 text-xs text-brand-cream/80 relative z-10">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <Phone className="w-3.5 h-3.5 text-brand-gold shrink-0" />
                  <a
                    href={`tel:${contactPhone.replace(/\s+/g, '')}`}
                    className="hover:text-brand-gold transition-colors font-medium"
                  >
                    {contactPhone}
                  </a>
                  <span className="text-white/40">|</span>
                  <a
                    href={`tel:${SECONDARY_PHONE_NUMBER.replace(/\s+/g, '')}`}
                    className="hover:text-brand-gold transition-colors font-medium"
                  >
                    {SECONDARY_PHONE_NUMBER}
                  </a>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-3.5 h-3.5 text-brand-gold shrink-0" />
                  <a
                    href="mailto:okhariindia@gmail.com"
                    className="hover:text-brand-gold transition-colors font-medium"
                  >
                    okhariindia@gmail.com
                  </a>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="w-3.5 h-3.5 text-brand-gold shrink-0" />
                  <span>Mon – Sat, 9:30 AM – 6:30 PM IST (24h response)</span>
                </div>
              </div>
            </div>

            {/* Right Interactive Selection + Form Panel */}
            <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10">
              {isAuthenticated && user && !enquiryStatus.success && (
                <div className="mb-5 inline-flex items-center gap-1.5 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 rounded-full">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Signed in as <strong>{user.name}</strong> — your details are auto-filled</span>
                </div>
              )}

              {enquiryStatus.success ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="h-full flex flex-col items-center justify-center bg-emerald-50/80 border border-emerald-200 p-8 rounded-2xl text-center space-y-3"
                >
                  <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-emerald-900">
                    Dhanyavaad! Your {selectedCategory.label} Request Is Received
                  </h2>
                  <p className="text-xs sm:text-sm text-emerald-800 max-w-md leading-relaxed">
                    Our {selectedCategory.badge.toLowerCase()} team will get back to you on your phone or email within 24 hours.
                  </p>
                  <button
                    type="button"
                    onClick={() => setEnquiryStatus({ loading: false, success: false, error: '' })}
                    className="mt-2 inline-flex items-center gap-2 bg-brand-forest hover:bg-brand-forest-dark text-brand-cream text-xs font-semibold px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
                  >
                    <span>Send Another Request</span>
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleEnquirySubmit}
                  aria-labelledby="connect-heading"
                  className="space-y-5"
                >
                  {enquiryStatus.error && (
                    <div
                      role="alert"
                      aria-live="assertive"
                      className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200"
                    >
                      {enquiryStatus.error}
                    </div>
                  )}

                  {/* Category Selector Fieldset */}
                  <fieldset className="space-y-2.5">
                    <legend className="text-xs font-bold uppercase tracking-wider text-brand-forest">
                      1. Select Enquiry Category *
                    </legend>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {ENQUIRY_CATEGORIES.map((cat) => {
                        const Icon = cat.icon;
                        const isSelected = enquiryForm.type === cat.id;
                        const inputId = `connect-cat-${cat.id}`;
                        return (
                          <div key={cat.id} className="relative">
                            <input
                              type="radio"
                              id={inputId}
                              name="enquiryType"
                              value={cat.id}
                              checked={isSelected}
                              onChange={(e) =>
                                setEnquiryForm({ ...enquiryForm, type: e.target.value })
                              }
                              className="peer sr-only"
                            />
                            <label
                              htmlFor={inputId}
                              className={`flex items-start gap-3 p-3.5 min-h-[52px] rounded-xl border-2 cursor-pointer transition-all peer-focus-visible:ring-2 peer-focus-visible:ring-brand-gold peer-focus-visible:ring-offset-2 ${
                                isSelected
                                  ? 'border-brand-forest bg-brand-forest/[0.04] shadow-xs'
                                  : 'border-brand-subtle bg-white hover:border-brand-gold/60 hover:bg-brand-cream/30'
                              }`}
                            >
                              <div
                                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                  isSelected
                                    ? 'bg-brand-forest text-brand-cream'
                                    : 'bg-brand-cream text-brand-forest'
                                }`}
                              >
                                <Icon className="w-4 h-4" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-serif font-bold text-sm text-brand-forest">
                                    {cat.label}
                                  </span>
                                  {isSelected && (
                                    <span className="w-4 h-4 rounded-full bg-brand-forest text-white flex items-center justify-center shrink-0">
                                      <Check className="w-2.5 h-2.5" />
                                    </span>
                                  )}
                                </div>
                                <span className="text-[11px] text-ink-secondary block mt-0.5 leading-snug">
                                  {cat.tagline}
                                </span>
                              </div>
                            </label>
                          </div>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Contact & Requirement Details */}
                  <fieldset className="space-y-4 pt-1">
                    <legend className="text-xs font-bold uppercase tracking-wider text-brand-forest">
                      2. Your Details &amp; Requirement
                    </legend>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="connect-enquiry-name"
                          className="block text-xs font-semibold text-ink-primary mb-1.5"
                        >
                          Your Name <span aria-hidden="true" className="text-red-600">*</span>
                        </label>
                        <input
                          id="connect-enquiry-name"
                          name="name"
                          type="text"
                          required
                          minLength={2}
                          autoComplete="name"
                          enterKeyHint="next"
                          value={enquiryForm.name}
                          onChange={(e) => setEnquiryForm({ ...enquiryForm, name: e.target.value })}
                          placeholder="e.g. Aditi Sharma"
                          className="w-full min-h-[48px] px-3.5 py-2.5 text-base sm:text-sm rounded-xl border border-brand-subtle focus:border-brand-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-forest"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="connect-enquiry-mobile"
                          className="block text-xs font-semibold text-ink-primary mb-1.5"
                        >
                          Mobile Number <span aria-hidden="true" className="text-red-600">*</span>
                        </label>
                        <input
                          id="connect-enquiry-mobile"
                          name="mobile"
                          type="tel"
                          inputMode="tel"
                          required
                          minLength={10}
                          autoComplete="tel"
                          enterKeyHint="next"
                          value={enquiryForm.mobile}
                          onChange={(e) => setEnquiryForm({ ...enquiryForm, mobile: e.target.value })}
                          placeholder="+91 89895 25595"
                          className="w-full min-h-[48px] px-3.5 py-2.5 text-base sm:text-sm rounded-xl border border-brand-subtle focus:border-brand-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-forest"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="connect-enquiry-email"
                          className="block text-xs font-semibold text-ink-primary mb-1.5"
                        >
                          Email Address <span className="text-ink-secondary font-normal">(Optional)</span>
                        </label>
                        <input
                          id="connect-enquiry-email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          autoCorrect="off"
                          autoCapitalize="none"
                          spellCheck={false}
                          enterKeyHint="next"
                          value={enquiryForm.email}
                          onChange={(e) => setEnquiryForm({ ...enquiryForm, email: e.target.value })}
                          placeholder="you@example.com"
                          className="w-full min-h-[48px] px-3.5 py-2.5 text-base sm:text-sm rounded-xl border border-brand-subtle focus:border-brand-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-forest"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="connect-enquiry-company"
                          className="block text-xs font-semibold text-ink-primary mb-1.5"
                        >
                          {selectedCategory.companyLabel}
                        </label>
                        <input
                          id="connect-enquiry-company"
                          name="company"
                          type="text"
                          autoComplete="organization"
                          enterKeyHint="next"
                          value={enquiryForm.company}
                          onChange={(e) => setEnquiryForm({ ...enquiryForm, company: e.target.value })}
                          placeholder={selectedCategory.companyPlaceholder}
                          className="w-full min-h-[48px] px-3.5 py-2.5 text-base sm:text-sm rounded-xl border border-brand-subtle focus:border-brand-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-forest"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="connect-enquiry-message"
                        className="block text-xs font-semibold text-ink-primary mb-1.5"
                      >
                        Message / Requirement <span aria-hidden="true" className="text-red-600">*</span>
                      </label>
                      <textarea
                        id="connect-enquiry-message"
                        name="message"
                        rows={4}
                        required
                        minLength={5}
                        value={enquiryForm.message}
                        onChange={(e) => setEnquiryForm({ ...enquiryForm, message: e.target.value })}
                        placeholder={selectedCategory.messagePlaceholder}
                        className="w-full px-3.5 py-2.5 text-base sm:text-sm rounded-xl border border-brand-subtle focus:border-brand-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-forest"
                      />
                    </div>
                  </fieldset>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                    <span className="text-[11px] text-ink-secondary">
                      Sending as: <strong className="text-brand-forest">{selectedCategory.badge}</strong>
                    </span>
                    <button
                      type="submit"
                      disabled={enquiryStatus.loading}
                      className="inline-flex items-center justify-center gap-2 bg-brand-forest hover:bg-brand-forest-dark text-brand-cream text-xs font-semibold px-7 py-3.5 min-h-[44px] rounded-xl transition-all shadow-md active:scale-98 disabled:opacity-50 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{enquiryStatus.loading ? 'Sending...' : selectedCategory.ctaText}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </section>

          {/* Compact Contact Info & WhatsApp Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-brand-subtle shadow-xs flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-brand-forest/10 text-brand-forest flex items-center justify-center flex-shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="text-xs">
                <strong className="block text-brand-forest font-semibold mb-0.5">
                  Registered Office
                </strong>
                <p className="text-ink-secondary leading-relaxed">
                  236 P.H. No. 72, House No. 189 to End, Dhamangaon, Betul, Madhya Pradesh - 460220
                </p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-brand-subtle shadow-xs flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-brand-forest/10 text-brand-forest flex items-center justify-center flex-shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div className="text-xs">
                <strong className="block text-brand-forest font-semibold mb-0.5">
                  Customer Helpline
                </strong>
                <a
                  href={`tel:${contactPhone.replace(/\s+/g, '')}`}
                  className="text-ink-secondary hover:text-brand-forest transition-colors block"
                >
                  {contactPhone}
                </a>
                <a
                  href={`tel:${SECONDARY_PHONE_NUMBER.replace(/\s+/g, '')}`}
                  className="text-ink-secondary hover:text-brand-forest transition-colors block mt-0.5"
                >
                  {SECONDARY_PHONE_NUMBER}
                </a>
                <span className="text-[11px] text-ink-secondary/80 flex items-center gap-1 mt-1">
                  <Clock className="w-3 h-3" /> Mon–Sat: 9:30 AM – 6:30 PM
                </span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-brand-subtle shadow-xs flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-brand-forest/10 text-brand-forest flex items-center justify-center flex-shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div className="text-xs">
                <strong className="block text-brand-forest font-semibold mb-0.5">
                  Email Inquiries
                </strong>
                <a
                  href="mailto:okhariindia@gmail.com"
                  className="text-ink-secondary hover:text-brand-forest transition-colors break-all"
                >
                  okhariindia@gmail.com
                </a>
              </div>
            </div>

            <div className="bg-[#E7F5ED] p-5 rounded-2xl border border-emerald-300 shadow-xs flex flex-col justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center flex-shrink-0">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div>
                  <strong className="text-xs font-bold text-emerald-900 block">
                    WhatsApp Support
                  </strong>
                  <span className="text-[11px] text-emerald-700">Quick reply in 15 mins</span>
                </div>
              </div>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full text-center bg-emerald-700 text-white hover:bg-emerald-800 text-xs font-semibold px-3 py-2 rounded-lg transition-colors"
              >
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Contact;
