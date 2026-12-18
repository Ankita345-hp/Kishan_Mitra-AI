const WEATHER_CODE_LABELS = {
  en: {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Fog',
    48: 'Depositing rime fog',
    51: 'Light drizzle',
    53: 'Moderate drizzle',
    55: 'Dense drizzle',
    61: 'Slight rain',
    63: 'Moderate rain',
    65: 'Heavy rain',
    71: 'Slight snow',
    80: 'Slight rain showers',
    81: 'Moderate rain showers',
    82: 'Violent rain showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm with hail',
    99: 'Heavy thunderstorm with hail',
  },
  hi: {
    0: 'साफ आसमान',
    1: 'मुख्य रूप से साफ',
    2: 'आंशिक रूप से बादल',
    3: 'घने बादल',
    45: 'कोहरा',
    48: 'घना कोहरा',
    51: 'हल्की बूंदाबांदी',
    53: 'मध्यम बूंदाबांदी',
    55: 'तेज बूंदाबांदी',
    61: 'हल्की बारिश',
    63: 'मध्यम बारिश',
    65: 'भारी बारिश',
    71: 'हल्की बर्फबारी',
    80: 'हल्की बारिश की बौछार',
    81: 'मध्यम बारिश की बौछार',
    82: 'तेज बारिश की बौछार',
    95: 'आंधी-तूफान',
    96: 'ओलों के साथ तूफान',
    99: 'तेज आंधी और ओले',
  },
  or: {
    0: 'ପରିଷ୍କାର ଆକାଶ',
    1: 'ମୁଖ୍ୟତଃ ପରିଷ୍କାର',
    2: 'ଆଂଶିକ ମେଘୁଆ',
    3: 'ମେଘାଚ୍ଛନ୍ନ',
    45: 'କୁହୁଡ଼ି',
    48: 'ଘନ କୁହୁଡ଼ି',
    51: 'ହାଲୁକା ଝିପିଝିପି ବର୍ଷା',
    53: 'ମଧ୍ୟମ ଝିପିଝିପି ବର୍ଷା',
    55: 'ଘନ ଝିପିଝିପି ବର୍ଷା',
    61: 'ସାମାନ୍ୟ ବର୍ଷା',
    63: 'ମଧ୍ୟମ ବର୍ଷା',
    65: 'ପ୍ରବଳ ବର୍ଷା',
    71: 'ସାମାନ୍ୟ ତୁଷାରପାତ',
    80: 'ହାଲୁକା ବର୍ଷା ଛିଟା',
    81: 'ମଧ୍ୟମ ବର୍ଷା ଛିଟା',
    82: 'ପ୍ରବଳ ବର୍ଷା ଛିଟା',
    95: 'ବଜ୍ରପାତ ସହ ଝଡ଼',
    96: 'କୁଆପଥର ସହ ଝଡ଼',
    99: 'ପ୍ରବଳ ଝଡ଼ ଓ କୁଆପଥର',
  },
};

function getWeatherLabel(code, language = 'en') {
  const dict = WEATHER_CODE_LABELS[language] || WEATHER_CODE_LABELS.en;
  if (dict[code]) return dict[code];
  return language === 'hi' ? 'परिवर्तनशील मौसम' : language === 'or' ? 'ପରିବର୍ତ୍ତନଶୀଳ ପାଗ' : 'Variable';
}

