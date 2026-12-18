import { ShieldAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function SafetyDisclaimer({ compact = false }) {
  const { t } = useTranslation();

  return (
    <div
      className={`rounded-xl border border-amber-200/80 bg-amber-50/70 text-amber-950 ${
        compact ? 'px-3.5 py-2.5 text-xs' : 'p-4 text-sm'
      } flex items-start gap-2.5`}
    >
      <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
      <p className="leading-relaxed">
        <span className="font-semibold">{t('common.advisoryPrefix')} </span>
        {t('common.disclaimer')}
      </p>
    </div>
  );
}
