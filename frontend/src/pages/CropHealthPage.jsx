import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Camera,
  UploadCloud,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  PhoneCall,
  X,
  ExternalLink,
  BookOpen,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import SafetyDisclaimer from '../components/SafetyDisclaimer';
import LanguageSelector from '../components/LanguageSelector';

const CROP_OPTIONS = [
  { value: 'Rice (Paddy)', key: 'rice' },
  { value: 'Tomato', key: 'tomato' },
  { value: 'Wheat', key: 'wheat' },
  { value: 'Brinjal', key: 'brinjal' },
  { value: 'Chilli', key: 'chilli' },
  { value: 'Potato', key: 'potato' },
  { value: 'Groundnut', key: 'groundnut' },
  { value: 'Maize', key: 'maize' },
  { value: 'Okra', key: 'okra' },
  { value: 'Pulses', key: 'pulses' },
];

export default function CropHealthPage() {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const { language, setLanguage } = useLanguage();
  const { showToast } = useToast();

  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [dragActive, setDragActive] = useState(false);

  const [selectedCrop, setSelectedCrop] = useState('');
  const [customCrop, setCustomCrop] = useState('');
  const [location, setLocation] = useState('');
  const [symptomDescription, setSymptomDescription] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [knowledgeSources, setKnowledgeSources] = useState([]);

  useEffect(() => {
    if (profile && !location) {
      const savedLoc = [profile.district, profile.state].filter(Boolean).join(', ');
      if (savedLoc) setLocation(savedLoc);
    }
  }, [profile]);

  const effectiveCropName =
    selectedCrop === '__other__' ? customCrop.trim() : selectedCrop.trim();

  const attachFile = (file) => {
    if (!file) return;
    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
      showToast(t('cropHealth.invalidFileType'), 'error');
      return;
    }
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
    setError('');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer?.files?.[0];
    attachFile(file);
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!imageFile) {
      setError(t('cropHealth.missingImageError'));
      return;
    }
    if (!effectiveCropName) {
      setError(t('cropHealth.missingCropError'));
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);
    setKnowledgeSources([]);

    try {
      const formData = new FormData();
      formData.append('image', imageFile);
      formData.append('cropName', effectiveCropName);
      formData.append(
        'symptomDescription',
        [location ? `Location: ${location}` : '', symptomDescription.trim()]
          .filter(Boolean)
          .join(' | ')
      );
      formData.append('language', language);

      const [analysisRes, knowledgeRes] = await Promise.allSettled([
        api.post('/crop-analysis/analyze', formData),
        api.get('/knowledge/search', {
          params: {
            q: symptomDescription.trim() || 'crop disease management',
            crop: effectiveCropName,
            location,
            language,
          },
        }),
      ]);

      if (knowledgeRes.status === 'fulfilled') {
        const k = knowledgeRes.value.data;
        const combined = [
          ...(k.verifiedGuides || []).map((g) => ({
            title: `${g.title} — ${g.institution}`,
            url: g.url,
          })),
          ...(k.liveReferences || []).slice(0, 2).map((r) => ({
            title: r.title,
            url: r.url,
          })),
        ];
        setKnowledgeSources(combined);
      }

      if (analysisRes.status === 'fulfilled') {
        setResult(analysisRes.value.data);
      } else {
        const err = analysisRes.reason;
        const resp = err?.response?.data;
        if (resp?.analysis) {
          setResult(resp);
        }
        setError(resp?.error || t('cropHealth.analysisFailed'));
      }
    } finally {
      setLoading(false);
    }
  };

  const analysis = result?.analysis;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t('cropHealth.title')}</h1>
          <p className="text-sm text-slate-500 mt-0.5">{t('cropHealth.subtitle')}</p>
        </div>
        <LanguageSelector value={language} onChange={setLanguage} />
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleAnalyze}
          className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t('cropHealth.photoLabel')}
            </label>
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-6 cursor-pointer text-center transition-colors ${
                dragActive
                  ? 'border-[#14532d] bg-emerald-50/70'
                  : 'border-slate-300 hover:border-emerald-500 bg-[#f7f8f6]/70'
              }`}
            >
              <UploadCloud className="w-8 h-8 text-[#14532d] mb-2" />
              <span className="text-sm font-semibold text-slate-900">
                {imageFile ? imageFile.name : t('cropHealth.dropText')}
              </span>
              <span className="text-xs text-slate-500 mt-1">{t('cropHealth.fileHint')}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => attachFile(e.target.files?.[0])}
                className="hidden"
              />
            </label>
          </div>

          {preview && (
            <div className="relative">
              <img
                src={preview}
                alt="Uploaded crop preview"
                className="w-full h-52 object-cover rounded-lg border border-slate-200"
              />
              <button
                type="button"
                onClick={() => {
                  setImageFile(null);
                  setPreview('');
                }}
                className="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-900/75 text-white hover:bg-slate-900 cursor-pointer"
                aria-label={t('cropHealth.removeImage')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t('cropHealth.cropSelection')}
            </label>
            <select
              value={selectedCrop}
              onChange={(e) => setSelectedCrop(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              <option value="">{t('cropHealth.selectCropOption')}</option>
              {CROP_OPTIONS.map((crop) => (
                <option key={crop.value} value={crop.value}>
                  {t(`cropHealth.crops.${crop.key}`)}
                </option>
              ))}
              <option value="__other__">{t('cropHealth.otherCropOption')}</option>
            </select>
          </div>

          {selectedCrop === '__other__' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t('cropHealth.specifyCropLabel')}
              </label>
              <input
                type="text"
                required
                value={customCrop}
                onChange={(e) => setCustomCrop(e.target.value)}
                placeholder={t('cropHealth.specifyCropPlaceholder')}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t('cropHealth.locationLabel')}
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={t('cropHealth.locationPlaceholder')}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t('cropHealth.symptomLabel')}
            </label>
            <textarea
              rows={3}
              value={symptomDescription}
              onChange={(e) => setSymptomDescription(e.target.value)}
              placeholder={t('cropHealth.symptomPlaceholder')}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-[#14532d] text-white font-semibold text-sm hover:bg-[#166534] disabled:opacity-60 flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
            {loading ? t('cropHealth.analyzingBtn') : t('cropHealth.analyzeBtn')}
          </button>
        </form>

        <div className="lg:col-span-7 space-y-5">
          {!analysis ? (
            <div className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-2 shadow-xs">
              <Camera className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-900">{t('cropHealth.readyTitle')}</p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                {t('cropHealth.readyDesc')}
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="font-bold text-lg text-slate-900">
                    {t('cropHealth.assessmentFor', { crop: analysis.crop_name })}
                  </h2>
                  <p className="text-xs text-slate-500">{t('cropHealth.notConfirmedNote')}</p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 border border-amber-200 text-amber-900">
                  {t('cropHealth.confidenceBadge', {
                    level: analysis.confidence_level || t('history.uncertain'),
                  })}
                </span>
              </div>

              {result?.imageQualityAdequate === false && (
                <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  <strong>{t('cropHealth.photoClarityLabel')} </strong>
                  {result.photoFeedback || t('cropHealth.photoUnclearFallback')}
                </div>
              )}

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  {t('cropHealth.visibleSymptoms')}
                </h3>
                {analysis.visible_symptoms?.length ? (
                  <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
                    {analysis.visible_symptoms.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-500">{t('cropHealth.noSymptoms')}</p>
                )}
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  {t('cropHealth.possibleIssues')}
                </h3>
                {analysis.possible_issues?.length ? (
                  <div className="space-y-2.5">
                    {analysis.possible_issues.map((issue, idx) => (
                      <div key={idx} className="p-3.5 rounded-lg bg-[#f7f8f6] border border-slate-200">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-sm text-slate-900">{issue.name}</span>
                          <span className="text-[11px] font-semibold text-[#14532d] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                            {t('cropHealth.confidenceItem', { level: issue.confidence })}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                          {issue.reasoning}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">{t('cropHealth.noIssues')}</p>
                )}
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                <strong className="text-slate-900">{t('cropHealth.aiUncertaintyLabel')} </strong>
                {analysis.uncertainty_explanation}
              </div>

              {analysis.safe_next_steps?.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                    {t('cropHealth.recommendedSteps')}
                  </h3>
                  <ul className="space-y-2">
                    {analysis.safe_next_steps.map((step, i) => (
                      <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="p-4 rounded-lg bg-orange-50/70 border border-orange-200 flex items-start gap-2.5 text-orange-950">
                <PhoneCall className="w-4 h-4 text-orange-700 shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <p className="font-semibold">{t('cropHealth.whenToContact')}</p>
                  <p className="mt-1">{analysis.when_to_contact_expert}</p>
                </div>
              </div>

              {knowledgeSources.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-[#14532d]" />
                    {t('cropHealth.infoSources')}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {knowledgeSources.map((src, i) => (
                      <a
                        key={i}
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs bg-white border border-slate-200 hover:border-emerald-400 text-slate-700 hover:text-[#14532d] px-2.5 py-1.5 rounded-lg"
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
          )}
        </div>
      </div>
    </div>
  );
}