async function fetchJsonWithRetry(url, timeoutMs = 8000, retries = 1) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: { 'User-Agent': 'KisanMitraAI/1.0' },
      });
      clearTimeout(timer);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} from ${new URL(url).hostname}`);
      }
      return await response.json();
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
    }
  }
  throw lastError;
}

async function geocodeLocation(locationQuery, language = 'en') {
  const cleaned = (locationQuery || '').trim();
  if (!cleaned) {
    throw new Error(
      language === 'hi'
        ? 'मौसम की जानकारी के लिए स्थान आवश्यक है।'
        : language === 'or'
          ? 'ପାଣିପାଗ ତଥ୍ୟ ପାଇଁ ସ୍ଥାନ ଆବଶ୍ୟକ।'
          : 'Location is required to retrieve weather data.'
    );
  }

  const candidates = [cleaned];
  if (cleaned.includes(',')) {
    candidates.push(cleaned.split(',')[0].trim());
  }

  for (const term of candidates) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      term
    )}&count=5&language=en&format=json`;
    const geo = await fetchJsonWithRetry(url, 8000, 1);
    const results = geo?.results || [];
    if (results.length > 0) {
      const indiaMatch = results.find((r) => r.country_code === 'IN') || results[0];
      return {
        name: indiaMatch.name,
        admin1: indiaMatch.admin1 || '',
        country: indiaMatch.country || '',
        latitude: indiaMatch.latitude,
        longitude: indiaMatch.longitude,
      };
    }
  }

  throw new Error(
    language === 'hi'
      ? `Open-Meteo पर स्थान "${cleaned}" नहीं मिल सका।`
      : language === 'or'
        ? `Open-Meteo ରେ ସ୍ଥାନ "${cleaned}" ମିଳିପାରିଲା ନାହିଁ।`
        : `Could not resolve coordinates for location "${cleaned}" via Open-Meteo Geocoding.`
  );
}

