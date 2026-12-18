import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Send,
  ImagePlus,
  Loader2,
  MessageSquareMore,
  X,
  Bot,
  User,
  MapPin,
  Sprout,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { streamAssistantEndpoint } from '../services/api';
import ActionPlanCard from '../components/ActionPlanCard';
import LanguageSelector from '../components/LanguageSelector';

export default function AssistantPage() {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const { language, setLanguage } = useLanguage();
  const { showToast } = useToast();

  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [cropName, setCropName] = useState('');
  const [location, setLocation] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [running, setRunning] = useState(false);

  const chatEndRef = useRef(null);

  useEffect(() => {
    if (profile && !location) {
      const savedLoc = [profile.district, profile.state].filter(Boolean).join(', ');
      if (savedLoc) setLocation(savedLoc);
    }
  }, [profile]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, running]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    const trimmed = question.trim();
    if (!trimmed) {
      showToast(t('assistant.emptyQuestionError'), 'error');
      return;
    }

    const userMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      cropName: cropName.trim(),
      location: location.trim(),
      imagePreview,
      imageName: imageFile?.name || '',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setQuestion('');
    setRunning(true);

    try {
      const formData = new FormData();
      formData.append('question', trimmed);
      formData.append('cropName', cropName.trim());
      formData.append('location', location.trim());
      formData.append('language', language);
      if (imageFile) {
        formData.append('image', imageFile);
      }

      setImageFile(null);
      setImagePreview('');

      await streamAssistantEndpoint('/assistant/query/stream', {
        body: formData,
        isFormData: true,
        onEvent: (event, data) => {
          if (event === 'requires_input') {
            setMessages((prev) => [
              ...prev,
              {
                id: `a-${Date.now()}`,
                role: 'assistant',
                type: 'follow_up',
                followUpQuestion: data.followUpQuestion,
                timestamp: new Date().toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              },
            ]);
          } else if (event === 'complete') {
            setMessages((prev) => [
              ...prev,
              {
                id: `a-${Date.now()}`,
                role: 'assistant',
                type: 'action_plan',
                actionPlan: data.actionPlan,
                timestamp: new Date().toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              },
            ]);
          } else if (event === 'error') {
            const msg = data.error || t('assistant.unableComplete');
            showToast(msg, 'error');
            setMessages((prev) => [
              ...prev,
              {
                id: `a-${Date.now()}`,
                role: 'assistant',
                type: 'error',
                text: msg,
                timestamp: new Date().toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              },
            ]);
          }
        },
      });
    } catch (err) {
      const errMsg = err?.message || t('assistant.requestFailed');
      showToast(errMsg, 'error');
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          type: 'error',
          text: errMsg,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">{t('assistant.title')}</h1>
          <p className="text-xs sm:text-sm text-slate-500">{t('assistant.subtitle')}</p>
        </div>

        <LanguageSelector value={language} onChange={setLanguage} />
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col min-h-[620px] max-h-[80vh]">
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {messages.length === 0 ? (
            <div className="h-full min-h-[340px] flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-3 py-10">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 text-[#14532d] flex items-center justify-center">
                <Bot className="w-6 h-6" />
              </div>
              <h2 className="font-semibold text-slate-900 text-base">
                {t('assistant.emptyTitle')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                {t('assistant.emptyDesc')}
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              if (msg.role === 'user') {
                return (
                  <div key={msg.id} className="flex justify-end gap-2.5">
                    <div className="max-w-[85%] rounded-xl bg-[#14532d] text-white px-4 py-3 space-y-2 shadow-xs">
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                      {msg.imagePreview && (
                        <img
                          src={msg.imagePreview}
                          alt={msg.imageName || 'Uploaded crop'}
                          className="h-32 rounded-lg border border-white/20 object-cover"
                        />
                      )}
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-emerald-100">
                        {msg.cropName && (
                          <span>{t('assistant.cropTag', { crop: msg.cropName })}</span>
                        )}
                        {msg.location && (
                          <span>• {t('assistant.locationTag', { location: msg.location })}</span>
                        )}
                        <span>• {msg.timestamp}</span>
                      </div>
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center shrink-0 mt-1">
                      <User className="w-4 h-4" />
                    </div>
                  </div>
                );
              }

              return (
                <div key={msg.id} className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 text-[#14532d] flex items-center justify-center shrink-0 mt-1">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-2">
                    {msg.type === 'follow_up' && (
                      <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                          <MessageSquareMore className="w-4 h-4" />
                          {t('assistant.needMoreInfo')}
                        </div>
                        <p className="text-sm text-amber-950">{msg.followUpQuestion}</p>
                        <p className="text-xs text-amber-800">{t('assistant.followUpHint')}</p>
                      </div>
                    )}

                    {msg.type === 'error' && (
                      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                        {msg.text}
                      </div>
                    )}

                    {msg.type === 'action_plan' && <ActionPlanCard plan={msg.actionPlan} />}
                  </div>
                </div>
              );
            })
          )}

          {running && (
            <div className="flex items-center gap-2.5 text-xs text-slate-500 pl-10">
              <Loader2 className="w-4 h-4 animate-spin text-[#14532d]" />
              <span>{t('assistant.preparing')}</span>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <form
          onSubmit={handleSubmit}
          className="border-t border-slate-200 bg-[#f7f8f6]/70 p-3.5 sm:p-4 space-y-3 rounded-b-xl"
        >
          <div className="grid sm:grid-cols-2 gap-2.5">
            <div className="relative">
              <Sprout className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                placeholder={t('assistant.cropPlaceholder')}
                className="w-full rounded-lg border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
            <div className="relative">
              <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={t('assistant.locationPlaceholder')}
                className="w-full rounded-lg border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          {imagePreview && (
            <div className="flex items-center gap-2.5 bg-white border border-slate-200 rounded-lg p-2 w-fit">
              <img
                src={imagePreview}
                alt="Attachment preview"
                className="w-10 h-10 rounded object-cover"
              />
              <span className="text-xs text-slate-700 max-w-[180px] truncate">
                {imageFile?.name}
              </span>
              <button
                type="button"
                onClick={() => {
                  setImageFile(null);
                  setImagePreview('');
                }}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label={t('assistant.removeImage')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="flex items-end gap-2">
            <label
              className="p-2.5 rounded-lg border border-slate-300 bg-white text-slate-600 hover:text-[#14532d] hover:border-emerald-400 transition-colors cursor-pointer shrink-0"
              title={t('assistant.attachTooltip')}
            >
              <ImagePlus className="w-4 h-4" />
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>

            <textarea
              rows={2}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              placeholder={t('assistant.inputPlaceholder')}
              className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />

            <button
              type="submit"
              disabled={running}
              className="px-4 py-2.5 rounded-lg bg-[#14532d] text-white text-sm font-semibold hover:bg-[#166534] disabled:opacity-60 inline-flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
            >
              {running ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">{t('assistant.send')}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
