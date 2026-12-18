const VERIFIED_AGRI_REFERENCES = [
  {
    id: 'icar-tomato-leaf-spots',
    crops: ['tomato', 'tamatar', 'vegetable'],
    keywords: ['spot', 'spots', 'leaf', 'blight', 'yellow', 'lesion', 'brown', 'black', 'curl', 'tomato'],
    title: 'ICAR-IIHR Integrated Pest & Disease Management for Tomato',
    institution: 'ICAR - Indian Institute of Horticultural Research (IIHR)',
    url: 'https://www.iihr.res.in/',
    kvkPortal: 'https://kvk.icar.gov.in/',
    summary:
      'Circular dark spots with concentric rings on older tomato leaves often indicate Early Blight (Alternaria), while water-soaked lesions in cool humid weather suggest Late Blight, and tiny specks with yellow halos may be Bacterial Spot. Confirm locally before chemical spray.',
    safePractices: [
      'Remove and safely destroy heavily infected lower leaves away from the field to reduce inoculum spread.',
      'Avoid wetting leaves during irrigation; water at the root zone in the morning.',
      'Maintain proper plant spacing and staking for airflow so leaves dry quickly after dew or rain.',
      'Use disease-free seedlings and rotate tomato away from brinjal/chilli/potato for at least 2 seasons.',
      'Consult the nearest KVK or Odisha Agriculture officer before choosing any fungicide or bactericide.',
    ],
  },
  {
    id: 'ouat-odisha-rice-paddy',
    crops: ['rice', 'paddy', 'dhan', 'dhaan'],
    keywords: ['rice', 'paddy', 'blast', 'blight', 'yellow', 'brown', 'hopper', 'stem', 'odisha'],
    title: 'ICAR-NRRI (Cuttack) & OUAT Paddy Health Advisory',
    institution: 'ICAR - National Rice Research Institute (NRRI, Cuttack) & OUAT Odisha',
    url: 'https://icar-nrri.in/',
    kvkPortal: 'https://kvk.icar.gov.in/',
    summary:
      'Spindle-shaped spots with grey centres on paddy leaves indicate Rice Blast; yellowing from leaf tips with wavy margins during monsoon can indicate Bacterial Leaf Blight. High nitrogen fertilizer worsens both diseases.',
    safePractices: [
      'Avoid excessive urea top-dressing when leaf spots or blight appear.',
      'Drain standing water temporarily if bacterial blight is suspected and keep bunds clean of weeds.',
      'Inspect 10–15 hills across the field rather than one corner before taking action.',
      'Bring a fresh leaf sample in a paper envelope to KVK Cuttack / nearest Odisha KVK for confirmation.',
    ],
  },
  {
    id: 'odisha-krishi-plant-protection',
    crops: ['brinjal', 'eggplant', 'chilli', 'okra', 'potato', 'pulses', 'groundnut', 'general'],
    keywords: ['pest', 'insect', 'wilt', 'rot', 'yellow', 'curl', 'aphid', 'whitefly', 'borer', 'spot'],
    title: 'Directorate of Agriculture & Food Production, Govt. of Odisha — Crop Protection',
    institution: 'Department of Agriculture & Farmers’ Empowerment, Government of Odisha',
    url: 'https://agri.odisha.gov.in/',
    kvkPortal: 'https://kvk.icar.gov.in/',
    summary:
      'Integrated Pest Management (IPM) prioritizes field sanitation, resistant varieties, yellow sticky traps/pheromone traps, and targeted expert-verified treatments rather than blanket pesticide mixing.',
    safePractices: [
      'Never mix multiple pesticides together without written guidance from an agricultural scientist.',
      'Monitor fields twice weekly early in the morning to catch symptoms early.',
      'Use neem-based preventive botanical sprays only as labelled and avoid spraying during peak midday heat or before rain.',
      'Dial Kisan Call Centre (1800-180-1551) or visit your local Krishi Vigyan Kendra for dosage-verified treatment.',
    ],
  },
  {
    id: 'icar-soil-nutrient-management',
    crops: ['general', 'tomato', 'rice', 'wheat', 'maize', 'vegetables'],
    keywords: ['yellow', 'stunted', 'soil', 'fertilizer', 'nutrient', 'nitrogen', 'potassium', 'deficiency'],
    title: 'ICAR Soil Health & Balanced Nutrient Guidance',
    institution: 'Indian Council of Agricultural Research (ICAR) / Soil Health Portal',
    url: 'https://soilhealth.dac.gov.in/',
    kvkPortal: 'https://icar.org.in/',
    summary:
      'Leaf yellowing can come from nutrient deficiency (nitrogen, magnesium, zinc) or root waterlogging, which closely mimics disease. Testing soil via a Soil Health Card prevents wasted fertilizer cost.',
    safePractices: [
      'Check root health and drainage before assuming a foliar disease.',
      'Get a free/subsidized Soil Health Card test through your block agriculture office.',
      'Apply balanced basal compost/FYM rather than excess nitrogen alone.',
    ],
  },
];

