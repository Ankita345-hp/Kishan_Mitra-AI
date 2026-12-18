import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CloudSun,
  Droplets,
  Wind,
  Thermometer,
  Search,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  CloudRain,
  TrendingUp,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { SkeletonCard } from '../components/Skeleton';

export default function WeatherPage() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { profile } = useAuth();
  const savedLoc = [profile?.district, profile?.state].filter(Boolean).join(', ');

  const [location, setLocation] = useState(savedLoc || '');
  const [cropName, setCropName] = useState(profile?.primary_crops?.[0] || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);

  const fetchWeather = async (loc = location, crop = cropName, lang = language) => {
    if (!loc.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/weather', {
        params: { location: loc.trim(), cropName: crop.trim(), language: lang },
      });
      setData(res.data);
    } catch (err) {
      setData(null);
      setError(err?.response?.data?.error || t('weather.errorFallback'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const activeLoc = location || savedLoc;
    if (activeLoc) {
      if (!location && savedLoc) setLocation(savedLoc);
      fetchWeather(activeLoc, cropName || profile?.primary_crops?.[0] || '', language);
    }
  }, [savedLoc, language]);

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchWeather();
  };

  const maxForecastTemp = data?.dailyForecast?.length
    ? Math.max(...data.dailyForecast.map((d) => d.tempMax ?? 35), 40)
    : 45;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t('weather.title')}</h1>
        <p className="text-sm text-slate-500 mt-0.5">{t('weather.subtitle')}</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs grid sm:grid-cols-12 gap-3"
      >
        <div className="sm:col-span-6">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {t('weather.locationLabel')}
          </label>
          <input
            type="text"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder={t('weather.locationPlaceholder')}
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>
        <div className="sm:col-span-4">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {t('weather.cropLabel')}
          </label>
          <input
            type="text"
            value={cropName}
            onChange={(e) => setCropName(e.target.value)}
            placeholder={t('weather.cropPlaceholder')}
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>
        <div className="sm:col-span-2 flex items-end">
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 px-4 rounded-lg bg-[#14532d] text-white font-semibold text-sm hover:bg-[#166534] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            {t('weather.searchBtn')}
          </button>
        </div>
      </form>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-2.5">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">{t('weather.errorTitle')}</p>
            <p className="text-xs mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid md:grid-cols-2 gap-6">
          <SkeletonCard lines={4} />
          <SkeletonCard lines={4} />
        </div>
      ) : !data && !error ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-2 shadow-xs">
          <CloudSun className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-semibold text-slate-900">{t('weather.emptyTitle')}</p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">{t('weather.emptyDesc')}</p>
        </div>
      ) : data ? (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {data.locationResolved.name}
                  {data.locationResolved.state ? `, ${data.locationResolved.state}` : ''}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {t('weather.liveSource', { source: data.source })} •{' '}
                  {data.locationResolved.latitude.toFixed(2)}°N,{' '}
                  {data.locationResolved.longitude.toFixed(2)}°E
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#14532d] text-xs font-semibold">
                {data.current.condition}
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-[#f7f8f6] border border-slate-200/80">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Thermometer className="w-4 h-4 text-[#14532d]" />
                  {t('weather.temperature')}
                </div>
                <p className="text-2xl font-bold text-slate-900 mt-2">
                  {data.current.temperatureC}°C
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#f7f8f6] border border-slate-200/80">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Droplets className="w-4 h-4 text-sky-600" />
                  {t('weather.humidity')}
                </div>
                <p className="text-2xl font-bold text-slate-900 mt-2">
                  {data.current.humidityPercent}%
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#f7f8f6] border border-slate-200/80">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <CloudRain className="w-4 h-4 text-indigo-600" />
                  {t('weather.currentRain')}
                </div>
                <p className="text-2xl font-bold text-slate-900 mt-2">
                  {data.current.precipitationMm} mm
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#f7f8f6] border border-slate-200/80">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Wind className="w-4 h-4 text-slate-600" />
                  {t('weather.windSpeed')}
                </div>
                <p className="text-2xl font-bold text-slate-900 mt-2">
                  {data.current.windSpeedKmh} km/h
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h3 className="font-semibold text-slate-900 flex items-center gap-2 text-base">
              <TrendingUp className="w-4 h-4 text-[#14532d]" />
              {t('weather.trendsTitle')}
            </h3>

            <div className="grid sm:grid-cols-5 gap-3">
              {data.dailyForecast.map((d) => {
                const barWidth = Math.max(
                  15,
                  Math.min(100, Math.round(((d.tempMax ?? 25) / maxForecastTemp) * 100))
                );
                return (
                  <div
                    key={d.date}
                    className="p-3.5 rounded-xl bg-[#f7f8f6] border border-slate-200/80 space-y-2 text-xs"
                  >
                    <p className="font-semibold text-slate-900">{d.date}</p>
                    <p className="text-slate-600 truncate">{d.condition}</p>
                    <div>
                      <div className="flex justify-between text-[11px] font-medium text-slate-700 mb-1">
                        <span>{d.tempMin}°C</span>
                        <span>{d.tempMax}°C</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-600"
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                    </div>
                    <p className="text-[11px] text-sky-800 font-medium">
                      {t('weather.rainLine', {
                        mm: d.precipitationSumMm,
                        prob: d.precipitationProbabilityMax ?? 0,
                      })}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-3">
              <h3 className="font-semibold text-slate-900 text-base">
                {t('weather.insightsTitle')}
              </h3>
              {data.agriculturalRisks.map((risk, idx) => (
                <div
                  key={idx}
                  className={`p-3.5 rounded-lg border text-xs ${
                    risk.levelCode === 'high' || risk.level === 'High'
                      ? 'bg-red-50/70 border-red-200 text-red-900'
                      : risk.levelCode === 'moderate' || risk.level === 'Moderate'
                        ? 'bg-amber-50/70 border-amber-200 text-amber-900'
                        : 'bg-emerald-50/70 border-emerald-200 text-[#14532d]'
                  }`}
                >
                  <p className="font-semibold">
                    {t('weather.riskBadge', { type: risk.type, level: risk.level })}
                  </p>
                  <p className="mt-1 leading-relaxed">{risk.reason}</p>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-3">
              <h3 className="font-semibold text-slate-900 text-base">
                {cropName
                  ? t('weather.precautionsForCrop', { crop: cropName })
                  : t('weather.precautionsTitle')}
              </h3>
              <ul className="space-y-2.5">
                {data.precautions.map((p, idx) => (
                  <li key={idx} className="text-sm text-slate-700 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
