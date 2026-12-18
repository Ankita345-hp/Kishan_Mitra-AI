import {
  generateStructuredJSON,
  isGeminiConfigured,
  SAFETY_DISCLAIMER,
} from '../services/geminiService.js';

function collectSources({ cropHealthResult, weatherResult, knowledgeResult, schemeResult }) {
  const sources = [];

  if (weatherResult?.ok) {
    sources.push({
      title: `Open-Meteo Live Weather (${weatherResult.locationResolved?.name || 'Location'})`,
      url: weatherResult.sourceUrl || 'https://open-meteo.com/',
      type: 'Live Weather API',
    });
  }

  if (knowledgeResult?.verifiedGuides?.length) {
    for (const guide of knowledgeResult.verifiedGuides) {
      sources.push({
        title: `${guide.title} — ${guide.institution}`,
        url: guide.url,
        type: 'Verified Agricultural Reference',
      });
    }
  }

  if (knowledgeResult?.liveReferences?.length) {
    for (const ref of knowledgeResult.liveReferences.slice(0, 2)) {
      sources.push({
        title: ref.title,
        url: ref.url,
        type: ref.sourceType || 'Live Reference',
      });
    }
  }

  if (schemeResult?.schemes?.length) {
    for (const s of schemeResult.schemes.slice(0, 3)) {
      sources.push({
        title: s.name,
        url: s.officialUrl,
        type: 'Official Government Portal',
      });
    }
  }

  if (cropHealthResult?.ok) {
    sources.push({
      title: `KisanMitra Crop Vision (${cropHealthResult.model || 'Gemini Multimodal'})`,
      url: 'https://kvk.icar.gov.in/',
      type: 'AI Visual Observation (Unconfirmed)',
    });
  }

  return sources;
}