async function fetchWikipediaAgriSnippets(query) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      query
    )}&srlimit=3&format=json&origin=*`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'KisanMitraAI/1.0' },
    });
    clearTimeout(timer);
    if (!res.ok) {
      return { ok: false, error: `HTTP ${res.status}`, items: [] };
    }
    const data = await res.json();
    const items = (data?.query?.search || []).map((item) => ({
      title: item.title,
      snippet: item.snippet.replace(/<[^>]+>/g, ''),
      url: `https://en.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/ /g, '_'))}`,
      sourceType: 'Live Wikipedia Agricultural Reference',
    }));
    return { ok: true, items };
  } catch (err) {
    clearTimeout(timer);
    return { ok: false, error: err?.message || 'Live lookup timed out', items: [] };
  }
}

async function checkOfficialPortalReachability(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const res = await fetch(url, { method: 'HEAD', signal: controller.signal });
    clearTimeout(timer);
    return res.ok || res.status < 500;
  } catch {
    clearTimeout(timer);
    return false;
  }
}

export async function retrieveAgriculturalKnowledge({ query, cropName = '', location = '' }) {
  const combined = `${query || ''} ${cropName || ''} ${location || ''}`.toLowerCase();

  const scored = VERIFIED_AGRI_REFERENCES.map((ref) => {
    let score = 0;
    for (const c of ref.crops) {
      if (combined.includes(c)) score += 4;
    }
    for (const k of ref.keywords) {
      if (combined.includes(k)) score += 2;
    }
    if (ref.crops.includes('general')) score += 1;
    return { ref, score };
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((entry) => entry.ref);

  const searchPhrase = `${cropName || 'crop'} ${query || 'plant disease management'} agriculture`;
  const [liveWiki, icarReachable] = await Promise.all([
    fetchWikipediaAgriSnippets(searchPhrase),
    checkOfficialPortalReachability('https://icar.org.in/'),
  ]);

  return {
    ok: true,
    liveLookupStatus: liveWiki.ok ? 'retrieved' : `unavailable (${liveWiki.error})`,
    icarPortalReachable: icarReachable,
    verifiedGuides: scored.map((g) => ({
      id: g.id,
      title: g.title,
      institution: g.institution,
      url: g.url,
      kvkPortal: g.kvkPortal,
      summary: g.summary,
      safePractices: g.safePractices,
      sourceOrigin: 'Verified ICAR / OUAT / Govt Odisha Reference Directory',
    })),
    liveReferences: liveWiki.items,
    helpline: {
      name: 'Kisan Call Centre (Ministry of Agriculture, Govt. of India)',
      tollFree: '1800-180-1551',
      kvkFinderUrl: 'https://kvk.icar.gov.in/',
    },
  };
}
