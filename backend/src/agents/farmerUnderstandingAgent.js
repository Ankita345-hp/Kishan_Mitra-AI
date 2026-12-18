import { generateStructuredJSON, isGeminiConfigured } from '../services/geminiService.js';

const CROP_DICTIONARY = [
  { keywords: ['tomato', 'tomatoes', 'टमाटर', 'ଟମାଟୋ', 'ବିଲାତି'], canonical: 'Tomato' },
  { keywords: ['rice', 'paddy', 'धान', 'ଧାନ'], canonical: 'Rice (Paddy)' },
  { keywords: ['brinjal', 'eggplant', 'बैंगन', 'ବାଇଗଣ'], canonical: 'Brinjal' },
  { keywords: ['chilli', 'chili', 'मिर्च', 'ଲଙ୍କା'], canonical: 'Chilli' },
  { keywords: ['potato', 'आलू', 'ଆଳୁ'], canonical: 'Potato' },
  { keywords: ['okra', 'bhindi', 'भिंडी', 'ଭେଣ୍ଡି'], canonical: 'Okra' },
  { keywords: ['wheat', 'गेहूं', 'ଗହମ'], canonical: 'Wheat' },
  { keywords: ['maize', 'corn', 'मक्का', 'ମକା'], canonical: 'Maize' },
  { keywords: ['groundnut', 'peanut', 'मूंगफली', 'ଚିନାବାଦାମ'], canonical: 'Groundnut' },
  { keywords: ['pulses', 'dal', 'moong', 'urad', 'दाल', 'ଡାଲି'], canonical: 'Pulses' },
];

const LOCATION_KEYWORDS = [
  'odisha', 'cuttack', 'puri', 'khordha', 'bhubaneswar', 'sambalpur', 'balasore',
  'berhampur', 'ganjam', 'koraput', 'rourkela', 'kendrapara', 'jajpur', 'bhadrak',
  'angul', 'dhenkanal', 'mayurbhanj', 'bolangir', 'kalahandi', 'india',
  'ओडिशा', 'कटक', 'पुरी', 'भुवनेश्वर', 'ଓଡ଼ିଶା', 'କଟକ', 'ପୁରୀ', 'ଭୁବନେଶ୍ୱର',
];

const SYMPTOM_KEYWORDS = [
  'spot', 'spots', 'yellow', 'yellowing', 'curl', 'curling', 'wilt', 'wilting',
  'blight', 'rot', 'pest', 'insect', 'hole', 'holes', 'rust', 'powder', 'dry',
  'धब्बे', 'पीला', 'कीट', 'ମୋଡ଼ି', 'ଦାଗ', 'ହଳଦିଆ', 'ପୋକ',
];

function heuristicExtract({ question, inputCropName, inputLocation, profile }) {
  const lower = (question || '').toLowerCase();

  let cropName = (inputCropName || '').trim();
  if (!cropName) {
    const matched = CROP_DICTIONARY.find((item) =>
      item.keywords.some((kw) => lower.includes(kw.toLowerCase()))
    );
    if (matched) cropName = matched.canonical;
  }

  let location = (inputLocation || '').trim();
  if (!location) {
    const matchedLoc = LOCATION_KEYWORDS.find((kw) => lower.includes(kw));
    if (matchedLoc) {
      location = matchedLoc.charAt(0).toUpperCase() + matchedLoc.slice(1);
    } else if (profile?.district || profile?.state) {
      location = [profile.district, profile.state].filter(Boolean).join(', ');
    }
  }

  const symptoms = SYMPTOM_KEYWORDS.filter((kw) => lower.includes(kw));

  let intent = 'crop_health';
  const asksScheme =
    lower.includes('scheme') ||
    lower.includes('yojana') ||
    lower.includes('subsidy') ||
    lower.includes('insurance') ||
    lower.includes('pm-kisan') ||
    lower.includes('kalia') ||
    lower.includes('योजना') ||
    lower.includes('ଯୋଜନା');
  const asksWeather =
    lower.includes('weather') ||
    lower.includes('rain') ||
    lower.includes('temperature') ||
    lower.includes('humidity') ||
    lower.includes('forecast') ||
    lower.includes('मौसम') ||
    lower.includes('ପାଣିପାଗ');

  if (asksScheme && !symptoms.length) intent = 'scheme_discovery';
  else if (asksWeather && !symptoms.length) intent = 'weather_risk';
  else if (asksScheme) intent = 'mixed_crop_and_scheme';

  return { cropName, location, symptoms, intent };
}

