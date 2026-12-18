import fs from 'node:fs/promises';
import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';

export const SAFETY_DISCLAIMER =
  'KisanMitra AI provides informational agricultural assistance and is not a substitute for professional agricultural advice. Verify important crop-treatment decisions with a qualified agricultural expert or local KVK.';

function getClient() {
  if (!env.geminiApiKey) return null;
  return new GoogleGenAI({ apiKey: env.geminiApiKey });
}

export function isGeminiConfigured() {
  return Boolean(env.geminiApiKey);
}

export function extractJsonFromText(text) {
  if (!text) return null;
  const cleaned = text.trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (match) {
      try {
        return JSON.parse(match[1].trim());
      } catch {
        return null;
      }
    }
    const braceStart = cleaned.indexOf('{');
    const braceEnd = cleaned.lastIndexOf('}');
    if (braceStart !== -1 && braceEnd > braceStart) {
      try {
        return JSON.parse(cleaned.slice(braceStart, braceEnd + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

export async function generateStructuredJSON({ systemInstruction, prompt, maxRetries = 1 }) {
  const ai = getClient();
  if (!ai) {
    return {
      ok: false,
      unavailable: true,
      error: 'GEMINI_API_KEY is not configured in backend environment variables.',
    };
  }

  let lastError = null;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: env.geminiModel,
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      });
      const text = response?.text || '';
      const parsed = extractJsonFromText(text);
      if (!parsed) {
        return {
          ok: false,
          unavailable: false,
          error: 'Gemini returned non-JSON output.',
          rawText: text,
        };
      }
      return { ok: true, data: parsed, model: env.geminiModel };
    } catch (err) {
      lastError = err;
    }
  }

  return {
    ok: false,
    unavailable: true,
    error: lastError?.message || 'Gemini API call failed.',
  };
}

export async function analyzeImageWithGemini({
  imagePath,
  mimeType = 'image/jpeg',
  cropName = '',
  symptomDescription = '',
  language = 'en',
}) {
  const ai = getClient();
  if (!ai) {
    return {
      ok: false,
      unavailable: true,
      error: 'GEMINI_API_KEY is not configured. Multimodal crop vision analysis is unavailable.',
    };
  }

  const imageBuffer = await fs.readFile(imagePath);
  const base64Data = imageBuffer.toString('base64');

  const langName =
    language === 'hi' ? 'Hindi' : language === 'or' ? 'Odia' : 'Simple English';

  const systemInstruction = `You are the Crop Health Vision Agent in KisanMitra AI helping small-scale Indian farmers.
CRITICAL SAFETY RULES:
1. NEVER claim a 100% confirmed diagnosis from a photograph alone. Always express uncertainty clearly.
2. NEVER recommend chemical pesticide dosages, banned chemicals, or dangerous pesticide mixtures.
3. Describe only what is visibly observable in the photograph. If the photo is blurry, dark, too far, or does not clearly show a plant/leaf, set imageQualityAdequate=false and ask for a clearer close-up photo.
4. Respond in ${langName} for all farmer-facing text fields, using clear, simple non-technical words.
Return ONLY valid JSON matching this schema:
{
  "imageQualityAdequate": boolean,
  "photoFeedback": string,
  "isCropImage": boolean,
  "visibleSymptoms": string[],
  "possibleIssues": [
    {
      "name": string,
      "category": "fungal" | "bacterial" | "viral" | "pest" | "nutrient" | "abiotic" | "uncertain",
      "confidence": "Low" | "Moderate",
      "reasoning": string
    }
  ],
  "confidenceLevel": "Low" | "Moderate",
  "uncertaintyExplanation": string,
  "safeNextSteps": string[],
  "whenToContactExpert": string
}`;

  const userPrompt = `Crop reported by farmer: ${cropName || 'Not specified'}
Symptoms described by farmer: ${symptomDescription || 'None provided'}
Target response language: ${langName}

Inspect the uploaded crop photograph carefully and return the JSON assessment.`;

  try {
    const response = await ai.models.generateContent({
      model: env.geminiModel,
      contents: [
        {
          inlineData: {
            mimeType,
            data: base64Data,
          },
        },
        { text: userPrompt },
      ],
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    });

    const parsed = extractJsonFromText(response?.text || '');
    if (!parsed) {
      return {
        ok: false,
        unavailable: false,
        error: 'Gemini Vision returned an unreadable response format.',
      };
    }

    return {
      ok: true,
      model: env.geminiModel,
      data: parsed,
    };
  } catch (err) {
    return {
      ok: false,
      unavailable: true,
      error: err?.message || 'Gemini multimodal vision request failed.',
    };
  }
}
