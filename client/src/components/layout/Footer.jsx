import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Mail, Phone, MapPin, Instagram, Facebook, Youtube, Twitter, Shield, Heart, MessageCircle } from 'lucide-react';
import { fetchPublicSettings } from '../../api/settings.js';
import {
  DEFAULT_INSTAGRAM_URL,
  DEFAULT_WHATSAPP_NUMBER,
  SECONDARY_PHONE_NUMBER,
  buildWhatsAppOrderUrl,
} from '../../utils/social.js';

export const Footer = () => {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const { data: settingsData } = useQuery({
    queryKey: ['publicSettings'],
    queryFn: fetchPublicSettings,
  });

  const siteSettings = settingsData?.data || {};
  const instagramUrl = siteSettings.social?.instagram || DEFAULT_INSTAGRAM_URL;
  const whatsappNumber = siteSettings.contact?.whatsapp || DEFAULT_WHATSAPP_NUMBER;
  const whatsappChatUrl = buildWhatsAppOrderUrl(
    whatsappNumber,
    'Namaste OKHARIINDIA! I would like to connect / order from your pure collection.'
  );

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!newsletterEmail) return;
    setSubscribed(true);
    setNewsletterEmail('');
    setTimeout(() => setSubscribed(false), 5000);
  };

  return (
    <footer className="bg-brand-forest text-brand-cream border-t border-brand-forest-dark">
      {/* Top Banner / Newsletter */}
      <div className="border-b border-white/10 py-5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <span className="text-[11px] uppercase tracking-widest text-brand-gold font-semibold">
              The Harvest Circle
            </span>
            <h3 className="font-serif text-xl sm:text-2xl font-bold mt-0.5 text-brand-cream">
              Pure Traditional Flavours, Straight to Your Inbox
            </h3>
            <p className="text-xs sm:text-sm text-brand-cream/70 mt-0.5 max-w-xl">
              Subscribe for ancestral spice secrets, wellness guides, and exclusive festive harvest offers.
            </p>
          </div>

          <form onSubmit={handleSubscribe} className="w-full md:w-auto flex-shrink-0 flex max-w-md">
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              required
              className="bg-white/10 text-brand-cream placeholder:text-brand-cream/50 text-xs sm:text-sm px-3.5 py-2.5 rounded-l-lg border border-white/20 focus:outline-none focus:ring-1 focus:ring-brand-gold w-full sm:w-64"
            />
            <button
              type="submit"
              className="bg-brand-gold hover:brightness-105 text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-r-lg transition-colors flex-shrink-0"
            >
              {subscribed ? 'Subscribed!' : 'Join Us'}
            </button>
          </form>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 md:py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 md:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-2.5">
            <Link to="/" className="inline-block">
              <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-brand-cream">
                OKHARI<span className="text-brand-gold">INDIA</span>
              </span>
              <p className="font-hindi text-xs text-brand-gold font-medium mt-0.5">
                हमारे खेतों से आपके घर तक
              </p>
            </Link>

            <p className="text-xs text-brand-cream/75 leading-relaxed max-w-sm">
              Premium Spices Brand — परंपरा से जुड़ाव, गुणवत्ता से पहचान। Stone-ground and traditionally pounded spices sourced directly from native Indian farms.
            </p>

            {/* FSSAI License Pill (only shown when a verified license number is configured) */}
            {siteSettings.fssaiNumber && siteSettings.fssaiNumber !== '10023011000123' && (
              <div className="inline-flex items-center gap-2 bg-white/5 border border-white/15 px-2.5 py-1 rounded-lg text-xs">
                <Shield className="w-3.5 h-3.5 text-brand-gold" />
                <span>
                  FSSAI Lic. No: <strong className="text-brand-gold">{siteSettings.fssaiNumber}</strong>
                </span>
              </div>
            )}

            {/* Contact details */}
            <div className="space-y-1.5 pt-1 text-xs text-brand-cream/80">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-brand-gold flex-shrink-0 mt-0.5" />
                <span>
                  236 P.H. No. 72, House No. 189 to End, Dhamangaon, Betul, Madhya Pradesh - 460220
                </span>
              </div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <Phone className="w-4 h-4 text-brand-gold flex-shrink-0" />
                <a
                  href={`tel:${(siteSettings.contact?.phone || DEFAULT_WHATSAPP_NUMBER).replace(/\s+/g, '')}`}
                  className="hover:text-brand-gold transition-colors"
                >
                  {siteSettings.contact?.phone || DEFAULT_WHATSAPP_NUMBER}
                </a>
                <span className="text-brand-cream/40">|</span>
                <a
                  href={`tel:${SECONDARY_PHONE_NUMBER.replace(/\s+/g, '')}`}
                  className="hover:text-brand-gold transition-colors"
                >
                  {SECONDARY_PHONE_NUMBER}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-brand-gold flex-shrink-0" />
                <a
                  href="mailto:okhariindia@gmail.com"
                  className="hover:text-brand-gold transition-colors"
                >
                  okhariindia@gmail.com
                </a>
              </div>
            </div>
          </div>

          {/* Categories Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-brand-gold mb-2.5">
              Our Harvest
            </h4>
            <ul className="space-y-1.5 text-xs text-brand-cream/80 font-medium">
              <li>
                <Link to="/category/spices" className="hover:text-brand-gold transition-colors">
                  Pure Spices (मसाले)
                </Link>
              </li>
              <li>
                <Link to="/category/makhana" className="hover:text-brand-gold transition-colors">
                  Roasted Makhana (मखाना)
                </Link>
              </li>
              <li>
                <Link to="/category/tea" className="hover:text-brand-gold transition-colors">
                  Teas & Kadak Chai (चाय)
                </Link>
              </li>
              <li>
                <Link to="/category/wellness" className="hover:text-brand-gold transition-colors">
                  Moringa & Wellness (आरोग्य)
                </Link>
              </li>
              <li>
                <Link to="/category/premium" className="hover:text-brand-gold transition-colors">
                  Cardamom & Saffron (इलायची)
                </Link>
              </li>
              <li>
                <Link to="/category/water" className="hover:text-brand-gold transition-colors">
                  Himalayan Spring Water (जल)
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick & B2B Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-brand-gold mb-2.5">
              Explore & B2B
            </h4>
            <ul className="space-y-1.5 text-xs text-brand-cream/80 font-medium">
              <li>
                <Link to="/our-story" className="hover:text-brand-gold transition-colors">
                  Our Story & Heritage
                </Link>
              </li>
              <li>
                <Link to="/founder" className="hover:text-brand-gold transition-colors">
                  Founder
                </Link>
              </li>
              <li>
                <Link to="/gifting" className="hover:text-brand-gold transition-colors">
                  Gift & Corporate
                </Link>
              </li>
              <li>
                <Link to="/partner" className="hover:text-brand-gold transition-colors">
                  Partner With Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-brand-gold transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care & Policies */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-brand-gold mb-2.5">
              Customer Care
            </h4>
            <ul className="space-y-1.5 text-xs text-brand-cream/80 font-medium">
              <li>
                <Link to="/policies/shipping" className="hover:text-brand-gold transition-colors">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link to="/policies/returns" className="hover:text-brand-gold transition-colors">
                  Returns & Refunds
                </Link>
              </li>
              <li>
                <Link to="/policies/privacy" className="hover:text-brand-gold transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/policies/terms" className="hover:text-brand-gold transition-colors">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-brand-gold transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link to="/account/orders" className="hover:text-brand-gold transition-colors">
                  Track Your Order
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-6 pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-brand-cream/60">
          <div className="flex items-center gap-1.5">
            <span>© {new Date().getFullYear()} OKHARIINDIA. All Rights Reserved. Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
            <span>for Bharat & the World.</span>
          </div>

          {/* Social Links */}
          <div className="flex items-center space-x-4 text-brand-cream/80">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-pink-400 transition-colors flex items-center gap-1"
              aria-label="Instagram"
              title="Follow on Instagram"
            >
              <Instagram className="w-4 h-4" />
            </a>
            <a
              href={whatsappChatUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#25D366] transition-colors flex items-center gap-1"
              aria-label="WhatsApp"
              title="Order or Chat on WhatsApp"
            >
              <MessageCircle className="w-4 h-4" />
            </a>
            {siteSettings.social?.facebook && (
              <a
                href={siteSettings.social.facebook}
                target="_blank"
                rel="noreferrer"
                className="hover:text-brand-gold transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="w-4 h-4" />
              </a>
            )}
            {siteSettings.social?.youtube && (
              <a
                href={siteSettings.social.youtube}
                target="_blank"
                rel="noreferrer"
                className="hover:text-brand-gold transition-colors"
                aria-label="YouTube"
              >
                <Youtube className="w-4 h-4" />
              </a>
            )}
            {siteSettings.social?.x && (
              <a
                href={siteSettings.social.x}
                target="_blank"
                rel="noreferrer"
                className="hover:text-brand-gold transition-colors"
                aria-label="Twitter / X"
              >
                <Twitter className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

