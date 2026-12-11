import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ChevronDown, HelpCircle, MessageSquare } from 'lucide-react';

export const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      q: 'What makes OKHARIINDIA spices different from commercial brands in supermarkets?',
      a: 'Most commercial brands use industrial high-speed hammer mills running at 6,000+ RPM. The extreme frictional heat burns away the natural volatile oils, aromas, and medicinal bio-compounds. At OKHARIINDIA, we slow-grind our whole spices using traditional stone rollers that stay cool. Furthermore, we never add artificial dyes, preservatives, or starch bulk fillers.',
    },
    {
      q: 'Why is your Lakadong Turmeric special?',
      a: 'Standard commercial turmeric has a curcumin percentage of just 2% to 3%. Our turmeric is single-origin harvested from the pristine Jaintia Hills of Meghalaya and naturally tests above 7% to 7.5% curcumin. It boasts an intense golden color and extraordinary anti-inflammatory potency.',
    },
    {
      q: 'Are all OKHARIINDIA products 100% vegetarian?',
      a: 'Yes, 100%. All our products carry the official Indian FSSAI green vegetarian indicator mark. They are strictly processed in clean vegetarian and hygienic facilities.',
    },
    {
      q: 'What are the delivery charges and timelines?',
      a: 'We offer FREE delivery across India for all orders above ₹999. For orders under ₹999, a flat delivery fee of ₹40 applies. Metro cities typically receive deliveries within 2-4 business days via BlueDart or Delhivery express couriers.',
    },
    {
      q: 'Do you offer Cash on Delivery (COD)?',
      a: 'Yes, Cash on Delivery is available across all serviceable Indian PIN codes. You can pay cash directly to the delivery executive when the parcel reaches your doorstep.',
    },
    {
      q: 'How should I store my spices after opening the packet?',
      a: 'Because our spices are 100% pure without anti-caking agents or chemical preservatives, we recommend transferring them into airtight glass, steel, or ceramic jars in a cool, dry pantry away from direct sunlight. Always use a clean dry spoon.',
    },
    {
      q: 'Can I order customized boxes for Diwali, weddings, or corporate events?',
      a: 'Yes! We specialize in bespoke handcrafted wooden boxes and luxury hampers customized with your company logo, greeting card, and product choice. Visit our "Gift & Corporate" page or message us on WhatsApp at +91 88202 80744.',
    },
  ];

  return (
    <>
      <Helmet>
        <title>Frequently Asked Questions — OKHARIINDIA</title>
        <meta
          name="description"
          content="Find answers to common questions about OKHARIINDIA spices, stone-grinding, Lakadong turmeric, shipping, COD, and corporate gifting."
        />
      </Helmet>

      <div className="bg-[#FAF6EE] border-b border-brand-subtle py-14 sm:py-20 text-center">
        <div className="max-w-3xl mx-auto px-4">
          <HelpCircle className="w-8 h-8 text-brand-gold mx-auto mb-2" />
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-brand-forest">
            Frequently Asked Questions
          </h1>
          <p className="font-hindi text-base sm:text-lg text-brand-gold font-medium mt-1">
            आपके सामान्य प्रश्नों के उत्तर
          </p>
          <p className="text-xs sm:text-sm text-ink-secondary mt-2">
            Everything you need to know about our ancestral spices, purity, and ordering process.
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 space-y-4">
        {faqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className="bg-white rounded-xl border border-brand-subtle overflow-hidden shadow-xs transition-all"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                className="w-full p-5 text-left flex items-center justify-between gap-4 transition-colors hover:bg-brand-cream/30"
              >
                <span className="font-serif text-sm sm:text-base font-bold text-brand-forest">
                  {faq.q}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-brand-gold flex-shrink-0 transition-transform duration-300 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-ink-secondary leading-relaxed border-t border-brand-subtle/50">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}

        {/* Still have questions card */}
        <div className="mt-12 p-6 sm:p-8 bg-[#FAF6EE] rounded-2xl border border-brand-subtle text-center space-y-3">
          <h3 className="font-serif text-lg font-bold text-brand-forest">
            Still have a question?
          </h3>
          <p className="text-xs text-ink-secondary max-w-sm mx-auto">
            Our customer care team is delighted to assist you with recommendations and queries.
          </p>
          <div className="pt-2">
            <a
              href="https://wa.me/918820280744"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-5 py-2.5 rounded-lg transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Chat with Us on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </>
  );
};

export default FAQ;

