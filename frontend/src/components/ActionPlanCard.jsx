import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CheckCircle2,
  ClipboardCheck,
  CloudRain,
  BookOpen,
  AlertCircle,
  ExternalLink,
  PhoneCall,
} from 'lucide-react';
import SafetyDisclaimer from './SafetyDisclaimer';
import ApprovalModal from './ApprovalModal';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function ActionPlanCard({ plan, onApproved }) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [approving, setApproving] = useState(false);
  const [approved, setApproved] = useState(Boolean(plan?.userApproved || plan?.user_approved));

  if (!plan) return null;

  const info = plan.informationCollected || plan.information_collected || {};
  const weather = plan.weatherObservations || plan.weather_observations || {};
  const verifiedInfo = plan.verifiedAgriculturalInfo || plan.verified_agricultural_info || [];
  const immediateSteps = plan.immediateSteps || plan.immediate_steps || [];
  const laterPrecautions = plan.laterPrecautions || plan.later_precautions || [];
  const sources = plan.sourcesUsed || plan.sources_used || [];

  const handleConfirmApprove = async () => {
    setApproving(true);
    try {
      await api.post(`/history/action-plans/${plan.id}/approve`);
      setApproved(true);
      setModalOpen(false);
      showToast(t('actionPlan.approvedToast'));
      onApproved?.(plan.id);
    } catch (err) {
      showToast(err?.response?.data?.error || t('actionPlan.approveFailed'), 'error');
    } finally {
      setApproving(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold text-sm text-slate-900">{t('actionPlan.title')}</h3>
          {plan.generatedBy && (
            <p className="text-[11px] text-slate-500">
              {t('actionPlan.engine', { engine: plan.generatedBy })}
            </p>
          )}
        </div>

        {plan.id &&
          (approved ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-[#14532d] text-xs font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              {t('actionPlan.savedApproved')}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14532d] text-white hover:bg-[#166534] text-xs font-semibold transition-colors cursor-pointer"
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              {t('actionPlan.approveSave')}
            </button>
          ))}
      </div>

      <div className="p-5 space-y-5 text-sm">
        <div className="grid sm:grid-cols-2 gap-3.5">
          <div className="rounded-lg bg-[#f7f8f6] border border-slate-200/80 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
              {t('actionPlan.problemIdentified')}
            </p>
            <p className="text-sm font-medium text-slate-900">
              {plan.problemIdentified || plan.problem_identified}
            </p>
          </div>
          <div className="rounded-lg bg-[#f7f8f6] border border-slate-200/80 p-3.5 text-xs text-slate-700 space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
              {t('actionPlan.contextCollected')}
            </p>
            <p>
              <span className="font-semibold">{t('actionPlan.cropLabel')}</span>{' '}
              {info.crop || plan.crop_name || t('common.notSpecified')}
            </p>
            <p>
              <span className="font-semibold">{t('actionPlan.locationLabel')}</span>{' '}
              {info.location || plan.location || t('common.notSpecified')}
            </p>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            {t('actionPlan.possibleExplanation')}
          </h4>
          <p className="text-sm text-slate-700 leading-relaxed">
            {plan.possibleExplanation || plan.possible_explanation}
          </p>
        </div>

        {weather?.summary && (
          <div className="rounded-lg border border-sky-200/80 bg-sky-50/50 p-3.5 space-y-1.5">
            <h4 className="text-xs font-semibold text-sky-950 flex items-center gap-1.5">
              <CloudRain className="w-4 h-4 text-sky-700" />
              {t('actionPlan.weatherObservations')}
            </h4>
            <p className="text-xs text-slate-800">{weather.summary}</p>
            {Array.isArray(weather.risks) && weather.risks.length > 0 && (
              <ul className="list-disc list-inside text-xs text-slate-700 space-y-0.5">
                {weather.risks.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-3.5">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#14532d] mb-2.5">
              {t('actionPlan.immediateSteps')}
            </h4>
            <ol className="space-y-2">
              {immediateSteps.map((step, idx) => (
                <li key={idx} className="text-xs sm:text-sm text-slate-800 flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#14532d] text-white text-[11px] font-semibold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2.5">
              {t('actionPlan.longerTermPrecautions')}
            </h4>
            <ul className="space-y-2">
              {laterPrecautions.map((item, idx) => (
                <li key={idx} className="text-xs sm:text-sm text-slate-700 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {verifiedInfo.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#14532d]" />
              {t('actionPlan.verifiedReferences')}
            </h4>
            <div className="space-y-2">
              {verifiedInfo.map((item, idx) => (
                <div key={idx} className="rounded-lg border border-slate-200 p-3 bg-[#f7f8f6]/60">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-900">{item.title}</p>
                    {item.url && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#14532d] hover:underline shrink-0"
                      >
                        {t('common.source')} <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">{item.institution}</p>
                  <p className="text-xs text-slate-700 mt-1">{item.summary}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-lg border border-orange-200 bg-orange-50/60 p-3.5 flex items-start gap-2.5">
          <PhoneCall className="w-4 h-4 text-orange-700 shrink-0 mt-0.5" />
          <div className="text-xs text-orange-950">
            <span className="font-semibold">{t('actionPlan.contactExpertLabel')} </span>
            {plan.whenToContactKvk || plan.when_to_contact_kvk}
          </div>
        </div>

        {(plan.uncertaintyNote || plan.uncertainty_note) && (
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 flex items-start gap-2 text-xs text-slate-700">
            <AlertCircle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <p>
              <span className="font-semibold text-slate-900">
                {t('actionPlan.confidenceUncertaintyLabel')}{' '}
              </span>
              {plan.uncertaintyNote || plan.uncertainty_note}
            </p>
          </div>
        )}

        {sources.length > 0 && (
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
              {t('actionPlan.sourcesUsed')}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {sources.map((src, idx) => (
                <a
                  key={idx}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] bg-white border border-slate-200 hover:border-emerald-400 text-slate-700 hover:text-[#14532d] px-2.5 py-1 rounded-md transition-colors"
                >
                  <span>{src.title}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ))}
            </div>
          </div>
        )}

        <SafetyDisclaimer compact />
      </div>

      <ApprovalModal
        open={modalOpen}
        title={t('actionPlan.modalTitle')}
        description={t('actionPlan.modalDescription')}
        confirmLabel={t('actionPlan.modalConfirm')}
        loading={approving}
        onConfirm={handleConfirmApprove}
        onCancel={() => setModalOpen(false)}
      />
    </div>
  );
}