export function analyzeAgriculturalRisks({ current, daily, cropName = '', language = 'en' }) {
  const risks = [];
  const precautions = [];
  const cropLower = (cropName || '').toLowerCase();
  const lang = ['en', 'hi', 'or'].includes(language) ? language : 'en';

  const temp = current?.temperature_2m ?? 0;
  const humidity = current?.relative_humidity_2m ?? 0;
  const wind = current?.wind_speed_10m ?? 0;
  const rainToday = daily?.precipitation_sum?.[0] ?? current?.rain ?? 0;
  const next3DaysRain = (daily?.precipitation_sum || []).slice(0, 3).reduce((a, b) => a + (b || 0), 0);
  const maxTemp3Days = Math.max(...(daily?.temperature_2m_max || [temp]).slice(0, 3));

  const levelLabels = {
    high: lang === 'hi' ? 'उच्च' : lang === 'or' ? 'ଉଚ୍ଚ' : 'High',
    moderate: lang === 'hi' ? 'मध्यम' : lang === 'or' ? 'ମଧ୍ୟମ' : 'Moderate',
    low: lang === 'hi' ? 'कम' : lang === 'or' ? 'କମ୍' : 'Low',
  };

  if (humidity >= 80) {
    risks.push({
      levelCode: 'high',
      level: levelLabels.high,
      type:
        lang === 'hi'
          ? 'फफूंद और पत्ती धब्बा रोग का जोखिम'
          : lang === 'or'
            ? 'ଫିମ୍ପି ଓ ପତ୍ର ଦାଗ ରୋଗର ବିପଦ'
            : 'Fungal & Leaf Spot Risk',
      reason:
        lang === 'hi'
          ? `सापेक्ष नमी अधिक (${humidity}%) है, जिससे पत्तियों में फफूंद और जीवाणु रोग बढ़ सकते हैं।`
          : lang === 'or'
            ? `ଆର୍ଦ୍ରତା ଅଧିକ (${humidity}%) ଅଛି, ଯାହା ଫିମ୍ପି ଓ ପତ୍ର ରୋଗକୁ ବଢ଼ାଇପାରେ।`
            : `Relative humidity is high (${humidity}%), which favours fungal and bacterial leaf diseases.`,
    });
    precautions.push(
      lang === 'hi'
        ? 'अधिक नमी के समय ऊपर से सिंचाई न करें और निचली पत्तियों पर धब्बों या झुलसा की जांच करें।'
        : lang === 'or'
          ? 'ଅଧିକ ଆର୍ଦ୍ରତା ସମୟରେ ଉପରୁ ପାଣି ସିଞ୍ଚନ କରନ୍ତୁ ନାହିଁ ଏବଂ ତଳ ପତ୍ରରେ ଦାଗ ଯାଞ୍ଚ କରନ୍ତୁ।'
          : 'Avoid overhead irrigation during humid hours and inspect lower leaves for spots or blight.'
    );
  }

  if (next3DaysRain >= 20 || rainToday >= 10) {
    risks.push({
      levelCode: 'high',
      level: levelLabels.high,
      type:
        lang === 'hi'
          ? 'तेज बारिश और जलभराव का जोखिम'
          : lang === 'or'
            ? 'ବର୍ଷା ଓ ଜଳ ନିଷ୍କାସନ ସମସ୍ୟା ବିପଦ'
            : 'Rainfall & Waterlogging / Wash-off Risk',
      reason:
        lang === 'hi'
          ? `अगले 3 दिनों में लगभग ${next3DaysRain.toFixed(1)} मिमी बारिश का अनुमान है।`
          : lang === 'or'
            ? `ଆଗାମୀ ୩ ଦିନରେ ପ୍ରାୟ ${next3DaysRain.toFixed(1)} ମିମି ବର୍ଷା ହେବାର ଅନୁମାନ ଅଛି।`
            : `Forecast shows ${next3DaysRain.toFixed(1)} mm rainfall over the next 3 days.`,
    });
    precautions.push(
      lang === 'hi'
        ? 'खेत में जल निकासी की नालियां साफ रखें ताकि जड़ सड़न न हो, और बारिश से पहले छिड़काव न करें।'
        : lang === 'or'
          ? 'ଜମିରେ ପାଣି ନିଷ୍କାସନ ନାଳ ସଫା ରଖନ୍ତୁ ଏବଂ ବର୍ଷା ପୂର୍ବରୁ ସିଞ୍ଚନ କରନ୍ତୁ ନାହିଁ।'
          : 'Ensure field drainage channels are clear to prevent root rot, and avoid spraying before rain.'
    );
  } else if (next3DaysRain >= 3) {
    risks.push({
      levelCode: 'moderate',
      level: levelLabels.moderate,
      type:
        lang === 'hi'
          ? 'हल्की बारिश से छिड़काव धुलने का जोखिम'
          : lang === 'or'
            ? 'ବର୍ଷାରେ ଔଷଧ ଧୋଇଯିବାର ବିପଦ'
            : 'Rain Wash-off Risk',
      reason:
        lang === 'hi'
          ? `अगले 3 दिनों में ${next3DaysRain.toFixed(1)} मिमी हल्की से मध्यम बारिश की संभावना है।`
          : lang === 'or'
            ? `ଆଗାମୀ ୩ ଦିନରେ ${next3DaysRain.toFixed(1)} ମିମି ସାମାନ୍ୟ ବର୍ଷା ସମ୍ଭାବନା ଅଛି।`
            : `Light to moderate rainfall (${next3DaysRain.toFixed(1)} mm in 3 days) is expected.`,
    });
    precautions.push(
      lang === 'hi'
        ? 'कोई भी स्वीकृत पत्तियों का छिड़काव सुबह सूखे मौसम में ही करें।'
        : lang === 'or'
          ? 'କୌଣସି ଅନୁମୋଦିତ ପତ୍ର ସିଞ୍ଚନ ସକାଳର ଶୁଖିଲା ସମୟରେ କରନ୍ତୁ।'
          : 'Time any approved foliar application during dry morning hours.'
    );
  }

  if (maxTemp3Days >= 38) {
    risks.push({
      levelCode: 'high',
      level: levelLabels.high,
      type:
        lang === 'hi'
          ? 'गर्मी और नमी की कमी का तनाव'
          : lang === 'or'
            ? 'ଅତ୍ୟଧିକ ଗରମ ଓ ଜଳ ଅଭାବ ଚାପ'
            : 'Heat & Moisture Stress',
      reason:
        lang === 'hi'
          ? `अगले 3 दिनों में अधिकतम तापमान ${maxTemp3Days.toFixed(1)}°C तक पहुंच सकता है।`
          : lang === 'or'
            ? `ଆଗାମୀ ୩ ଦିନରେ ସର୍ବାଧିକ ତାପମାତ୍ରା ${maxTemp3Days.toFixed(1)}°C ପର୍ଯ୍ୟନ୍ତ ଯାଇପାରେ।`
            : `Forecast high reaches ${maxTemp3Days.toFixed(1)}°C in the next 3 days.`,
    });
    precautions.push(
      lang === 'hi'
        ? 'सुबह जल्दी या शाम को सिंचाई करें और मिट्टी की नमी बचाने के लिए पलवार (मल्चिंग) करें।'
        : lang === 'or'
          ? 'ସକାଳୁ କିମ୍ବା ସନ୍ଧ୍ୟାରେ ଜଳସେଚନ କରନ୍ତୁ ଏବଂ ମାଟିର ଆର୍ଦ୍ରତା ରଖିବା ପାଇଁ ଆଚ୍ଛାଦନ କରନ୍ତୁ।'
          : 'Irrigate early morning or late evening and consider light mulching to retain soil moisture.'
    );
  }

  if (wind >= 20) {
    risks.push({
      levelCode: 'moderate',
      level: levelLabels.moderate,
      type:
        lang === 'hi'
          ? 'तेज हवा और छिड़काव बहने का जोखिम'
          : lang === 'or'
            ? 'ତେଜ ପବନ ଓ ସିଞ୍ଚନ ଉଡ଼ିଯିବାର ବିପଦ'
            : 'High Wind / Spray Drift Risk',
      reason:
        lang === 'hi'
          ? `हवा की गति ${wind} किमी/घंटा है, जिससे छिड़काव बह सकता है।`
          : lang === 'or'
            ? `ପବନର ବେଗ ${wind} କିମି/ଘଣ୍ଟା ଅଛି, ଯାହା ସିଞ୍ଚନରେ ବାଧା ସୃଷ୍ଟି କରିପାରେ।`
            : `Current wind speed is ${wind} km/h, which causes spray drift and lodging risk.`,
    });
    precautions.push(
      lang === 'hi'
        ? 'तेज हवा के समय छिड़काव न करें; शांत सुबह का इंतजार करें।'
        : lang === 'or'
          ? 'ତେଜ ପବନ ସମୟରେ ସିଞ୍ଚନ କରନ୍ତୁ ନାହିଁ; ଶାନ୍ତ ସକାଳକୁ ଅପେକ୍ଷା କରନ୍ତୁ।'
          : 'Do not spray during windy periods; wait for calm morning conditions.'
    );
  }

  if (cropLower.includes('tomato') && humidity >= 75) {
    precautions.push(
      lang === 'hi'
        ? 'टमाटर की फसल में अधिक नमी के दौरान गंभीर रूप से प्रभावित निचली पत्तियों को सावधानी से हटाएं और पत्तियों को सूखा रखें।'
        : lang === 'or'
          ? 'ଟମାଟୋ ଫସଲରେ ଅଧିକ ଆର୍ଦ୍ରତା ସମୟରେ ବେଶି ସଂକ୍ରମିତ ତଳ ପତ୍ରଗୁଡ଼ିକୁ ସାବଧାନତାର ସହ ହଟାନ୍ତୁ।'
          : 'For tomato crops in humid conditions, prune severely affected lower leaves carefully and keep foliage dry.'
    );
  }
  if ((cropLower.includes('rice') || cropLower.includes('paddy')) && humidity >= 80 && temp >= 24) {
    precautions.push(
      lang === 'hi'
        ? 'गर्म और नम मौसम में धान की फसल में झोंका (ब्लास्ट) या शीथ ब्लाइट के लक्षणों पर नियमित नजर रखें।'
        : lang === 'or'
          ? 'ଗରମ ଓ ଆର୍ଦ୍ର ପାଗରେ ଧାନ ଫସଲରେ ବ୍ଲାଷ୍ଟ କିମ୍ବା ଶିଥ୍ ବ୍ଲାଇଟ୍ ଲକ୍ଷଣ ଉପରେ ନଜର ରଖନ୍ତୁ।'
          : 'For paddy/rice under warm humid weather, monitor closely for blast or sheath blight symptoms.'
    );
  }

  if (risks.length === 0) {
    risks.push({
      levelCode: 'low',
      level: levelLabels.low,
      type:
        lang === 'hi'
          ? 'खेती के लिए अनुकूल मौसम'
          : lang === 'or'
            ? 'ଚାଷ ପାଇଁ ଅନୁକୂଳ ପାଣିପାଗ'
            : 'Favourable Field Conditions',
      reason:
        lang === 'hi'
          ? 'तापमान, नमी और निकट भविष्य की बारिश सामान्य सीमा के भीतर दिख रही है।'
          : lang === 'or'
            ? 'ତାପମାତ୍ରା, ଆର୍ଦ୍ରତା ଏବଂ ଆଗାମୀ ବର୍ଷା ସାଧାରଣ ସୀମା ମଧ୍ୟରେ ଅଛି।'
            : 'Temperature, humidity, and near-term rainfall appear within moderate ranges.',
    });
    precautions.push(
      lang === 'hi'
        ? 'सुबह के समय खेत का नियमित निरीक्षण जारी रखें।'
        : lang === 'or'
          ? 'ସକାଳ ସମୟରେ ଜମିର ନିୟମିତ ଯାଞ୍ଚ ଜାରି ରଖନ୍ତୁ।'
          : 'Continue routine field scouting early in the morning.'
    );
  }

  return { risks, precautions };
}

