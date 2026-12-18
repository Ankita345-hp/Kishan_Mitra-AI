import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Bot,
  Camera,
  CloudSun,
  Landmark,
  MapPin,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Pencil,
  Droplets,
  Wind,
  CloudRain,
  MessageSquare,
  FileText,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { SkeletonCard } from '../components/Skeleton';

export default function DashboardPage() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { user, profile, refreshProfile } = useAuth();
  const { showToast } = useToast();

  const [weather, setWeather] = useState(null);
  const [weatherError, setWeatherError] = useState('');
  const [weatherLoading, setWeatherLoading] = useState(false);

  const [historyLoading, setHistoryLoading] = useState(true);
  const [history, setHistory] = useState({
    queries: [],
    analyses: [],
    actionPlans: [],
  });

  const [editingLoc, setEditingLoc] = useState(false);
  const [locForm, setLocForm] = useState({
    district: profile?.district || '',
    state: profile?.state || '',
  });
  const [savingLoc, setSavingLoc] = useState(false);

  const savedLocation = [profile?.district, profile?.state].filter(Boolean).join(', ');

  const getGreetingText = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('dashboard.goodMorning');
    if (hour < 17) return t('dashboard.goodAfternoon');
    return t('dashboard.goodEvening');
  };

  useEffect(() => {
    if (profile) {
      setLocForm({
        district: profile.district || '',
        state: profile.state || '',
      });
    }
  }, [profile]);

  useEffect(() => {
    const loadHistory = async () => {
      setHistoryLoading(true);
      try {
        const histRes = await api.get('/history');
        setHistory({
          queries: histRes.data.queries || [],
          analyses: histRes.data.analyses || [],
          actionPlans: histRes.data.actionPlans || [],
        });
      } catch {
        // Leave empty arrays cleanly
      } finally {
        setHistoryLoading(false);
      }
    };
    loadHistory();
  }, []);

  useEffect(() => {
    const loadWeather = async () => {
      if (!savedLocation) {
        setWeather(null);
        setWeatherError('');
        return;
      }
      setWeatherLoading(true);
      setWeatherError('');
      try {
        const primaryCrop = profile?.primary_crops?.[0] || '';
        const wRes = await api.get('/weather', {
          params: { location: savedLocation, cropName: primaryCrop, language },
        });
        setWeather(wRes.data);
      } catch (err) {
        setWeather(null);
        setWeatherError(err?.response?.data?.error || t('dashboard.weatherLoadError'));
      } finally {
        setWeatherLoading(false);
      }
    };
    loadWeather();
  }, [savedLocation, language]);

  const handleSaveLocation = async (e) => {
    e.preventDefault();
    if (!locForm.district.trim() || !locForm.state.trim()) {
      showToast(t('dashboard.locationRequiredError'), 'error');
      return;
    }
    setSavingLoc(true);
    try {
      await api.put('/profile', {
        district: locForm.district.trim(),
        state: locForm.state.trim(),
      });
      await refreshProfile();
      setEditingLoc(false);
      showToast(t('dashboard.locationUpdated'));
    } catch (err) {
      showToast(err?.response?.data?.error || t('dashboard.locationUpdateFailed'), 'error');
    } finally {
      setSavingLoc(false);
    }
  };

  const totalHistoryCount =
    history.queries.length + history.analyses.length + history.actionPlans.length;

  const rainNext24h = weather?.dailyForecast?.[0]?.precipitationSumMm ?? null;
  const rainProb = weather?.dailyForecast?.[0]?.precipitationProbabilityMax ?? null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* A. Welcome Section */}
      <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {getGreetingText()}, {user?.full_name || t('dashboard.farmerFallback')}
          </h1>
          <p className="text-sm text-slate-600">{t('dashboard.welcomeSubtitle')}</p>

          <div className="pt-1 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg">
              <MapPin className="w-3.5 h-3.5 text-[#14532d]" />
              {savedLocation || t('dashboard.locationNotSet')}
            </span>
            <button
              type="button"
              onClick={() => setEditingLoc((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532d] hover:underline cursor-pointer"
            >
              <Pencil className="w-3 h-3" />
              {editingLoc
                ? t('common.cancel')
                : savedLocation
                  ? t('dashboard.editLocation')
                  : t('dashboard.setLocation')}
            </button>
          </div>

          {editingLoc && (
            <form onSubmit={handleSaveLocation} className="flex flex-wrap items-center gap-2 pt-2">
              <input
                type="text"
                value={locForm.district}
                onChange={(e) => setLocForm({ ...locForm, district: e.target.value })}
                placeholder={t('dashboard.districtPlaceholder')}
                required
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              <input
                type="text"
                value={locForm.state}
                onChange={(e) => setLocForm({ ...locForm, state: e.target.value })}
                placeholder={t('dashboard.statePlaceholder')}
                required
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              <button
                type="submit"
                disabled={savingLoc}
                className="px-3.5 py-1.5 rounded-lg bg-[#14532d] text-white text-xs font-semibold hover:bg-[#166534] cursor-pointer"
              >
                {savingLoc ? t('common.saving') : t('dashboard.saveLocation')}
              </button>
            </form>
          )}
        </div>

        <Link
          to="/assistant"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#14532d] text-white text-sm font-semibold hover:bg-[#166534] transition-colors shadow-xs shrink-0"
        >
          <Bot className="w-4 h-4" />
          {t('common.askAiAssistant')}
        </Link>
      </section>

      {/* B. Quick Action Cards */}
      <section className="grid md:grid-cols-3 gap-5">
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs hover:border-emerald-300 transition-colors flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-100 text-[#14532d] flex items-center justify-center">
              <Camera className="w-5 h-5" />
            </div>
            <h2 className="font-semibold text-slate-900 text-base">
              {t('dashboard.cardCropTitle')}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {t('dashboard.cardCropDesc')}
            </p>
          </div>
          <Link
            to="/crop-health"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14532d] hover:text-emerald-700"
          >
            {t('dashboard.cardCropBtn')}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs hover:border-emerald-300 transition-colors flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-100 text-[#14532d] flex items-center justify-center">
              <CloudSun className="w-5 h-5" />
            </div>
            <h2 className="font-semibold text-slate-900 text-base">
              {t('dashboard.cardWeatherTitle')}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {t('dashboard.cardWeatherDesc')}
            </p>
          </div>
          <Link
            to="/weather"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14532d] hover:text-emerald-700"
          >
            {t('dashboard.cardWeatherBtn')}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs hover:border-emerald-300 transition-colors flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-100 text-[#14532d] flex items-center justify-center">
              <Landmark className="w-5 h-5" />
            </div>
            <h2 className="font-semibold text-slate-900 text-base">
              {t('dashboard.cardSchemesTitle')}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {t('dashboard.cardSchemesDesc')}
            </p>
          </div>
          <Link
            to="/schemes"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14532d] hover:text-emerald-700"
          >
            {t('dashboard.cardSchemesBtn')}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* C. Weather Overview & D. Recent Activity */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5">
          {weatherLoading ? (
            <SkeletonCard lines={4} />
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-slate-900 flex items-center gap-2 text-base">
                  <CloudSun className="w-4.5 h-4.5 text-[#14532d]" />
                  {t('dashboard.weatherOverview')}
                </h2>
                <Link to="/weather" className="text-xs font-semibold text-[#14532d] hover:underline">
                  {t('dashboard.fullForecast')}
                </Link>
              </div>

              {!savedLocation ? (
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-xs text-slate-600 space-y-2">
                  <p>{t('dashboard.setLocationPrompt')}</p>
                  <button
                    type="button"
                    onClick={() => setEditingLoc(true)}
                    className="text-[#14532d] font-semibold hover:underline cursor-pointer"
                  >
                    {t('dashboard.setLocationNow')}
                  </button>
                </div>
              ) : weatherError ? (
                <div className="rounded-lg bg-red-50 border border-red-200 p-3.5 text-xs text-red-800 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{weatherError}</span>
                </div>
              ) : weather ? (
                <div className="space-y-4">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <p className="text-3xl font-bold text-slate-900">
                        {weather.current.temperatureC}°C
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {weather.locationResolved.name}
                        {weather.locationResolved.state ? `, ${weather.locationResolved.state}` : ''}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-md bg-emerald-50 text-[#14532d] text-xs font-semibold">
                      {weather.current.condition}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-slate-100">
                    <div className="p-2.5 rounded-lg bg-[#f7f8f6]">
                      <div className="flex items-center gap-1 text-[11px] text-slate-500">
                        <Droplets className="w-3.5 h-3.5 text-sky-600" />
                        {t('dashboard.humidity')}
                      </div>
                      <p className="text-sm font-semibold text-slate-900 mt-1">
                        {weather.current.humidityPercent}%
                      </p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#f7f8f6]">
                      <div className="flex items-center gap-1 text-[11px] text-slate-500">
                        <Wind className="w-3.5 h-3.5 text-slate-600" />
                        {t('dashboard.wind')}
                      </div>
                      <p className="text-sm font-semibold text-slate-900 mt-1">
                        {weather.current.windSpeedKmh} km/h
                      </p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#f7f8f6]">
                      <div className="flex items-center gap-1 text-[11px] text-slate-500">
                        <CloudRain className="w-3.5 h-3.5 text-indigo-600" />
                        {t('dashboard.rainForecast')}
                      </div>
                      <p className="text-sm font-semibold text-slate-900 mt-1">
                        {rainNext24h !== null ? `${rainNext24h} mm` : '—'}
                        {rainProb !== null ? ` (${rainProb}%)` : ''}
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </section>

        <section className="lg:col-span-7">
          {historyLoading ? (
            <SkeletonCard lines={5} />
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-slate-900 text-base">
                  {t('dashboard.recentActivity')}
                </h2>
                {totalHistoryCount > 0 && (
                  <Link
                    to="/history"
                    className="text-xs font-semibold text-[#14532d] hover:underline"
                  >
                    {t('dashboard.viewFullHistory')}
                  </Link>
                )}
              </div>

              {totalHistoryCount === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-[#f7f8f6]/70 py-10 px-6 text-center space-y-3">
                  <div className="w-10 h-10 rounded-full bg-white border border-slate-200 text-slate-400 flex items-center justify-center mx-auto">
                    <MessageSquare className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {t('dashboard.emptyTitle')}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">{t('dashboard.emptySubtitle')}</p>
                  </div>
                  <Link
                    to="/assistant"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#14532d] text-white text-xs font-semibold hover:bg-[#166534] transition-colors"
                  >
                    <Bot className="w-3.5 h-3.5" />
                    {t('common.askAiAssistant')}
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {history.queries.slice(0, 2).map((q) => (
                    <div
                      key={`q-${q.id}`}
                      className="p-3.5 rounded-lg border border-slate-200/80 bg-[#f7f8f6]/60 flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <MessageSquare className="w-4 h-4 text-[#14532d] shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">{q.question}</p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {t('dashboard.queryLabel')} • {q.crop_name || t('dashboard.generalCrop')} •{' '}
                            {new Date(q.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 capitalize shrink-0">
                        {q.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                  ))}

                  {history.analyses.slice(0, 2).map((a) => (
                    <div
                      key={`a-${a.id}`}
                      className="p-3.5 rounded-lg border border-slate-200/80 bg-[#f7f8f6]/60 flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <Camera className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">
                            {t('dashboard.cropCheckPrefix', { crop: a.crop_name })}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {new Date(a.created_at).toLocaleDateString()} •{' '}
                            {t('dashboard.confidenceLabel', {
                              level: a.confidence_level || t('history.uncertain'),
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}

                  {history.actionPlans.slice(0, 2).map((p) => (
                    <div
                      key={`p-${p.id}`}
                      className="p-3.5 rounded-lg border border-slate-200/80 bg-[#f7f8f6]/60 flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <FileText className="w-4 h-4 text-[#14532d] shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">
                            {p.problem_identified}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {t('dashboard.actionPlanLabel')} •{' '}
                            {new Date(p.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      {p.user_approved && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#14532d] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md shrink-0">
                          <CheckCircle2 className="w-3 h-3" /> {t('dashboard.savedBadge')}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