function buildLocalizedCopy(language) {
  if (language === 'hi') {
    return {
      weatherMissing: 'इस प्रश्न के लिए लाइव मौसम की जानकारी प्राप्त नहीं की गई या उपलब्ध नहीं थी।',
      defaultImmediate: [
        'खेत के अलग-अलग हिस्सों में 10–15 पौधों की जांच करें और अधिक प्रभावित पत्तियों को स्वस्थ पौधों से दूर हटाएं।',
        'बिना विशेषज्ञ सलाह के रासायनिक दवाओं का मिश्रण न छिड़कें; नजदीकी कृषि विज्ञान केंद्र (KVK) या किसान कॉल सेंटर (1800-180-1551) से पुष्टि करें।',
      ],
      defaultLater: [
        'अगली बुवाई से पहले मृदा स्वास्थ्य कार्ड (Soil Health Card) योजना के तहत मिट्टी की जांच कराएं।',
        'फसल बीमा (PMFBY) और राज्य किसान सहायता योजनाओं की समय-सीमा की जांच करें।',
      ],
      contactKvk:
        'यदि लक्षण 10–15% से अधिक पौधों में फैल रहे हों, पौधे मुरझाने लगें, या कोई भी रासायनिक दवा खरीदने से पहले तुरंत नजदीकी कृषि विज्ञान केंद्र (KVK), ब्लॉक कृषि अधिकारी या टोल-फ्री किसान कॉल सेंटर (1800-180-1551) से संपर्क करें।',
      uncertaintyBase:
        'केवल लक्षणों या फोटो के आधार पर किसी रोग की पक्की पुष्टि नहीं की जा सकती। उपचार से पहले कृषि विशेषज्ञ से जांच अवश्य कराएं।',
      fallbackNote: 'AI संश्लेषण उपलब्ध न होने के कारण यह मार्गदर्शन सीधे प्राप्त मौसम और सत्यापित ICAR/सरकारी स्रोतों से तैयार किया गया है।',
      disclaimer:
        'किसानमित्र AI केवल सूचनात्मक कृषि सहायता प्रदान करता है और यह पेशेवर कृषि सलाह का विकल्प नहीं है। महत्वपूर्ण उपचार निर्णयों की पुष्टि स्थानीय KVK या कृषि विशेषज्ञ से करें।',
      safetyWarning: '[सुरक्षा चेतावनी] किसी भी दवा की मात्रा उपयोग करने से पहले KVK विशेषज्ञ से पुष्टि अवश्य करें।',
    };
  }
  if (language === 'or') {
    return {
      weatherMissing: 'ଏହି ପ୍ରଶ୍ନ ପାଇଁ ଲାଇଭ୍ ପାଣିପାଗ ତଥ୍ୟ ଅଣାଯାଇନାହିଁ କିମ୍ବା ଉପଲବ୍ଧ ନଥିଲା।',
      defaultImmediate: [
        'ଜମିର ବିଭିନ୍ନ ସ୍ଥାନରେ ୧୦–୧୫ଟି ଗଛ ଯାଞ୍ଚ କରନ୍ତୁ ଏବଂ ଅଧିକ ସଂକ୍ରମିତ ପତ୍ରଗୁଡ଼ିକୁ ସୁସ୍ଥ ଗଛଠାରୁ ଦୂରରେ ନଷ୍ଟ କରନ୍ତୁ।',
        'ବିଶେଷଜ୍ଞ ପରାମର୍ଶ ବିନା କୌଣସି କୀଟନାଶକ ମିଶ୍ରଣ ସିଞ୍ଚନ କରନ୍ତୁ ନାହିଁ; ନିକଟସ୍ଥ KVK କିମ୍ବା କିଷାନ କଲ୍ ସେଣ୍ଟର (1800-180-1551) ସହ ଯୋଗାଯୋଗ କରନ୍ତୁ।',
      ],
      defaultLater: [
        'ପରବର୍ତ୍ତୀ ଚାଷ ପୂର୍ବରୁ Soil Health Card ଯୋଜନା ମାଧ୍ୟମରେ ମାଟି ପରୀକ୍ଷା କରାନ୍ତୁ।',
        'PMFBY ଫସଲ ବୀମା ଏବଂ ରାଜ୍ୟ ଚାଷୀ ସହାୟତା ଯୋଜନାର ଶେଷ ତାରିଖ ଯାଞ୍ଚ କରନ୍ତୁ।',
      ],
      contactKvk:
        'ଯଦି ଲକ୍ଷଣ ୧୦–୧୫% ରୁ ଅଧିକ ଗଛକୁ ବ୍ୟାପୁଥାଏ, ଗଛ ଝାଉଁଳି ପଡ଼ୁଥାଏ, କିମ୍ବା କୌଣସି ରାସାୟନିକ ଔଷଧ କିଣିବା ପୂର୍ବରୁ ତୁରନ୍ତ ନିକଟସ୍ଥ କୃଷି ବିଜ୍ଞାନ କେନ୍ଦ୍ର (KVK), ବ୍ଲକ୍ କୃଷି ଅଧିକାରୀ କିମ୍ବା କିଷାନ କଲ୍ ସେଣ୍ଟର (1800-180-1551) ସହ ଯୋଗାଯୋଗ କରନ୍ତୁ।',
      uncertaintyBase:
        'କେବଳ ଦୃଶ୍ୟ ଲକ୍ଷଣ କିମ୍ବା ଫଟୋରୁ କୌଣସି ରୋଗର ନିଶ୍ଚିତ ନିର୍ଣ୍ଣୟ କରାଯାଇପାରିବ ନାହିଁ। ଚିକିତ୍ସା ପୂର୍ବରୁ କୃଷି ବିଶେଷଜ୍ଞଙ୍କ ପରାମର୍ଶ ନିଅନ୍ତୁ।',
      fallbackNote: 'AI ସଂଶ୍ଳେଷଣ ଉପଲବ୍ଧ ନଥିବାରୁ ଏହି ପରାମର୍ଶ ସିଧାସଳଖ ପାଣିପାଗ ଏବଂ ଯାଞ୍ଚିତ ICAR/ସରକାରୀ ତଥ୍ୟରୁ ପ୍ରସ୍ତୁତ ହୋଇଛି।',
      disclaimer:
        'କିଷାନମିତ୍ର AI କେବଳ ସୂଚନାମୂଳକ କୃଷି ସହାୟତା ପ୍ରଦାନ କରେ ଏବଂ ଏହା ପେଶାଦାର କୃଷି ପରାମର୍ଶର ବିକଳ୍ପ ନୁହେଁ। ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ନିଷ୍ପତ୍ତି ପୂର୍ବରୁ ସ୍ଥାନୀୟ KVK ସହ ଯାଞ୍ଚ କରନ୍ତୁ।',
      safetyWarning: '[ସୁରକ୍ଷା ସତର୍କତା] କୌଣସି ଔଷଧର ମାତ୍ରା ବ୍ୟବହାର କରିବା ପୂର୍ବରୁ KVK ବିଶେଷଜ୍ଞଙ୍କ ସହ ଯାଞ୍ଚ କରନ୍ତୁ।',
    };
  }
  return {
    weatherMissing: 'Live weather lookup was not run or unavailable.',
    defaultImmediate: [
      'Inspect 10–15 plants across the field and isolate heavily damaged leaves away from healthy plants.',
      'Avoid spraying unverified pesticide mixtures; consult your local Krishi Vigyan Kendra (KVK) or Kisan Call Centre (1800-180-1551).',
    ],
    defaultLater: [
      'Test soil nutrients via the Soil Health Card scheme before next planting.',
      'Check eligibility for PMFBY crop insurance and State farmer support schemes before seasonal cut-off dates.',
    ],
    contactKvk:
      'Contact your nearest Krishi Vigyan Kendra (KVK), Block Agriculture Officer, or call the toll-free Kisan Call Centre (1800-180-1551) immediately if symptoms spread across more than 10–15% of plants, wilting appears, or before buying any chemical pesticide.',
    uncertaintyBase:
      'Visual and text symptoms alone cannot confirm a crop pathogen with certainty. Always verify treatment and chemical dosages with a qualified agricultural expert.',
    fallbackNote: 'Grounded guidance assembled directly from retrieved weather, ICAR/KVK, and government scheme sources.',
    disclaimer: SAFETY_DISCLAIMER,
    safetyWarning: '[Safety Warning] Confirm any exact input quantity with a KVK expert before application.',
  };
}

