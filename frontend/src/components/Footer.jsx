import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';
import { useLocale } from '../context/LocaleContext';

const Facebook = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const Instagram = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const Twitter = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
  </svg>
);


export default function Footer() {
  const { t } = useLocale();

  return (
    <footer className="bg-slate-900 text-slate-300 mt-auto border-t-4 border-orange-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: About */}
          <div className="space-y-4">
            <span className="text-2xl font-bold bg-gradient-to-r from-orange-500 to-amber-400 bg-clip-text text-transparent">
              {t('footer.title')}
            </span>
            <p className="text-slate-400 text-sm leading-relaxed">
              {t('footer.description')}
            </p>
            <div className="flex space-x-4 pt-2">
              <a href="#" className="hover:text-orange-500 transition-colors"><Facebook className="w-5 h-5" /></a>
              <a href="#" className="hover:text-orange-500 transition-colors"><Instagram className="w-5 h-5" /></a>
              <a href="#" className="hover:text-orange-500 transition-colors"><Twitter className="w-5 h-5" /></a>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h3 className="text-white font-semibold text-sm tracking-wider uppercase mb-4">{t('footer.quickLinks')}</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/products" className="hover:text-orange-500 transition-colors">{t('footer.shopAllProducts')}</Link></li>
              <li><Link to="/blog" className="hover:text-orange-500 transition-colors">{t('footer.articlesBlog')}</Link></li>
              <li><Link to="/about" className="hover:text-orange-500 transition-colors">{t('footer.aboutUs')}</Link></li>
              <li><Link to="/contact" className="hover:text-orange-500 transition-colors">{t('footer.contactUs')}</Link></li>
              <li><Link to="/faq" className="hover:text-orange-500 transition-colors">{t('footer.faq')}</Link></li>
            </ul>
          </div>

          {/* Col 3: Customer Policies */}
          <div>
            <h3 className="text-white font-semibold text-sm tracking-wider uppercase mb-4">{t('footer.customerPolicies')}</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/privacy" className="hover:text-orange-500 transition-colors">{t('footer.privacyPolicy')}</Link></li>
              <li><Link to="/terms" className="hover:text-orange-500 transition-colors">{t('footer.termsConditions')}</Link></li>
              <li><Link to="/return" className="hover:text-orange-500 transition-colors">{t('footer.returnPolicy')}</Link></li>
            </ul>
          </div>

          {/* Col 4: Contact info */}
          <div className="space-y-3">
            <h3 className="text-white font-semibold text-sm tracking-wider uppercase mb-4">{t('footer.contactInfo')}</h3>
            <div className="flex items-start space-x-3 text-sm">
              <MapPin className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
              <span> Sonkach Road, Near Baba Market, Pipalrawan, MP - 455118</span>
            </div>
            <div className="flex items-center space-x-3 text-sm">
              <Phone className="w-5 h-5 text-orange-500 shrink-0" />
              <span>+91 7722871198</span>
            </div>
            <div className="flex items-center space-x-3 text-sm">
              <Mail className="w-5 h-5 text-orange-500 shrink-0" />
              <span>support@kumrawatstore.com</span>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-12 pt-6 text-center text-xs text-slate-500 flex flex-col sm:flex-row justify-between items-center gap-4">
          <span>&copy; {new Date().getFullYear()} Kumrawat Store. All rights reserved.</span>
          <span>{t('footer.madeWith')}</span>
        </div>
      </div>
    </footer>
  );
}
