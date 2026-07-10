import React, { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { HelpCircle, Mail, Phone, MapPin, Send, CheckCircle } from 'lucide-react';

export default function StaticPages() {
  const { pathname } = useLocation();
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMsg, setContactMsg] = useState('');
  const [contactSuccess, setContactSuccess] = useState(false);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setContactSuccess(true);
    setContactName('');
    setContactEmail('');
    setContactMsg('');
    setTimeout(() => setContactSuccess(false), 5000);
  };

  const renderContent = () => {
    switch (pathname) {
      case '/about':
        return (
          <div className="space-y-6 text-slate-600 text-sm leading-relaxed max-w-3xl">
            <h1 className="text-3xl font-extrabold text-slate-800">About Kumrawat Store</h1>
            <p>
              Welcome to <strong>Kumrawat Store</strong>, your sacred and organic companion. Founded in 2020, we started with a simple vision: to make authentic, premium-quality Pujan Samagri and pure, chemical-free groceries accessible to every home.
            </p>
            <p>
              In Indian traditions, prayers and kitchens are considered the heart of a home. We believe that what you use in worship and what you cook in the kitchen should be of the utmost purity. Therefore, we source our herbs, camphor, and grains directly from specialized local farms that follow natural extraction methods.
            </p>
            <h3 className="font-bold text-slate-800 text-base pt-2">Our Promises:</h3>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>100% Organic Grains & Dals:</strong> Strictly sourced, unpolished, and chemical-free.</li>
              <li><strong>Aromatic Purity:</strong> Incense and Bhimseni Kapoor containing zero chemical fillers.</li>
              <li><strong>Secure & Sanitized Packaging:</strong> Packed carefully to preserve organic shelf life and sacredness.</li>
            </ul>
          </div>
        );

      case '/contact':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 space-y-6 text-sm text-slate-600">
              <h1 className="text-3xl font-extrabold text-slate-800">Contact Us</h1>
              <p>Have questions about festival packages, bulk pricing, or order shipments? Get in touch with us.</p>
              
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <MapPin className="w-5 h-5 text-orange-600 shrink-0" />
                  <div>
                    <p className="font-bold text-slate-800">Head Office</p>
                    <p>Sonckach Road, Near Baba Market, Pipalrawan, MP - 455118</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Phone className="w-5 h-5 text-orange-600" />
                  <div>
                    <p className="font-bold text-slate-800">Call Us</p>
                    <p>+91 7722871198</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Mail className="w-5 h-5 text-orange-600" />
                  <div>
                    <p className="font-bold text-slate-800">Email Address</p>
                    <p>support@divyastore.com</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-2 bg-white border border-orange-50/50 rounded-3xl p-6 md:p-8">
              <h3 className="font-bold text-slate-800 text-base mb-6">Send Us a Message</h3>
              {contactSuccess && (
                <div className="bg-green-50 border border-green-100 text-green-700 text-xs p-3.5 rounded-xl flex items-center gap-2 mb-4">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span>Message sent successfully! Our customer support will respond within 24 hours.</span>
                </div>
              )}
              <form onSubmit={handleContactSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-500 mb-1 font-semibold">Your Name</label>
                    <input
                      type="text"
                      required
                      className="w-full p-2.5 border border-slate-200 rounded-lg text-xs"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1 font-semibold">Email Address</label>
                    <input
                      type="email"
                      required
                      className="w-full p-2.5 border border-slate-200 rounded-lg text-xs"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-500 mb-1 font-semibold">Message</label>
                  <textarea
                    rows={5}
                    required
                    placeholder="Describe your inquiry..."
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-xs"
                    value={contactMsg}
                    onChange={(e) => setContactMsg(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-2.5 px-6 rounded-lg flex items-center gap-1.5 cursor-pointer text-xs"
                >
                  <Send className="w-3.5 h-3.5" /> Send Message
                </button>
              </form>
            </div>
          </div>
        );

      case '/faq':
        return (
          <div className="space-y-6 max-w-3xl">
            <h1 className="text-3xl font-extrabold text-slate-800 mb-8 flex items-center gap-2">
              <HelpCircle className="w-7 h-7 text-orange-600" />
              Frequently Asked Questions (FAQ)
            </h1>

            <div className="space-y-4 text-slate-600 text-sm">
              <div className="bg-white border border-slate-100 rounded-xl p-5">
                <h4 className="font-bold text-slate-800 text-sm mb-2">Q1: How do you guarantee the purity of Hawan Samagri and Camphor?</h4>
                <p>We source raw materials from sustainable local suppliers in the Himalayan foothills. Our Bhimseni Camphor is pure, and our Hawan herbs contain zero chemical additives or artificial perfumes.</p>
              </div>

              <div className="bg-white border border-slate-100 rounded-xl p-5">
                <h4 className="font-bold text-slate-800 text-sm mb-2">Q2: What is the delivery timeframe for orders?</h4>
                <p>Orders are dispatched within 24 hours of placement. Standard shipping takes 3-5 business days depending on your location. Express shipping is also available in select tier-1 cities.</p>
              </div>

              <div className="bg-white border border-slate-100 rounded-xl p-5">
                <h4 className="font-bold text-slate-800 text-sm mb-2">Q3: Are your grocery pulses polished?</h4>
                <p>No, all our pulses, dals, and grains are completely unpolished and organic. This preserves their dietary fibers, vitamins, and natural nutty flavor.</p>
              </div>
            </div>
          </div>
        );

      case '/privacy':
        return (
          <div className="space-y-6 text-slate-600 text-sm leading-relaxed max-w-3xl">
            <h1 className="text-3xl font-extrabold text-slate-800">Privacy Policy</h1>
            <p>At Kumrawat Store, we value your privacy. We collect billing details, shipping addresses, phone numbers, and email accounts solely to process your transactions and improve your user experience.</p>
            <p>Your details are safely encrypted and are never shared or sold to third-party marketing companies.</p>
          </div>
        );

      case '/terms':
        return (
          <div className="space-y-6 text-slate-600 text-sm leading-relaxed max-w-3xl">
            <h1 className="text-3xl font-extrabold text-slate-800">Terms & Conditions</h1>
            <p>By using Kumrawat Store, you agree to comply with our purchasing policies. Prices, product packaging, and stock availability are subject to change. Order cancellations are accepted before shipment dispatch.</p>
          </div>
        );

      case '/return':
        return (
          <div className="space-y-6 text-slate-600 text-sm leading-relaxed max-w-3xl">
            <h1 className="text-3xl font-extrabold text-slate-800">Return & Refund Policy</h1>
            <p>We provide a 7-day hassle-free return policy for unused products. If you receive damaged packaging or incorrect items (e.g. wrong grain size), request a return in your profile panel or contact our support team at <strong>support@divyastore.com</strong> for a prompt refund.</p>
          </div>
        );

      default:
        return <p>Page not found</p>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-left">
      {renderContent()}
    </div>
  );
}
