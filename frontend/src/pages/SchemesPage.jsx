import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Landmark,
  Search,
  ExternalLink,
  Bookmark,
  CheckCircle2,
  ShieldCheck,
  Info,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import ApprovalModal from '../components/ApprovalModal';
import { SkeletonCard } from '../components/Skeleton';

export default function SchemesPage() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [stateFilter, setStateFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [schemes, setSchemes] = useState([]);
  const [savedIds, setSavedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [disclaimer, setDisclaimer] = useState('');
  const [schemeToSave, setSchemeToSave] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadSchemes = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/schemes', {
        params: { state: stateFilter, category: categoryFilter, search, language },
      });
      setSchemes(data.schemes || []);
      setDisclaimer(data.disclaimer || '');
    } catch {
      showToast(t('schemes.loadError'), 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadSaved = async () => {
    if (!user) return;
    try {
      const { data } = await api.get('/schemes/saved');
      setSavedIds(new Set((data.savedSchemes || []).map((s) => s.scheme_id)));
    } catch {
      // ignore if unauthenticated
    }
  };

  useEffect(() => {
    loadSchemes();
  }, [stateFilter, categoryFilter, language]);

  useEffect(() => {
    loadSaved();
  }, [user]);

  const handleConfirmSave = async () => {
    if (!schemeToSave) return;
    setSaving(true);
    try {
      await api.post('/schemes/save', {
        schemeId: schemeToSave.id,
        schemeName: schemeToSave.name,
        state: schemeToSave.state,
        category: schemeToSave.category,
        officialUrl: schemeToSave.officialUrl,
      });
      setSavedIds((prev) => new Set([...prev, schemeToSave.id]));
      showToast(t('schemes.savedToast', { name: schemeToSave.name }));
      setSchemeToSave(null);
    } catch {
      showToast(t('schemes.saveError'), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t('schemes.title')}</h1>
        <p className="text-sm text-slate-500 mt-0.5">{t('schemes.subtitle')}</p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          loadSchemes();
        }}
        className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs grid sm:grid-cols-12 gap-3"
      >
        <div className="sm:col-span-5 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('schemes.searchPlaceholder')}
              className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#14532d] text-white text-sm font-semibold hover:bg-[#166534] shrink-0 cursor-pointer"
          >
            {t('schemes.searchBtn')}
          </button>
        </div>

        <div className="sm:col-span-3">
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            <option value="All">{t('schemes.stateAll')}</option>
            <option value="All India">{t('schemes.stateCentral')}</option>
            <option value="Odisha">{t('schemes.stateOdisha')}</option>
          </select>
        </div>

        <div className="sm:col-span-4">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            <option value="all">{t('schemes.catAll')}</option>
            <option value="small_marginal">{t('schemes.catSmallMarginal')}</option>
          </select>
        </div>
      </form>

      {disclaimer && (
        <div className="rounded-xl bg-white border border-slate-200 p-3.5 text-xs text-slate-600 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#14532d] shrink-0 mt-0.5" />
          <span>{disclaimer}</span>
        </div>
      )}

      {loading ? (
        <div className="grid md:grid-cols-2 gap-6">
          <SkeletonCard lines={5} />
          <SkeletonCard lines={5} />
        </div>
      ) : schemes.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-900">{t('schemes.emptyTitle')}</p>
          <p className="text-xs text-slate-500">{t('schemes.emptyDesc')}</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {schemes.map((s) => {
            const isSaved = savedIds.has(s.id);
            return (
              <div
                key={s.id}
                className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-100 text-[#14532d] flex items-center justify-center shrink-0 mt-0.5">
                        <Landmark className="w-4.5 h-4.5" />
                      </div>
                      <div>
                        <h2 className="font-semibold text-slate-900 text-base leading-snug">
                          {s.name}
                        </h2>
                        <p className="text-[11px] text-slate-500 mt-0.5">{s.sector}</p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {s.state}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-700">
                        <ShieldCheck className="w-3 h-3" /> {t('schemes.officialPortalBadge')}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">{s.description}</p>

                  <div className="text-xs space-y-2.5 pt-1 border-t border-slate-100">
                    <div>
                      <p className="font-semibold text-slate-900 mb-0.5">{t('schemes.benefits')}</p>
                      <ul className="list-disc list-inside text-slate-700 space-y-0.5">
                        {s.benefits.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p className="font-semibold text-slate-900 mb-0.5">
                        {t('schemes.eligibility')}
                      </p>
                      <ul className="list-disc list-inside text-slate-700 space-y-0.5">
                        {s.eligibility.map((el, i) => (
                          <li key={i}>{el}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p className="font-semibold text-slate-900 mb-0.5">
                        {t('schemes.requiredDocuments')}
                      </p>
                      <p className="text-slate-700">
                        {s.requiredDocuments?.length
                          ? s.requiredDocuments.join(', ')
                          : t('schemes.verifyDocs')}
                      </p>
                    </div>

                    <div>
                      <p className="font-semibold text-slate-900 mb-0.5">
                        {t('schemes.applicationSteps')}
                      </p>
                      <ol className="list-decimal list-inside text-slate-700 space-y-0.5">
                        {s.applicationProcess.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                  <a
                    href={s.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14532d] hover:underline"
                  >
                    {t('schemes.officialLink')} <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  {user &&
                    (isSaved ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532d] bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {t('schemes.saved')}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSchemeToSave(s)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:border-emerald-400 hover:text-[#14532d] transition-colors cursor-pointer"
                      >
                        <Bookmark className="w-3.5 h-3.5" /> {t('schemes.saveScheme')}
                      </button>
                    ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ApprovalModal
        open={Boolean(schemeToSave)}
        title={t('schemes.modalTitle')}
        description={t('schemes.modalDescription', { name: schemeToSave?.name || '' })}
        confirmLabel={t('schemes.modalConfirm')}
        loading={saving}
        onConfirm={handleConfirmSave}
        onCancel={() => setSchemeToSave(null)}
      />
    </div>
  );
}