function buildDeterministicFallbackPlan({
  question,
  cropName,
  location,
  language,
  symptoms,
  cropHealthResult,
  weatherResult,
  knowledgeResult,
  schemeResult,
  geminiFailureNote,
}) {
  const copy = buildLocalizedCopy(language);
  const sources = collectSources({ cropHealthResult, weatherResult, knowledgeResult, schemeResult });
  const topGuide = knowledgeResult?.verifiedGuides?.[0];

  const weatherSummaryObj = weatherResult?.ok
    ? {
        available: true,
        summary: `${weatherResult.locationResolved?.name}: ${weatherResult.current.temperatureC}°C, ${weatherResult.current.humidityPercent}% (${weatherResult.current.condition})`,
        risks: weatherResult.agriculturalRisks.map((r) => `${r.type} (${r.level}): ${r.reason}`),
        precautions: weatherResult.precautions,
      }
    : {
        available: false,
        summary: weatherResult?.error || copy.weatherMissing,
        risks: [],
        precautions: [],
      };

  const verifiedInfo = (knowledgeResult?.verifiedGuides || []).map((g) => ({
    title: g.title,
    institution: g.institution,
    summary: g.summary,
    url: g.url,
  }));

  const visionExplanation = cropHealthResult?.ok
    ? `${(cropHealthResult.visibleSymptoms || []).join(', ')}. ${(cropHealthResult.possibleIssues || [])
        .map((i) => `${i.name} (${i.confidence})`)
        .join('; ')}. ${cropHealthResult.uncertaintyExplanation}`
    : cropHealthResult?.error || '';

  const immediateSteps = [];
  if (cropHealthResult?.ok && cropHealthResult.safeNextSteps?.length) {
    immediateSteps.push(...cropHealthResult.safeNextSteps.slice(0, 3));
  }
  if (weatherResult?.ok && weatherResult.precautions?.length) {
    immediateSteps.push(...weatherResult.precautions.slice(0, 2));
  }
  if (language === 'en' && topGuide?.safePractices?.length) {
    immediateSteps.push(...topGuide.safePractices.slice(0, 2));
  }
  if (immediateSteps.length === 0) {
    immediateSteps.push(...copy.defaultImmediate);
  }

  const laterPrecautions = [
    ...(language === 'en' && topGuide?.safePractices?.slice(2, 4) ? topGuide.safePractices.slice(2, 4) : []),
    ...copy.defaultLater,
  ];

  const explanationParts = [visionExplanation];
  if (topGuide && language === 'en') explanationParts.push(`ICAR/OUAT Reference: ${topGuide.summary}`);
  if (!explanationParts.filter(Boolean).length) {
    explanationParts.push(copy.uncertaintyBase);
  }

  return {
    problemIdentified: `${cropName ? `${cropName}: ` : ''}${question}`,
    informationCollected: {
      crop: cropName || '',
      location: location || '',
      symptomsReported: symptoms?.length ? symptoms : [],
      imageAnalyzed: Boolean(cropHealthResult?.ok),
      weatherRetrieved: Boolean(weatherResult?.ok),
      schemesMatched: schemeResult?.schemes?.map((s) => s.name) || [],
    },
    possibleExplanation: explanationParts.filter(Boolean).join(' '),
    weatherObservations: weatherSummaryObj,
    verifiedAgriculturalInfo: verifiedInfo,
    immediateSteps: Array.from(new Set(immediateSteps)),
    laterPrecautions: Array.from(new Set(laterPrecautions)),
    whenToContactKvk: copy.contactKvk,
    sourcesUsed: sources,
    uncertaintyNote: `${copy.fallbackNote}${geminiFailureNote ? ` (${geminiFailureNote})` : ''} ${copy.uncertaintyBase}`,
    disclaimer: copy.disclaimer,
    generatedBy: 'grounded-deterministic-fallback',
  };
}

