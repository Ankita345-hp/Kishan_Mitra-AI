import { Sprout, PhoneCall } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import SafetyDisclaimer from './SafetyDisclaimer';

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-white border-t border-slate-200 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <SafetyDisclaimer compact />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pt-2">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#14532d] text-white flex items-center justify-center">
              <Sprout className="w-4 h-4" />
            </div>
            <div>
              <p className="font-semibold text-sm text-slate-900">{t('common.brand')}</p>
              <p className="text-xs text-slate-500">{t('common.slogan')}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-600">
            <Link to="/assistant" className="hover:text-[#14532d] transition-colors">
              {t('nav.assistant')}
            </Link>
            <Link to="/crop-health" className="hover:text-[#14532d] transition-colors">
              {t('nav.cropHealth')}
            </Link>
            <Link to="/weather" className="hover:text-[#14532d] transition-colors">
              {t('nav.weather')}
            </Link>
            <Link to="/schemes" className="hover:text-[#14532d] transition-colors">
              {t('nav.schemes')}
            </Link>
            <span className="inline-flex items-center gap-1.5 text-[#14532d] font-semibold">
              <PhoneCall className="w-3.5 h-3.5" />
              {t('common.helpline')}
            </span>
          </div>
        </div>

        <p className="text-xs text-slate-400 border-t border-slate-100 pt-4">
          {t('common.footerCopy', { year: new Date().getFullYear() })}
        </p>
      </div>
    </footer>
  );
}
