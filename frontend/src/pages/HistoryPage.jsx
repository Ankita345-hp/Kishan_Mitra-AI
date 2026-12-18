import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  History as HistoryIcon,
  Camera,
  ClipboardList,
  Search,
  Bot,
  Calendar,
} from 'lucide-react';
import { api } from '../services/api';
import ActionPlanCard from '../components/ActionPlanCard';
import { SkeletonCard } from '../components/Skeleton';

export default function HistoryPage() {
  const { t } = useTranslation();
  const [tab, setTab] = useState('plans');
  const [search, setSearch] = useState('');
  const [dateRange, setDateRange] = useState('all');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    queries: [],
    analyses: [],
    actionPlans: [],
  });

  const loadHistory = async () => {
    setLoading(true);
    try {
      const res = await api.get('/history');
      setData({
        queries: res.data.queries || [],
        analyses: res.data.analyses || [],
        actionPlans: res.data.actionPlans || [],
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const matchesFilters = (createdAt, textFields = []) => {
    if (dateRange !== 'all' && createdAt) {
      const days = dateRange === '7d' ? 7 : 30;
      const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
      if (new Date(createdAt).getTime() < cutoff) return false;
    }
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return textFields.some((f) => String(f || '').toLowerCase().includes(q));
  };

  const filteredPlans = useMemo(
    () =>
      data.actionPlans.filter((p) =>
        matchesFilters(p.created_at, [p.problem_identified, p.crop_name, p.location])
      ),
    [data.actionPlans, search, dateRange]
  );

  const filteredQueries = useMemo(
    () =>
      data.queries.filter((q) =>
        matchesFilters(q.created_at, [q.question, q.crop_name, q.location])
      ),
    [data.queries, search, dateRange]
  );

  const filteredAnalyses = useMemo(
    () =>
      data.analyses.filter((a) =>
        matchesFilters(a.created_at, [
          a.crop_name,
          a.symptom_description,
          ...(a.visible_symptoms || []),
        ])
      ),
    [data.analyses, search, dateRange]
  );

  const EmptyBlock = ({ title, subtitle, to = '/assistant', ctaLabel }) => (
    <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-3 shadow-xs">
      <p className="text-sm font-semibold text-slate-900">{title}</p>
      <p className="text-xs text-slate-500">{subtitle}</p>
      <Link
        to={to}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#14532d] text-white text-xs font-semibold hover:bg-[#166534]"
      >
        <Bot className="w-3.5 h-3.5" />
        {ctaLabel || t('common.askAiAssistant')}
      </Link>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t('history.title')}</h1>
        <p className="text-sm text-slate-500 mt-0.5">{t('history.subtitle')}</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs grid sm:grid-cols-12 gap-3">
        <div className="sm:col-span-8 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('history.searchPlaceholder')}
            className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>
        <div className="sm:col-span-4 relative">
          <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            <option value="all">{t('history.allDates')}</option>
            <option value="7d">{t('history.last7Days')}</option>
            <option value="30d">{t('history.last30Days')}</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          {
            id: 'plans',
            label: t('history.tabPlans', { count: filteredPlans.length }),
            icon: ClipboardList,
          },
          {
            id: 'queries',
            label: t('history.tabQueries', { count: filteredQueries.length }),
            icon: HistoryIcon,
          },
          {
            id: 'analyses',
            label: t('history.tabAnalyses', { count: filteredAnalyses.length }),
            icon: Camera,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                tab === item.id
                  ? 'bg-[#14532d] border-[#14532d] text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="space-y-4">
          <SkeletonCard lines={4} />
          <SkeletonCard lines={4} />
        </div>
      ) : (
        <>
          {tab === 'plans' && (
            <div className="space-y-5">
              {filteredPlans.length === 0 ? (
                <EmptyBlock
                  title={t('history.emptyPlansTitle')}
                  subtitle={t('history.emptyPlansDesc')}
                />
              ) : (
                filteredPlans.map((plan) => (
                  <ActionPlanCard key={plan.id} plan={plan} onApproved={loadHistory} />
                ))
              )}
            </div>
          )}

          {tab === 'queries' && (
            <div className="space-y-3">
              {filteredQueries.length === 0 ? (
                <EmptyBlock
                  title={t('history.emptyQueriesTitle')}
                  subtitle={t('history.emptyQueriesDesc')}
                />
              ) : (
                filteredQueries.map((q) => (
                  <div
                    key={q.id}
                    className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-sm text-slate-900">{q.question}</p>
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#14532d] capitalize">
                        {q.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {t('history.cropMeta', {
                        crop: q.crop_name || t('common.notSpecified'),
                        location: q.location || t('common.notSpecified'),
                        date: new Date(q.created_at).toLocaleString(),
                      })}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'analyses' && (
            <div className="grid md:grid-cols-2 gap-5">
              {filteredAnalyses.length === 0 ? (
                <div className="md:col-span-2">
                  <EmptyBlock
                    title={t('history.emptyAnalysesTitle')}
                    subtitle={t('history.emptyAnalysesDesc')}
                    to="/crop-health"
                    ctaLabel={t('history.askCropHealthBtn')}
                  />
                </div>
              ) : (
                filteredAnalyses.map((a) => (
                  <div
                    key={a.id}
                    className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-slate-900 text-sm">{a.crop_name}</h3>
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800">
                        {a.confidence_level || t('history.uncertain')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {new Date(a.created_at).toLocaleString()}
                    </p>
                    {a.visible_symptoms?.length > 0 && (
                      <p className="text-xs text-slate-700">
                        <strong>{t('history.visibleSymptomsLabel')} </strong>
                        {a.visible_symptoms.join(', ')}
                      </p>
                    )}
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {a.uncertainty_explanation}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
