import { getWeatherIntelligence } from '../tools/weatherTool.js';

export async function runWeatherIntelligenceAgent({ location, cropName, language = 'en' }) {
  if (!location) {
    return {
      ok: false,
      unavailable: false,
      error:
        language === 'hi'
          ? 'मौसम की जानकारी के लिए स्थान नहीं दिया गया।'
          : language === 'or'
            ? 'ପାଣିପାଗ ଯାଞ୍ଚ ପାଇଁ ସ୍ଥାନ ଦିଆଯାଇନାହିଁ।'
            : 'Location was not provided for weather lookup.',
    };
  }
  return getWeatherIntelligence({ location, cropName, language });
}
