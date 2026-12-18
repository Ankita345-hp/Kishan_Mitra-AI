import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Bot,
  Camera,
  CloudSun,
  Landmark,
  ShieldCheck,
  Languages,
  Sprout,
  CheckCircle2,
  Compass,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { user } = useAuth();
  const { t } = useTranslation();

  const howItWorks = [
    { step: '01', title: t('landing.steps.s1Title'), desc: t('landing.steps.s1Desc') },
    { step: '02', title: t('landing.steps.s2Title'), desc: t('landing.steps.s2Desc') },
    { step: '03', title: t('landing.steps.s3Title'), desc: t('landing.steps.s3Desc') },
    { step: '04', title: t('landing.steps.s4Title'), desc: t('landing.steps.s4Desc') },
  ];

  const features = [
    { icon: Bot, title: t('landing.features.f1Title'), desc: t('landing.features.f1Desc') },
    { icon: Camera, title: t('landing.features.f2Title'), desc: t('landing.features.f2Desc') },
    { icon: CloudSun, title: t('landing.features.f3Title'), desc: t('landing.features.f3Desc') },
    { icon: Landmark, title: t('landing.features.f4Title'), desc: t('landing.features.f4Desc') },
    { icon: ShieldCheck, title: t('landing.features.f5Title'), desc: t('landing.features.f5Desc') },
    { icon: Languages, title: t('landing.features.f6Title'), desc: t('landing.features.f6Desc') },
  ];

  const benefits = [
    t('landing.benefits.b1'),
    t('landing.benefits.b2'),
    t('landing.benefits.b3'),
    t('landing.benefits.b4'),
  ];

  const languages = [
    {
      name: t('landing.languageSamples.enName'),
      native: 'English',
      sample: t('landing.languageSamples.enSample'),
    },
    {
      name: t('landing.languageSamples.hiName'),
      native: 'हिंदी',
      sample: t('landing.languageSamples.hiSample'),
    },
    {
      name: t('landing.languageSamples.orName'),
      native: 'ଓଡ଼ିଆ',
      sample: t('landing.languageSamples.orSample'),
    },
  ];

  return (
    <div className="bg-[#f7f8f6]">
      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-[#14532d] text-xs font-semibold">
              <Sprout className="w-3.5 h-3.5 text-emerald-600" />
              {t('landing.badge')}
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-bold text-slate-900 tracking-tight leading-[1.15]">
              {t('landing.heroTitle')}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              {t('landing.heroSubtitle')}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to={user ? '/dashboard' : '/auth?mode=signup'}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#14532d] text-white text-sm font-semibold hover:bg-[#166534] transition-colors shadow-xs"
              >
                {t('common.getStarted')}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#features"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
              >
                {t('landing.exploreFeatures')}
              </a>
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                {t('landing.trustWeather')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                {t('landing.trustIcar')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                {t('landing.trustLanguages')}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-[#f7f8f6] p-5 shadow-xs space-y-4">
              <div className="rounded-xl overflow-hidden border border-emerald-900/10 bg-[#14532d] relative">
                <svg
                  viewBox="0 0 480 210"
                  className="w-full h-auto block"
                  role="img"
                  aria-label={t('landing.fieldTag')}
                >
                  <defs>
                    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ecfdf5" />
                      <stop offset="100%" stopColor="#d1fae5" />
                    </linearGradient>
                  </defs>
                  <rect width="480" height="210" fill="url(#sky)" />
                  <circle cx="395" cy="48" r="24" fill="#fde68a" opacity="0.85" />
                  <path
                    d="M0 132 Q120 96 240 124 T480 112 L480 210 L0 210 Z"
                    fill="#10b981"
                    opacity="0.35"
                  />
                  <path
                    d="M0 150 Q140 118 280 144 T480 132 L480 210 L0 210 Z"
                    fill="#059669"
                    opacity="0.7"
                  />
                  <path
                    d="M0 170 Q170 146 330 166 T480 158 L480 210 L0 210 Z"
                    fill="#14532d"
                  />
                  <g stroke="#a7f3d0" strokeWidth="1.2" opacity="0.45" fill="none">
                    <path d="M24 185 Q160 165 320 182 T465 174" />
                    <path d="M12 198 Q180 178 350 194 T472 188" />
                  </g>
                </svg>
                <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 bg-white/95 backdrop-blur px-2.5 py-1 rounded-md text-[11px] font-semibold text-[#14532d] shadow-xs">
                  <Compass className="w-3.5 h-3.5 text-emerald-600" />
                  {t('landing.fieldTag')}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div className="bg-white rounded-xl border border-slate-200 p-3">
                  <Camera className="w-4 h-4 text-[#14532d] mb-1.5" />
                  <p className="text-xs font-semibold text-slate-900">
                    {t('landing.previewCropTitle')}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {t('landing.previewCropDesc')}
                  </p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-3">
                  <CloudSun className="w-4 h-4 text-[#14532d] mb-1.5" />
                  <p className="text-xs font-semibold text-slate-900">
                    {t('landing.previewWeatherTitle')}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {t('landing.previewWeatherDesc')}
                  </p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-3">
                  <Landmark className="w-4 h-4 text-[#14532d] mb-1.5" />
                  <p className="text-xs font-semibold text-slate-900">
                    {t('landing.previewSchemesTitle')}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {t('landing.previewSchemesDesc')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            {t('landing.workflowEyebrow')}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            {t('landing.workflowTitle')}
          </h2>
          <p className="text-sm text-slate-600 mt-2">{t('landing.workflowSubtitle')}</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {howItWorks.map((item) => (
            <div
              key={item.step}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:border-emerald-300 transition-colors"
            >
              <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-emerald-50 text-[#14532d] text-xs font-semibold">
                {t('landing.stepLabel', { num: item.step })}
              </span>
              <h3 className="font-semibold text-slate-900 mt-3 text-[15px]">{item.title}</h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Main Features */}
      <section id="features" className="bg-white border-y border-slate-200/80 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              {t('landing.featuresEyebrow')}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              {t('landing.featuresTitle')}
            </h2>
            <p className="text-sm text-slate-600 mt-2">{t('landing.featuresSubtitle')}</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-xl border border-slate-200 bg-[#f7f8f6]/50 p-6 hover:bg-white hover:border-emerald-300 transition-all"
                >
                  <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-100 text-[#14532d] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-slate-900 text-[15px]">{f.title}</h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits & Supported Languages */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200 p-7 shadow-xs space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              {t('landing.benefitsEyebrow')}
            </p>
            <h2 className="text-2xl font-bold text-slate-900 mt-1">
              {t('landing.benefitsTitle')}
            </h2>
          </div>
          <ul className="space-y-3">
            {benefits.map((b) => (
              <li key={b} className="flex items-start gap-2.5 text-sm text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200 p-7 shadow-xs space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              {t('landing.languagesEyebrow')}
            </p>
            <h2 className="text-2xl font-bold text-slate-900 mt-1">
              {t('landing.languagesTitle')}
            </h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            {languages.map((lang) => (
              <div
                key={lang.native}
                className="rounded-lg border border-slate-200 bg-[#f7f8f6] p-4 space-y-1.5"
              >
                <p className="text-xs font-semibold text-emerald-700">{lang.name}</p>
                <p className="text-base font-bold text-slate-900">{lang.native}</p>
                <p className="text-xs text-slate-600 leading-relaxed">{lang.sample}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Impact CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="rounded-2xl bg-[#14532d] text-white p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-200">
              <Users className="w-4 h-4" />
              {t('landing.impactBadge')}
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold">{t('landing.impactTitle')}</h2>
            <p className="text-sm text-emerald-100 leading-relaxed">{t('landing.impactDesc')}</p>
          </div>
          <Link
            to={user ? '/assistant' : '/auth?mode=signup'}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-white text-[#14532d] text-sm font-semibold hover:bg-emerald-50 transition-colors shrink-0"
          >
            {user ? t('landing.openAssistant') : t('landing.createFreeAccount')}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