function buildFollowUpMessage(missingFields, language) {
  const needCrop = missingFields.includes('cropName');
  const needLocation = missingFields.includes('location');

  if (language === 'hi') {
    if (needCrop && needLocation) {
      return 'बेहतर मार्गदर्शन के लिए कृपया बताएं: (1) आपकी फसल कौन सी है (जैसे टमाटर, धान)? और (2) आपका स्थान / जिला क्या है (जैसे कटक, ओडिशा)?';
    }
    if (needCrop) {
      return 'कृपया अपनी फसल का नाम बताएं (जैसे टमाटर, धान, बैंगन) ताकि मैं सही कृषि जानकारी और सलाह दे सकूं।';
    }
    return 'कृपया अपना स्थान या जिला बताएं (जैसे कटक, ओडिशा) ताकि मैं वास्तविक मौसम और स्थानीय योजनाएं देख सकूं।';
  }

  if (language === 'or') {
    if (needCrop && needLocation) {
      return 'ସଠିକ୍ ପରାମର୍ଶ ପାଇଁ ଦୟାକରି ଜଣାନ୍ତୁ: (୧) ଆପଣଙ୍କ ଫସଲର ନାମ କଣ (ଯେପରି ଟମାଟୋ, ଧାନ)? ଏବଂ (୨) ଆପଣଙ୍କ ଜିଲ୍ଲା / ସ୍ଥାନ କଣ (ଯେପରି କଟକ, ଓଡ଼ିଶା)?';
    }
    if (needCrop) {
      return 'ଦୟାକରି ଆପଣଙ୍କ ଫସଲର ନାମ ଜଣାନ୍ତୁ (ଯେପରି ଟମାଟୋ, ଧାନ, ବାଇଗଣ) ଯାହାଫଳରେ ମୁଁ ସଠିକ୍ ପରାମର୍ଶ ଦେଇପାରିବି।';
    }
    return 'ଦୟାକରି ଆପଣଙ୍କ ଜିଲ୍ଲା କିମ୍ବା ସ୍ଥାନ ଜଣାନ୍ତୁ (ଯେପରି କଟକ, ଓଡ଼ିଶା) ଯାହାଫଳରେ ମୁଁ ପାଣିପାଗ ଓ ସରକାରୀ ଯୋଜନା ଯାଞ୍ଚ କରିପାରିବି।';
  }

  if (needCrop && needLocation) {
    return 'To give accurate guidance, please share: (1) Which crop is affected (e.g., Tomato, Rice), and (2) Your district or location (e.g., Cuttack, Odisha).';
  }
  if (needCrop) {
    return 'Could you please tell me which crop is affected (for example, Tomato, Rice, Brinjal)?';
  }
  return 'Could you please share your district or town (for example, Cuttack, Odisha) so I can check live weather risks and local schemes?';
}

export async function runFarmerUnderstandingAgent({
  question,
  inputCropName,
  inputLocation,
  hasImage,
  language,
  profile,
}) {
  const heuristic = heuristicExtract({ question, inputCropName, inputLocation, profile });

  let extracted = {
    cropName: heuristic.cropName,
    location: heuristic.location,
    symptoms: heuristic.symptoms,
    intent: heuristic.intent,
    problemSummary: question,
    usedGemini: false,
  };

  if (isGeminiConfigured()) {
    const res = await generateStructuredJSON({
      systemInstruction: `You are the Farmer Understanding Agent in KisanMitra AI.
Extract structured agricultural details from English, Hindi, or Odia queries.
Do NOT invent a crop or location if neither the query nor the farmer profile specifies it.
Return JSON:
{
  "cropName": string,
  "location": string,
  "symptoms": string[],
  "intent": "crop_health" | "weather_risk" | "scheme_discovery" | "mixed_crop_and_scheme" | "general_farming",
  "problemSummary": string
}`,
      prompt: `Question: "${question}"
Explicit Crop Field: "${inputCropName || ''}"
Explicit Location Field: "${inputLocation || ''}"
Farmer Saved Profile Location: "${[profile?.district, profile?.state].filter(Boolean).join(', ')}"
Has Uploaded Image: ${Boolean(hasImage)}`,
    });

    if (res.ok && res.data) {
      extracted = {
        cropName: (inputCropName || res.data.cropName || heuristic.cropName || '').trim(),
        location: (inputLocation || res.data.location || heuristic.location || '').trim(),
        symptoms:
          Array.isArray(res.data.symptoms) && res.data.symptoms.length > 0
            ? res.data.symptoms
            : heuristic.symptoms,
        intent: res.data.intent || heuristic.intent,
        problemSummary: res.data.problemSummary || question,
        usedGemini: true,
      };
    }
  }

  // Step 2: Detect missing critical information
  const missingFields = [];
  const needsCrop =
    extracted.intent === 'crop_health' ||
    extracted.intent === 'mixed_crop_and_scheme' ||
    Boolean(hasImage);
  const needsLocation =
    extracted.intent !== 'general_farming';

  if (needsCrop && !extracted.cropName) {
    missingFields.push('cropName');
  }
  if (needsLocation && !extracted.location) {
    missingFields.push('location');
  }

  const followUpQuestion =
    missingFields.length > 0 ? buildFollowUpMessage(missingFields, language) : null;

  return {
    ...extracted,
    missingFields,
    requiresUserInput: missingFields.length > 0,
    followUpQuestion,
  };
}
