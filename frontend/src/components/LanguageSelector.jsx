import { Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../context/LanguageContext';

const LANG_CODES = ['en', 'hi', 'or'];

export default function LanguageSelector({ value, onChange, className = '' }) {
  const { t } = useTranslation();
  const { language, setLanguage } = useLanguage();
  const active = value || language;

  const handleChange = (code) => {
    if (onChange) onChange(code);
    else setLanguage(code);
  };

  return (
    <div
      className={`inline-flex items-center gap-0.5 bg-slate-100 border border-slate-200 rounded-lg p-0.5 ${className}`}
      role="group"
      aria-label={t('common.language')}
    >
      <Globe className="w-3.5 h-3.5 text-slate-500 ml-2 mr-1 hidden sm:block shrink-0" />
      {LANG_CODES.map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => handleChange(code)}
          className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
            active === code
              ? 'bg-white text-[#14532d] shadow-xs font-semibold'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {t(`common.languages.${code}`)}
        </button>
      ))}
    </div>
  );
}