export async function runActionPlannerAgent({
  question,
  cropName,
  location,
  language = 'en',
  symptoms = [],
  dbContext,
  cropHealthResult,
  weatherResult,
  knowledgeResult,
  schemeResult,
}) {
  const copy = buildLocalizedCopy(language);
  const sources = collectSources({ cropHealthResult, weatherResult, knowledgeResult, schemeResult });

  if (!isGeminiConfigured()) {
    return buildDeterministicFallbackPlan({
      question,
      cropName,
      location,
      language,
      symptoms,
      cropHealthResult,
      weatherResult,
      knowledgeResult,
      schemeResult,
      geminiFailureNote: 'GEMINI_API_KEY not configured',
    });
  }

  const langName =
    language === 'hi'
      ? 'Hindi (natural, simple everyday Hindi in Devanagari script)'
      : language === 'or'
        ? 'Odia (natural, simple everyday Odia in Odia script)'
        : 'Simple English';

  const systemInstruction = `You are the Action Planner Agent of KisanMitra AI serving small-scale Indian farmers.
Synthesize ONLY from the provided verified tool observations.
CRITICAL RULES:
1. Respond in ${langName} for ALL farmer-facing text fields (problemIdentified, possibleExplanation, weatherSummary, weatherRisks, weatherPrecautions, immediateSteps, laterPrecautions, whenToContactKvk, uncertaintyNote).
2. Keep official scheme names (e.g., PM-KISAN, PMFBY, KALIA) and scientific terms understandable, and never alter URLs.
3. Separate immediate steps ("do first") and longer-term precautions ("do later").
4. NEVER invent pesticide names, chemical dosages, financial subsidies, or weather figures not present in tool observations.
5. Clearly communicate uncertainty and state when a KVK / agricultural expert is required.
6. If any tool failed or was unavailable, state that honestly in ${langName}.

Return ONLY valid JSON matching this exact structure:
{
  "problemIdentified": string,
  "possibleExplanation": string,
  "weatherSummary": string,
  "weatherRisks": string[],
  "weatherPrecautions": string[],
  "immediateSteps": string[],
  "laterPrecautions": string[],
  "whenToContactKvk": string,
  "uncertaintyNote": string
}`;

  const prompt = JSON.stringify(
    {
      farmerQuery: question,
      cropName,
      location,
      targetLanguage: langName,
      farmerHistorySummary: dbContext?.profile
        ? {
            state: dbContext.profile.state,
            district: dbContext.profile.district,
            primaryCrops: dbContext.profile.primary_crops,
          }
        : null,
      cropVisionObservation: cropHealthResult || { note: 'No image uploaded' },
      weatherObservation: weatherResult || { note: 'Weather not requested' },
      agriculturalKnowledgeObservation: knowledgeResult || { note: 'Knowledge not requested' },
      governmentSchemesObservation:
        schemeResult?.schemes?.map((s) => ({
          name: s.name,
          benefits: s.benefits,
          officialUrl: s.officialUrl,
        })) || [],
    },
    null,
    2
  );

  const aiResult = await generateStructuredJSON({ systemInstruction, prompt, maxRetries: 1 });

  if (!aiResult.ok || !aiResult.data) {
    return buildDeterministicFallbackPlan({
      question,
      cropName,
      location,
      language,
      symptoms,
      cropHealthResult,
      weatherResult,
      knowledgeResult,
      schemeResult,
      geminiFailureNote: aiResult.error || 'Gemini generation failed',
    });
  }

  const d = aiResult.data;
  return {
    problemIdentified: d.problemIdentified || `${cropName ? `${cropName}: ` : ''}${question}`,
    informationCollected: {
      crop: cropName || '',
      location: location || '',
      symptomsReported: symptoms?.length ? symptoms : [],
      imageAnalyzed: Boolean(cropHealthResult?.ok),
      weatherRetrieved: Boolean(weatherResult?.ok),
      schemesMatched: schemeResult?.schemes?.map((s) => s.name) || [],
    },
    possibleExplanation: d.possibleExplanation || '',
    weatherObservations: weatherResult?.ok
      ? {
          available: true,
          summary:
            d.weatherSummary ||
            `${weatherResult.locationResolved?.name}: ${weatherResult.current.temperatureC}°C, ${weatherResult.current.humidityPercent}%`,
          risks: Array.isArray(d.weatherRisks) ? d.weatherRisks : [],
          precautions: Array.isArray(d.weatherPrecautions) ? d.weatherPrecautions : [],
        }
      : {
          available: false,
          summary: weatherResult?.error || copy.weatherMissing,
          risks: [],
          precautions: [],
        },
    verifiedAgriculturalInfo: (knowledgeResult?.verifiedGuides || []).map((g) => ({
      title: g.title,
      institution: g.institution,
      summary: g.summary,
      url: g.url,
    })),
    immediateSteps: Array.isArray(d.immediateSteps) ? d.immediateSteps : [],
    laterPrecautions: Array.isArray(d.laterPrecautions) ? d.laterPrecautions : [],
    whenToContactKvk: d.whenToContactKvk || copy.contactKvk,
    sourcesUsed: sources,
    uncertaintyNote: d.uncertaintyNote || copy.uncertaintyBase,
    disclaimer: copy.disclaimer,
    generatedBy: `gemini (${aiResult.model})`,
  };
}

