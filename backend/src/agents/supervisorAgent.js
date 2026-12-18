export function runSupervisorAgent({ intent, hasImage, cropName, location, question }) {
  const lower = (question || '').toLowerCase();
  const plan = [];
  const selectedAgents = [];

  // Always check database context first (already loaded or verified)
  plan.push({
    step: 'Retrieve farmer context & prior history',
    agent: 'Database Context Tool',
    tool: 'Supabase / Farmer Profile DB',
    reason: 'Personalize guidance using saved location, crops, and past records.',
  });

  // Decide Crop Health Agent
  if (hasImage) {
    selectedAgents.push('crop_health');
    plan.push({
      step: 'Analyse uploaded crop photograph',
      agent: 'Crop Health Agent',
      tool: 'Google Gemini Multimodal Vision',
      reason: 'Inspect visible leaf/plant symptoms and assess image clarity & uncertainty.',
    });
  }

  // Decide Weather Intelligence Agent
  const needsWeather =
    Boolean(location) &&
    (intent === 'crop_health' ||
      intent === 'weather_risk' ||
      intent === 'mixed_crop_and_scheme' ||
      hasImage ||
      lower.includes('spot') ||
      lower.includes('blight') ||
      lower.includes('rain') ||
      lower.includes('weather'));

  if (needsWeather) {
    selectedAgents.push('weather_intelligence');
    plan.push({
      step: `Fetch live weather & crop risks for ${location}`,
      agent: 'Weather Intelligence Agent',
      tool: 'Open-Meteo Weather API',
      reason: 'Evaluate humidity, rainfall forecast, and temperature stress impacting the crop.',
    });
  }

  // Decide Agricultural Knowledge Retrieval
  const needsKnowledge =
    intent === 'crop_health' ||
    intent === 'mixed_crop_and_scheme' ||
    intent === 'general_farming' ||
    Boolean(cropName) ||
    hasImage;

  if (needsKnowledge) {
    selectedAgents.push('knowledge_retrieval');
    plan.push({
      step: `Search verified ICAR / KVK guidance for ${cropName || 'crop issue'}`,
      agent: 'Agricultural Knowledge Retrieval',
      tool: 'ICAR / OUAT / Wikipedia Agri Search',
      reason: 'Ground recommendations in official Indian agricultural guidance and safe IPM practices.',
    });
  }

  // Decide Government Scheme Agent
  const mentionsLossOrScheme =
    intent === 'scheme_discovery' ||
    intent === 'mixed_crop_and_scheme' ||
    lower.includes('scheme') ||
    lower.includes('yojana') ||
    lower.includes('insurance') ||
    lower.includes('subsidy') ||
    lower.includes('support') ||
    lower.includes('what should i do') ||
    lower.includes('spot') ||
    lower.includes('odisha');

  if (mentionsLossOrScheme) {
    selectedAgents.push('government_schemes');
    plan.push({
      step: 'Check relevant Government & Odisha agricultural schemes',
      agent: 'Government Scheme Agent',
      tool: 'Verified Govt Scheme Registry',
      reason: 'Identify crop insurance (PMFBY), Soil Health Card, or Odisha farmer support schemes.',
    });
  }

  // Action Planner & Verification always finalize
  selectedAgents.push('action_planner');
  plan.push({
    step: 'Synthesize, verify safety, and build action plan',
    agent: 'Action Planner Agent',
    tool: 'Safety & Grounding Verifier',
    reason: 'Combine observations into prioritized First / Next / Later farmer steps with uncertainty & sources.',
  });

  return {
    executionPlan: plan,
    selectedAgents,
  };
}
