import { findGovernmentSchemes } from '../tools/schemeTool.js';

export function runGovernmentSchemeAgent({ location = '', farmerCategory = 'small_marginal', question = '', language = 'en' }) {
  const locLower = location.toLowerCase();
  const state = locLower.includes('odisha') || locLower.includes('cuttack') || locLower.includes('puri') || locLower.includes('bhubaneswar')
    ? 'Odisha'
    : 'All';

  const result = findGovernmentSchemes({
    state,
    category: farmerCategory || 'all',
    search: '',
    language,
  });

  // Prioritize relevant schemes for crop health / income / insurance
  const qLower = question.toLowerCase();
  const ranked = [...result.schemes].sort((a, b) => {
    const score = (s) => {
      let val = s.state === 'Odisha' ? 2 : 1;
      if (qLower.includes('spot') || qLower.includes('damage') || qLower.includes('loss')) {
        if (s.id === 'pmfby' || s.id === 'soil-health-card') val += 3;
      }
      if (qLower.includes('scheme') || qLower.includes('kalia') || qLower.includes('kisan')) {
        if (s.id === 'cm-kisan-kalia-odisha' || s.id === 'pm-kisan') val += 3;
      }
      return val;
    };
    return score(b) - score(a);
  });

  return {
    ...result,
    schemes: ranked.slice(0, 4),
  };
}
