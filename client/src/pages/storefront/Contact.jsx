import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { Mail, Phone, MapPin, Clock, MessageSquare, Send, CheckCircle2 } from 'lucide-react';
import { submitEnquiry } from '../../api/enquiries.js';
import { fetchPublicSettings } from '../../api/settings.js';
import { DEFAULT_WHATSAPP_NUMBER, buildWhatsAppOrderUrl } from '../../utils/social.js';

export const Contact = () => {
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

  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    message: '',
  });
  const [status, setStatus] = useState({ loading: false, success: false, error: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, success: false, error: '' });
    try {
      await submitEnquiry({
        type: 'contact',
        ...formData,
      });
      setStatus({ loading: false, success: true, error: '' });
      setFormData({ name: '', mobile: '', email: '', message: '' });
    } catch (err) {
      setStatus({ loading: false, success: false, error: err.message });
    }
  };

  return (
    <>
      <Helmet>
        <title>Contact Customer Care & Office — OKHARIINDIA</title>
        <meta
          name="description"
          content="Get in touch with the OKHARIINDIA team. Reach out via WhatsApp, phone, email, or visit our office in Delhi."
        />
      </Helmet>

      {/* Header */}
      <div className="bg-[#FAF6EE] border-b border-brand-subtle py-14 sm:py-20 text-center">
        <div className="max-w-4xl mx-auto px-4">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-gold">
            Support & Connections
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-brand-forest mt-2">
            We Are Here To Assist You
          </h1>
          <p className="font-hindi text-base sm:text-lg text-brand-gold font-medium mt-1">
            हमसे संपर्क करें — आपके सहयोग के लिए तत्पर
          </p>
          <p className="text-sm sm:text-base text-ink-secondary mt-3 max-w-xl mx-auto leading-relaxed">
            Have questions regarding our farm origins, bulk corporate orders, or an existing online delivery? Our dedicated team is at your service.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left: Contact Info & WhatsApp */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-brand-subtle shadow-xs space-y-6">
              <h3 className="font-serif text-xl font-bold text-brand-forest">
                Customer Care & Headquarters
              </h3>

              <div className="space-y-4 text-xs">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-brand-forest/10 text-brand-forest flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="block text-brand-forest font-semibold text-sm">Registered Office</strong>
                    <p className="text-ink-secondary mt-0.5 leading-relaxed">
                      OKHARIINDIA Heritage Foods Pvt. Ltd.,<br />
                      Dhamangaon, Betul,<br />
                      Madhya Pradesh, India 460220
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-brand-forest/10 text-brand-forest flex items-center justify-center flex-shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="block text-brand-forest font-semibold text-sm">Customer Helpline</strong>
                    <a
                      href={`tel:${contactPhone.replace(/\s+/g, '')}`}
                      className="text-ink-secondary hover:text-brand-forest transition-colors mt-0.5 inline-block"
                    >
                      {contactPhone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-brand-forest/10 text-brand-forest flex items-center justify-center flex-shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="block text-brand-forest font-semibold text-sm">Email Inquiries</strong>
                    <a
                      href="mailto:okhariindia@gmail.com"
                      className="text-ink-secondary hover:text-brand-forest transition-colors mt-0.5 inline-block"
                    >
                      okhariindia@gmail.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-brand-forest/10 text-brand-forest flex items-center justify-center flex-shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="block text-brand-forest font-semibold text-sm">Working Hours</strong>
                    <p className="text-ink-secondary mt-0.5">Monday to Saturday: 9:30 AM – 6:30 PM IST</p>
                  </div>
                </div>
              </div>

              {/* WhatsApp Quick Chat Card */}
              <div className="bg-[#E7F5ED] p-4 rounded-xl border border-emerald-300 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center flex-shrink-0">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <strong className="text-xs font-bold text-emerald-900 block">
                      Chat with Us on WhatsApp
                    </strong>
                    <span className="text-[11px] text-emerald-700">Quick response within 15 mins</span>
                  </div>
                </div>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-emerald-700 text-white hover:bg-emerald-800 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
                >
                  Message
                </a>
              </div>
            </div>
          </div>

          {/* Right: Message Form */}
          <div className="lg:col-span-7 bg-white p-6 sm:p-10 rounded-2xl border border-brand-subtle shadow-xs">
            <h3 className="font-serif text-xl font-bold text-brand-forest mb-2">
              Send Us a Message
            </h3>
            <p className="text-xs text-ink-secondary mb-6">
              Fill in your details below and our customer relationship team will respond promptly.
            </p>

            {status.success ? (
              <div className="p-8 bg-emerald-50 text-center rounded-xl border border-emerald-200 space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h4 className="font-serif text-lg font-bold text-emerald-900">
                  Message Sent Successfully!
                </h4>
                <p className="text-xs text-emerald-800">
                  Thank you for reaching out to OKHARIINDIA. We have received your message and will reply to your phone/email shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {status.error && (
                  <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg">{status.error}</div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-ink-primary mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Meera Kapoor"
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none"
                  />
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
                      placeholder="+91 88202 80744"
                      className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink-primary mb-1">
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="meera@example.com"
                      className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-primary mb-1">
                    How can we help? *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Write your query regarding products, shipping, or recommendations..."
                    className="w-full px-3.5 py-2.5 text-xs rounded-lg border border-brand-subtle focus:ring-1 focus:ring-brand-gold focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={status.loading}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-brand-forest hover:bg-brand-forest-dark text-brand-cream text-xs font-semibold px-8 py-3 rounded-lg transition-all shadow-md active:scale-98 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{status.loading ? 'Sending...' : 'Submit Message'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Contact;