export async function getWeatherIntelligence({ location, cropName = '', language = 'en' }) {
  const lang = ['en', 'hi', 'or'].includes(language) ? language : 'en';
  try {
    const geo = await geocodeLocation(location, lang);
    const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${geo.latitude}&longitude=${geo.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,weather_code&timezone=auto&forecast_days=5`;

    const forecast = await fetchJsonWithRetry(forecastUrl, 8000, 1);
    const current = forecast.current || {};
    const daily = forecast.daily || {};

    const dailyForecast = (daily.time || []).map((date, idx) => ({
      date,
      tempMax: daily.temperature_2m_max?.[idx] ?? null,
      tempMin: daily.temperature_2m_min?.[idx] ?? null,
      precipitationSumMm: daily.precipitation_sum?.[idx] ?? 0,
      precipitationProbabilityMax: daily.precipitation_probability_max?.[idx] ?? null,
      weatherCode: daily.weather_code?.[idx] ?? 0,
      condition: getWeatherLabel(daily.weather_code?.[idx], lang),
    }));

    const { risks, precautions } = analyzeAgriculturalRisks({ current, daily, cropName, language: lang });

    return {
      ok: true,
      unavailable: false,
      source: 'Open-Meteo Weather & Geocoding API',
      sourceUrl: 'https://open-meteo.com/',
      locationResolved: {
        name: geo.name,
        state: geo.admin1,
        country: geo.country,
        latitude: geo.latitude,
        longitude: geo.longitude,
      },
      current: {
        temperatureC: current.temperature_2m ?? null,
        feelsLikeC: current.apparent_temperature ?? null,
        humidityPercent: current.relative_humidity_2m ?? null,
        precipitationMm: current.precipitation ?? 0,
        rainMm: current.rain ?? 0,
        windSpeedKmh: current.wind_speed_10m ?? null,
        weatherCode: current.weather_code ?? 0,
        condition: getWeatherLabel(current.weather_code, lang),
        observedAt: current.time || new Date().toISOString(),
      },
      dailyForecast,
      agriculturalRisks: risks,
      precautions,
    };
  } catch (err) {
    return {
      ok: false,
      unavailable: true,
      source: 'Open-Meteo Weather & Geocoding API',
      sourceUrl: 'https://open-meteo.com/',
      error: err?.message || 'Failed to retrieve live weather data from Open-Meteo.',
    };
  }
}
