import React, { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { HelpCircle, Mail, Phone, MapPin, Send, CheckCircle } from 'lucide-react';
import { useLocale } from '../context/LocaleContext';

export default function StaticPages() {
  const { pathname } = useLocation();
  const { t } = useLocale();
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
            <h1 className="text-3xl font-extrabold text-slate-800">{t('about.title')}</h1>
            {t('about.paragraphs').map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        );

      case '/contact':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 space-y-6 text-sm text-slate-600">
              <h1 className="text-3xl font-extrabold text-slate-800">{t('contact.title')}</h1>
              <p>{t('contact.description')}</p>
              
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <MapPin className="w-5 h-5 text-orange-600 shrink-0" />
                  <div>
                    <p className="font-bold text-slate-800">{t('contact.headOffice')}</p>
                    <p>Sonkach Road, Near Baba Market, Pipalrawan, MP - 455118</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Phone className="w-5 h-5 text-orange-600" />
                  <div>
                    <p className="font-bold text-slate-800">{t('contact.callUs')}</p>
                    <p>+91 7722871198</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Mail className="w-5 h-5 text-orange-600" />
                  <div>
                    <p className="font-bold text-slate-800">{t('contact.emailAddress')}</p>
                    <p>support@divyastore.com</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-2 bg-white border border-orange-50/50 rounded-3xl p-6 md:p-8">
              <h3 className="font-bold text-slate-800 text-base mb-6">{t('contact.sendMessage')}</h3>
              {contactSuccess && (
                <div className="bg-green-50 border border-green-100 text-green-700 text-xs p-3.5 rounded-xl flex items-center gap-2 mb-4">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span>{t('contact.messageSuccess')}</span>
                </div>
              )}
              <form onSubmit={handleContactSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-500 mb-1 font-semibold">{t('contact.name')}</label>
                    <input
                      type="text"
                      required
                      className="w-full p-2.5 border border-slate-200 rounded-lg text-xs"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1 font-semibold">{t('contact.email')}</label>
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
                  <label className="block text-slate-500 mb-1 font-semibold">{t('contact.message')}</label>
                  <textarea
                    rows={5}
                    required
                    placeholder={t('contact.placeholder')}
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-xs"
                    value={contactMsg}
                    onChange={(e) => setContactMsg(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-2.5 px-6 rounded-lg flex items-center gap-1.5 cursor-pointer text-xs"
                >
                  <Send className="w-3.5 h-3.5" /> {t('contact.submit')}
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
              {t('faq.title')}
            </h1>

            <div className="space-y-4 text-slate-600 text-sm">
              {t('faq.items').map((item, index) => (
                <div key={index} className="bg-white border border-slate-100 rounded-xl p-5">
                  <h4 className="font-bold text-slate-800 text-sm mb-2">{item.question}</h4>
                  <p>{item.answer}</p>
                </div>
              ))}
            </div>
          </div>
        );

      case '/privacy':
        return (
          <div className="space-y-6 text-slate-600 text-sm leading-relaxed max-w-3xl">
            <h1 className="text-3xl font-extrabold text-slate-800">{t('privacy.title')}</h1>
            {t('privacy.paragraphs').map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        );

      case '/terms':
        return (
          <div className="space-y-6 text-slate-600 text-sm leading-relaxed max-w-3xl">
            <h1 className="text-3xl font-extrabold text-slate-800">{t('terms.title')}</h1>
            {t('terms.paragraphs').map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        );

      case '/return':
        return (
          <div className="space-y-6 text-slate-600 text-sm leading-relaxed max-w-3xl">
            <h1 className="text-3xl font-extrabold text-slate-800">{t('return.title')}</h1>
            {t('return.paragraphs').map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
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
