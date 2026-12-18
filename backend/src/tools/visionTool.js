import { analyzeImageWithGemini, SAFETY_DISCLAIMER } from '../services/geminiService.js';

function getLocalizedMessages(language) {
  if (language === 'hi') {
    return {
      noImage: 'दृश्य विश्लेषण के लिए कोई फसल फोटो अपलोड नहीं की गई।',
      failed: 'फसल फोटो का विश्लेषण नहीं हो सका।',
      uncertaintyFallback: 'केवल एक फोटो से किसी रोग की 100% पक्की पहचान नहीं की जा सकती।',
      contactFallback: 'यदि लक्षण खेत में तेजी से फैल रहे हों तो अपने नजदीकी कृषि विज्ञान केंद्र (KVK) से संपर्क करें।',
      disclaimer:
        'किसानमित्र AI केवल सूचनात्मक कृषि सहायता प्रदान करता है और यह पेशेवर कृषि सलाह का विकल्प नहीं है। फसल उपचार निर्णय की पुष्टि किसी योग्य कृषि विशेषज्ञ या स्थानीय KVK से करें।',
    };
  }
  if (language === 'or') {
    return {
      noImage: 'ବିଶ୍ଳେଷଣ ପାଇଁ କୌଣସି ଫସଲ ଫଟୋ ଅପଲୋଡ୍ ହୋଇନାହିଁ।',
      failed: 'ଫସଲ ଫଟୋ ବିଶ୍ଳେଷଣ ହୋଇପାରିଲା ନାହିଁ।',
      uncertaintyFallback: 'କେବଳ ଗୋଟିଏ ଫଟୋରୁ ରୋଗର ୧୦୦% ନିଶ୍ଚିତ ନିର୍ଣ୍ଣୟ କରାଯାଇପାରିବ ନାହିଁ।',
      contactFallback: 'ଯଦି ଲକ୍ଷଣ ଜମିରେ ଦ୍ରୁତ ଗତିରେ ବ୍ୟାପୁଥାଏ ତେବେ ନିକଟସ୍ଥ କୃଷି ବିଜ୍ଞାନ କେନ୍ଦ୍ର (KVK) ସହ ଯୋଗାଯୋଗ କରନ୍ତୁ।',
      disclaimer:
        'କିଷାନମିତ୍ର AI କେବଳ ସୂଚନାମୂଳକ କୃଷି ସହାୟତା ପ୍ରଦାନ କରେ ଏବଂ ଏହା ପେଶାଦାର କୃଷି ପରାମର୍ଶର ବିକଳ୍ପ ନୁହେଁ। ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ଚିକିତ୍ସା ନିଷ୍ପତ୍ତି ପୂର୍ବରୁ ସ୍ଥାନୀୟ KVK କିମ୍ବା କୃଷି ବିଶେଷଜ୍ଞଙ୍କ ସହ ଯାଞ୍ଚ କରନ୍ତୁ।',
    };
  }
  return {
    noImage: 'No crop photograph was uploaded for visual analysis.',
    failed: 'Crop image analysis failed.',
    uncertaintyFallback: 'Visual assessment from a single photograph cannot confirm a pathogen with 100% certainty.',
    contactFallback: 'Consult your nearest Krishi Vigyan Kendra (KVK) if symptoms spread rapidly across the field.',
    disclaimer: SAFETY_DISCLAIMER,
  };
}

export async function analyzeCropImageTool({
  imagePath,
  mimeType,
  cropName = '',
  symptomDescription = '',
  language = 'en',
}) {
  const msgs = getLocalizedMessages(language);

  if (!imagePath) {
    return {
      ok: false,
      unavailable: false,
      error: msgs.noImage,
    };
  }

  const result = await analyzeImageWithGemini({
    imagePath,
    mimeType,
    cropName,
    symptomDescription,
    language,
  });

  if (!result.ok) {
    return {
      ok: false,
      unavailable: Boolean(result.unavailable),
      error: result.error || msgs.failed,
      disclaimer: msgs.disclaimer,
    };
  }

  const data = result.data || {};
  return {
    ok: true,
    unavailable: false,
    model: result.model,
    imageQualityAdequate: data.imageQualityAdequate !== false,
    photoFeedback: data.photoFeedback || '',
    isCropImage: data.isCropImage !== false,
    visibleSymptoms: Array.isArray(data.visibleSymptoms) ? data.visibleSymptoms : [],
    possibleIssues: Array.isArray(data.possibleIssues) ? data.possibleIssues : [],
    confidenceLevel: data.confidenceLevel || 'Low',
    uncertaintyExplanation: data.uncertaintyExplanation || msgs.uncertaintyFallback,
    safeNextSteps: Array.isArray(data.safeNextSteps) ? data.safeNextSteps : [],
    whenToContactExpert: data.whenToContactExpert || msgs.contactFallback,
    disclaimer: msgs.disclaimer,
  };
}