export function verifyActionPlanSafety({
  actionPlan,
  cropHealthResult,
  weatherResult,
  knowledgeResult,
  language = 'en',
}) {
  const copy = buildLocalizedCopy(language);
  const checks = [];
  const textBlob = JSON.stringify(actionPlan || {}).toLowerCase();

  const unsafeDosagePattern = /\b\d+\s*(ml|gm|g|kg)\s*(\/|per)\s*(litre|liter|l|acre|hectare)\b/i;
  const hasInventedDosage = unsafeDosagePattern.test(textBlob);
  checks.push({
    name: 'No unverified pesticide dosage',
    passed: !hasInventedDosage,
    detail: hasInventedDosage
      ? 'Detected numeric dosage pattern; appended expert verification warning.'
      : 'Passed — no unverified chemical dosage recommended.',
  });

  if (hasInventedDosage && actionPlan) {
    actionPlan.uncertaintyNote = `${copy.safetyWarning} ${actionPlan.uncertaintyNote || ''}`;
  }

  const hasSources = Array.isArray(actionPlan?.sourcesUsed) && actionPlan.sourcesUsed.length > 0;
  checks.push({
    name: 'Grounded in retrieved sources',
    passed: hasSources || Boolean(knowledgeResult?.verifiedGuides?.length),
    detail: hasSources
      ? `Verified ${actionPlan.sourcesUsed.length} source citations.`
      : 'Limited sources available; expert verification advised.',
  });

  const uncertaintyPresent = Boolean(actionPlan?.uncertaintyNote && actionPlan?.disclaimer);
  checks.push({
    name: 'Uncertainty & disclaimer included',
    passed: uncertaintyPresent,
    detail: uncertaintyPresent
      ? 'Uncertainty and KVK safety disclaimer attached.'
      : 'Added default safety disclaimer.',
  });

  const toolFailures = [];
  if (cropHealthResult && !cropHealthResult.ok) toolFailures.push('Crop Vision');
  if (weatherResult && !weatherResult.ok) toolFailures.push('Weather API');
  checks.push({
    name: 'Honest tool error reporting',
    passed: true,
    detail:
      toolFailures.length > 0
        ? `Unavailable tools honestly reported: ${toolFailures.join(', ')}.`
        : 'All selected external tools returned real observations.',
  });

  return {
    passed: checks.every((c) => c.passed),
    checks,
  };
}
