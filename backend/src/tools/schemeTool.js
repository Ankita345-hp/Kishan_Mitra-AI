const VERIFIED_SCHEMES = [
  {
    id: 'pm-kisan',
    name: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
    state: 'All India',
    category: 'small_marginal',
    sector: 'Income Support',
    description:
      'Central Sector Scheme providing direct income support to eligible landholding farmer families to meet agricultural input and domestic needs.',
    eligibility: [
      'Landholding farmer families with cultivable land records in their name.',
      'Subject to standard exclusion criteria (e.g., institutional landholders, income tax payers, constitutional post holders are excluded).',
    ],
    benefits: [
      'Financial benefit of ₹6,000 per year transferred in three equal 4-monthly installments of ₹2,000 directly into Aadhaar-linked bank accounts (DBT).',
    ],
    requiredDocuments: [
      'Aadhaar Card',
      'Landholding / RoR (Record of Rights) documents',
      'Active bank account seeded with Aadhaar',
      'e-KYC completion',
    ],
    applicationProcess: [
      'Visit the official PM-KISAN portal or nearest Common Service Centre (CSC) / local revenue officer.',
      'Select "New Farmer Registration", enter Aadhaar number, state, and land details.',
      'Complete Aadhaar e-KYC and track beneficiary status on pmkisan.gov.in.',
    ],
    translations: {
      hi: {
        sector: 'आय सहायता',
        description: 'पात्र भूमिधारक किसान परिवारों को खेती और घरेलू जरूरतों के लिए सीधी आर्थिक सहायता देने वाली केंद्रीय योजना।',
        eligibility: [
          'जिन किसान परिवारों के नाम पर खेती योग्य भूमि का रिकॉर्ड दर्ज है।',
          'सरकारी अपवाद श्रेणियां (जैसे आयकरदाता या संस्थागत भूमिधारक) पात्र नहीं हैं।',
        ],
        benefits: [
          'सालाना ₹6,000 की सहायता, जो हर 4 महीने में ₹2,000 की तीन किस्तों में सीधे आधार-लिंक्ड बैंक खाते में भेजी जाती है।',
        ],
        requiredDocuments: ['आधार कार्ड', 'भूमि रिकॉर्ड (खतौनी / RoR)', 'आधार से जुड़ा बैंक खाता', 'ई-केवाईसी (e-KYC)'],
        applicationProcess: [
          'आधिकारिक PM-KISAN पोर्टल या नजदीकी जन सेवा केंद्र (CSC) / राजस्व अधिकारी से संपर्क करें।',
          'आधार संख्या, राज्य और भूमि विवरण दर्ज कर नया पंजीकरण करें और e-KYC पूरा करें।',
        ],
      },
      or: {
        sector: 'ଆୟ ସହାୟତା',
        description: 'ଯୋଗ୍ୟ ଜମିମାଲିକ ଚାଷୀ ପରିବାରଙ୍କୁ ଚାଷ ଖର୍ଚ୍ଚ ପାଇଁ ସିଧାସଳଖ ଆର୍ଥିକ ସହାୟତା ଦେଉଥିବା କେନ୍ଦ୍ର ସରକାରୀ ଯୋଜନା।',
        eligibility: [
          'ଯେଉଁ ଚାଷୀ ପରିବାରଙ୍କ ନାମରେ ଚାଷଯୋଗ୍ୟ ଜମି ରେକର୍ଡ (ପଟ୍ଟା/RoR) ଅଛି।',
          'ଆୟକରଦାତା କିମ୍ବା ସରକାରୀ କର୍ମଚାରୀଙ୍କ ପରି ବାଦ ପଡ଼ିଥିବା ବର୍ଗ ଅନ୍ତର୍ଭୁକ୍ତ ନୁହଁନ୍ତି।',
        ],
        benefits: [
          'ବାର୍ଷିକ ₹୬,୦୦୦ ଆର୍ଥିକ ସହାୟତା, ଯାହା ପ୍ରତି ୪ ମାସରେ ₹୨,୦୦୦ ଲେଖାଏଁ ତିନୋଟି କିସ୍ତିରେ ଆଧାର-ଲିଙ୍କ୍ ବ୍ୟାଙ୍କ ଖାତାକୁ ପଠାଯାଏ।',
        ],
        requiredDocuments: ['ଆଧାର କାର୍ଡ', 'ଜମି ପଟ୍ଟା / RoR କାଗଜପତ୍ର', 'ଆଧାର ସହ ସଂଯୁକ୍ତ ବ୍ୟାଙ୍କ ଖାତା', 'e-KYC ସମ୍ପୂର୍ଣ୍ଣ'],
        applicationProcess: [
          'ଆଧିକାରିକ PM-KISAN ପୋର୍ଟାଲ୍ କିମ୍ବା ନିକଟସ୍ଥ CSC / ରାଜସ୍ୱ ଅଧିକାରୀଙ୍କ ପାଖକୁ ଯାଆନ୍ତୁ।',
          'ଆଧାର ନମ୍ବର, ରାଜ୍ୟ ଓ ଜମି ତଥ୍ୟ ଦେଇ ପଞ୍ଜୀକରଣ କରନ୍ତୁ ଏବଂ e-KYC ସମ୍ପୂର୍ଣ୍ଣ କରନ୍ତୁ।',
        ],
      },
    },
    officialUrl: 'https://pmkisan.gov.in/',
  },
  {
    id: 'cm-kisan-kalia-odisha',
    name: 'CM-KISAN / KALIA (Odisha Farmer Assistance Scheme)',
    state: 'Odisha',
    category: 'small_marginal',
    sector: 'Income & Livelihood Support',
    description:
      'Government of Odisha flagship scheme supporting small, marginal farmers and landless agricultural households across Odisha.',
    eligibility: [
      'Permanent residents of Odisha engaged in cultivation as small/marginal farmers or landless agricultural households.',
      'Not covered under exclusion categories such as government employees or income tax payers.',
    ],
    benefits: [
      'Direct financial assistance for crop cultivation inputs (Rabi & Kharif seasons) and livelihood support for landless agricultural households.',
    ],
    requiredDocuments: [
      'Aadhaar Card',
      'Ration Card / Residence proof in Odisha',
      'Land RoR (Patta) for cultivators or household verification for landless labourers',
      'Bank passbook linked with Aadhaar',
    ],
    applicationProcess: [
      'Apply online via the official Odisha KALIA / CM-KISAN portal or through your Gram Panchayat / Mo Seba Kendra.',
      'Verify Aadhaar and bank details during Panchayat verification.',
    ],
    translations: {
      hi: {
        sector: 'आय और आजीविका सहायता',
        description: 'ओडिशा सरकार की प्रमुख योजना जो छोटे, सीमांत किसानों और भूमिहीन कृषि परिवारों को सहायता देती है।',
        eligibility: [
          'ओडिशा के स्थायी निवासी जो छोटे/सीमांत किसान या भूमिहीन कृषि परिवार हैं।',
          'सरकारी कर्मचारी या आयकरदाता जैसी अपवाद श्रेणियों में न आते हों।',
        ],
        benefits: [
          'रबी और खरीफ फसलों की खेती तथा भूमिहीन कृषि परिवारों की आजीविका के लिए सीधी आर्थिक सहायता।',
        ],
        requiredDocuments: ['आधार कार्ड', 'राशन कार्ड / ओडिशा निवास प्रमाण', 'जमीन का पट्टा (RoR)', 'आधार से जुड़ा बैंक पासबुक'],
        applicationProcess: [
          'आधिकारिक ओडिशा KALIA / CM-KISAN पोर्टल या ग्राम पंचायत / मो सेवा केंद्र से आवेदन करें।',
          'पंचायत सत्यापन के दौरान आधार और बैंक विवरण की पुष्टि करें।',
        ],
      },
      or: {
        sector: 'ଆୟ ଓ ଜୀବିକା ସହାୟତା',
        description: 'ଓଡ଼ିଶାର କ୍ଷୁଦ୍ର, ନାମମାତ୍ର ଚାଷୀ ଏବଂ ଭୂମିହୀନ କୃଷି ପରିବାରଙ୍କୁ ସହାୟତା ଦେଉଥିବା ଓଡ଼ିଶା ସରକାରଙ୍କ ପ୍ରମୁଖ ଯୋଜନା।',
        eligibility: [
          'ଓଡ଼ିଶାର ସ୍ଥାୟୀ ବାସିନ୍ଦା ଯିଏ କ୍ଷୁଦ୍ର/ନାମମାତ୍ର ଚାଷୀ କିମ୍ବା ଭୂମିହୀନ କୃଷି ଶ୍ରମିକ ପରିବାର।',
          'ସରକାରୀ କର୍ମଚାରୀ କିମ୍ବା ଆୟକରଦାତା ବର୍ଗରେ ଆସୁନଥିବା ଆବଶ୍ୟକ।',
        ],
        benefits: [
          'ରବି ଓ ଖରିଫ ଚାଷ ଖର୍ଚ୍ଚ ଏବଂ ଭୂମିହୀନ କୃଷି ପରିବାରଙ୍କ ଜୀବିକା ପାଇଁ ସିଧାସଳଖ ଆର୍ଥିକ ସହାୟତା।',
        ],
        requiredDocuments: ['ଆଧାର କାର୍ଡ', 'ରାସନ କାର୍ଡ / ଓଡ଼ିଶା ବାସିନ୍ଦା ପ୍ରମାଣ', 'ଜମି ପଟ୍ଟା (RoR)', 'ଆଧାର-ଲିଙ୍କ୍ ବ୍ୟାଙ୍କ ପାସବୁକ୍'],
        applicationProcess: [
          'ଆଧିକାରିକ KALIA / CM-KISAN ପୋର୍ଟାଲ୍ କିମ୍ବା ଗ୍ରାମ ପଞ୍ଚାୟତ / ମୋ ସେବା କେନ୍ଦ୍ର ମାଧ୍ୟମରେ ଆବେଦନ କରନ୍ତୁ।',
          'ପଞ୍ଚାୟତ ଯାଞ୍ଚ ସମୟରେ ଆଧାର ଓ ବ୍ୟାଙ୍କ ତଥ୍ୟ ଯାଞ୍ଚ କରନ୍ତୁ।',
        ],
      },
    },
    officialUrl: 'https://kalia.odisha.gov.in/',
  },
  {
    id: 'pmfby',
    name: 'PMFBY (Pradhan Mantri Fasal Bima Yojana)',
    state: 'All India',
    category: 'all',
    sector: 'Crop Insurance',
    description:
      'Government-sponsored crop insurance scheme protecting farmers against yield loss due to non-preventable natural risks, pests, and weather events.',
    eligibility: [
      'All farmers including sharecroppers and tenant farmers growing notified crops in notified areas.',
      'Both loanee and non-loanee farmers can enroll before seasonal cut-off dates.',
    ],
    benefits: [
      'Uniform low farmer premium: maximum 2% for Kharif crops, 1.5% for Rabi crops, and 5% for commercial/horticultural crops; remaining actuarial premium is subsidized by Central & State governments.',
      'Covers sowing failure, standing crop losses, post-harvest losses, and localized calamities.',
    ],
    requiredDocuments: [
      'Aadhaar Card',
      'Land record (RoR) or valid tenancy/sharecropper agreement',
      'Sowing certificate / crop details',
      'Bank account passbook',
    ],
    applicationProcess: [
      'Apply via pmfby.gov.in, nearest CSC, participating bank branch, or Agriculture Insurance portal before the seasonal cut-off date.',
      'Report crop loss within 72 hours via the Crop Insurance App or helpline (14447).',
    ],
    translations: {
      hi: {
        sector: 'फसल बीमा',
        description: 'प्राकृतिक आपदा, कीट और प्रतिकूल मौसम से फसल नुकसान पर किसानों को सुरक्षा देने वाली सरकारी फसल बीमा योजना।',
        eligibility: [
          'अधिसूचित क्षेत्रों में अधिसूचित फसल उगाने वाले सभी किसान (बटाईदार और काश्तकार सहित)।',
          'ऋणी और गैर-ऋणी दोनों किसान अंतिम तिथि से पहले आवेदन कर सकते हैं।',
        ],
        benefits: [
          'कम किसान प्रीमियम: खरीफ के लिए अधिकतम 2%, रबी के लिए 1.5% और बागवानी/वाणिज्यिक फसलों के लिए 5%; शेष प्रीमियम सरकार वहन करती है।',
        ],
        requiredDocuments: ['आधार कार्ड', 'भूमि रिकॉर्ड या बटाईदारी अनुबंध', 'बुवाई प्रमाणपत्र / फसल विवरण', 'बैंक पासबुक'],
        applicationProcess: [
          'अंतिम तिथि से पहले pmfby.gov.in, नजदीकी CSC या बैंक शाखा के माध्यम से बीमा कराएं।',
          'फसल नुकसान होने पर 72 घंटे के भीतर Crop Insurance App या हेल्पलाइन 14447 पर सूचना दें।',
        ],
      },
      or: {
        sector: 'ଫସଲ ବୀମା',
        description: 'ପ୍ରାକୃତିକ ବିପର୍ଯ୍ୟୟ, କୀଟପତଙ୍ଗ ଏବଂ ଖରାପ ପାଗ ଯୋଗୁଁ ଫସଲ କ୍ଷତିରୁ ଚାଷୀଙ୍କୁ ସୁରକ୍ଷା ଦେଉଥିବା ସରକାରୀ ବୀମା ଯୋଜନା।',
        eligibility: [
          'ବିଜ୍ଞପିତ ଅଞ୍ଚଳରେ ବିଜ୍ଞପିତ ଫସଲ ଚାଷ କରୁଥିବା ସମସ୍ତ ଚାଷୀ (ଭାଗଚାଷୀଙ୍କ ସମେତ)।',
          'ଋଣୀ ଓ ଅଣ-ଋଣୀ ଉଭୟ ଚାଷୀ ନିର୍ଦ୍ଧାରିତ ତାରିଖ ପୂର୍ବରୁ ନାମ ଲେଖାଇପାରିବେ।',
        ],
        benefits: [
          'କମ୍ ପ୍ରିମିୟମ୍: ଖରିଫ ଫସଲ ପାଇଁ ସର୍ବାଧିକ ୨%, ରବି ପାଇଁ ୧.୫% ଏବଂ ଉଦ୍ୟାନ କୃଷି/ବାଣିଜ୍ୟିକ ଫସଲ ପାଇଁ ୫%; ବାକି ଅଂଶ ସରକାର ବହନ କରନ୍ତି।',
        ],
        requiredDocuments: ['ଆଧାର କାର୍ଡ', 'ଜମି ପଟ୍ଟା କିମ୍ବା ଭାଗଚାଷୀ ଚୁକ୍ତିନାମା', 'ବୁଣା ପ୍ରମାଣପତ୍ର / ଫସଲ ତଥ୍ୟ', 'ବ୍ୟାଙ୍କ ପାସବୁକ୍'],
        applicationProcess: [
          'ନିର୍ଦ୍ଧାରିତ ସମୟ ପୂର୍ବରୁ pmfby.gov.in, ନିକଟସ୍ଥ CSC କିମ୍ବା ବ୍ୟାଙ୍କ ଶାଖାରେ ଆବେଦନ କରନ୍ତୁ।',
          'ଫସଲ କ୍ଷତି ହେଲେ ୭୨ ଘଣ୍ଟା ମଧ୍ୟରେ Crop Insurance App କିମ୍ବା ୧୪୪୪୭ ହେଲ୍ପଲାଇନ୍‌ରେ ଜଣାନ୍ତୁ।',
        ],
      },
    },
    officialUrl: 'https://pmfby.gov.in/',
  },
  {
    id: 'soil-health-card',
    name: 'Soil Health Card (SHC) Scheme',
    state: 'All India',
    category: 'all',
    sector: 'Soil Testing & Nutrient Advisory',
    description:
      'Provides farmers with a periodic report on soil nutrient status and crop-wise fertilizer recommendations to improve soil fertility and reduce excess fertilizer cost.',
    eligibility: ['All farmers across India owning or cultivating agricultural land.'],
    benefits: [
      'Soil testing for macro- and micro-nutrients (N, P, K, pH, EC, OC, S, Zn, Fe, B, Mn, Cu).',
      'Crop-specific balanced fertilizer and organic amendment dosage recommendations.',
    ],
    requiredDocuments: ['Farmer name, mobile number, Aadhaar/ID, and plot survey/khata number.'],
    applicationProcess: [
      'Contact your Block Agriculture Office, KVK, or soil testing lab to submit a soil sample.',
      'Download or view your Soil Health Card online at soilhealth.dac.gov.in.',
    ],
    translations: {
      hi: {
        sector: 'मृदा परीक्षण और पोषक सलाह',
        description: 'मिट्टी के पोषक तत्वों की जांच कर फसल के अनुसार संतुलित उर्वरक की सलाह देने वाली योजना।',
        eligibility: ['भारत के सभी किसान जो खेती की भूमि के मालिक हैं या खेती करते हैं।'],
        benefits: ['मिट्टी के मुख्य व सूक्ष्म पोषक तत्वों की जांच तथा खाद खर्च घटाने के लिए संतुलित उर्वरक सिफारिश।'],
        requiredDocuments: ['किसान का नाम, मोबाइल नंबर, आधार और खेत का खसरा/खाता नंबर।'],
        applicationProcess: [
          'मिट्टी का नमूना जमा करने के लिए अपने ब्लॉक कृषि कार्यालय, KVK या मृदा परीक्षण प्रयोगशाला से संपर्क करें।',
          'soilhealth.dac.gov.in पर अपना मृदा स्वास्थ्य कार्ड ऑनलाइन देखें।',
        ],
      },
      or: {
        sector: 'ମୃତ୍ତିକା ପରୀକ୍ଷା ଓ ସାର ପରାମର୍ଶ',
        description: 'ମାଟିର ପୋଷକ ତତ୍ତ୍ୱ ପରୀକ୍ଷା କରି ଫସଲ ଅନୁଯାୟୀ ସନ୍ତୁଳିତ ସାର ପରାମର୍ଶ ଦେଉଥିବା ଯୋଜନା।',
        eligibility: ['ଭାରତର ସମସ୍ତ ଚାଷୀ ଯିଏ ଚାଷ ଜମିର ମାଲିକ କିମ୍ବା ଚାଷ କରୁଛନ୍ତି।'],
        benefits: ['ମାଟିର ପୋଷକ ତତ୍ତ୍ୱ ପରୀକ୍ଷା ଏବଂ ଅତିରିକ୍ତ ସାର ଖର୍ଚ୍ଚ କମାଇବା ପାଇଁ ସଠିକ୍ ସାର ସୁପାରିଶ।'],
        requiredDocuments: ['ଚାଷୀଙ୍କ ନାମ, ମୋବାଇଲ୍ ନମ୍ବର, ଆଧାର ଏବଂ ଜମି ଖାତା ନମ୍ବର।'],
        applicationProcess: [
          'ମାଟି ନମୁନା ଦେବା ପାଇଁ ବ୍ଲକ୍ କୃଷି କାର୍ଯ୍ୟାଳୟ, KVK କିମ୍ବା ମୃତ୍ତିକା ପରୀକ୍ଷା କେନ୍ଦ୍ର ସହ ଯୋଗାଯୋଗ କରନ୍ତୁ।',
          'soilhealth.dac.gov.in ରେ ଅନଲାଇନ୍‌ରେ ଆପଣଙ୍କ Soil Health Card ଦେଖନ୍ତୁ।',
        ],
      },
    },
    officialUrl: 'https://soilhealth.dac.gov.in/',
  },
  {
    id: 'odisha-mkuy',
    name: 'MKUY (Mukhyamantri Krushi Udyog Yojana — Odisha)',
    state: 'Odisha',
    category: 'all',
    sector: 'Agri-Enterprise & Capital Subsidy',
    description:
      'Odisha state scheme promoting commercial agri-enterprises, protected cultivation, horticulture, cold storage, and farm mechanization with capital investment subsidy.',
    eligibility: ['Residents of Odisha including individual farmers, SHGs, FPOs, and agri-entrepreneurs.'],
    benefits: [
      'Capital investment subsidy up to 40%–50% of project cost (higher subsidy cap for women, SC/ST, and FPOs as per official Odisha guidelines).',
    ],
    requiredDocuments: ['Aadhaar Card & PAN', 'Land documents / registered lease', 'Detailed Project Report (DPR)', 'Bank loan sanction (if bank-financed)'],
    applicationProcess: [
      'Register and submit application online through the GO-SUGAM portal of Odisha.',
      'District-level committee reviews DPR and issues Go-Ahead approval.',
    ],
    translations: {
      hi: {
        sector: 'कृषि उद्यम और पूंजी सब्सिडी',
        description: 'ओडिशा में वाणिज्यिक कृषि उद्यम, बागवानी, कोल्ड स्टोरेज और कृषि मशीनीकरण को बढ़ावा देने वाली राज्य योजना।',
        eligibility: ['ओडिशा के निवासी किसान, स्वयं सहायता समूह (SHG), FPO और कृषि उद्यमी।'],
        benefits: ['परियोजना लागत पर 40%–50% तक पूंजीगत सब्सिडी (सरकारी दिशानिर्देशों के अनुसार)।'],
        requiredDocuments: ['आधार और पैन कार्ड', 'भूमि दस्तावेज / पंजीकृत पट्टा', 'विस्तृत परियोजना रिपोर्ट (DPR)', 'बैंक ऋण स्वीकृति (यदि लागू हो)'],
        applicationProcess: ['ओडिशा के GO-SUGAM पोर्टल पर ऑनलाइन आवेदन जमा करें और जिला समिति की स्वीकृति प्राप्त करें।'],
      },
      or: {
        sector: 'କୃଷି ଉଦ୍ୟୋଗ ଓ ପୁଞ୍ଜି ସବସିଡି',
        description: 'ଓଡ଼ିଶାରେ ବାଣିଜ୍ୟିକ କୃଷି ଉଦ୍ୟୋଗ, ଉଦ୍ୟାନ କୃଷି, ଶୀତଳ ଭଣ୍ଡାର ଏବଂ କୃଷି ଯାନ୍ତ୍ରିକୀକରଣ ପାଇଁ ସବସିଡି ଯୋଜନା।',
        eligibility: ['ଓଡ଼ିଶାର ବ୍ୟକ୍ତିଗତ ଚାଷୀ, ସ୍ୱୟଂ ସହାୟକ ଗୋଷ୍ଠୀ (SHG), FPO ଏବଂ କୃଷି ଉଦ୍ୟୋଗୀ।'],
        benefits: ['ପ୍ରକଳ୍ପ ଖର୍ଚ୍ଚର ୪୦%–୫୦% ପର୍ଯ୍ୟନ୍ତ ପୁଞ୍ଜି ସବସିଡି (ଓଡ଼ିଶା ସରକାରୀ ନିୟମ ଅନୁଯାୟୀ)।'],
        requiredDocuments: ['ଆଧାର ଓ ପ୍ୟାନ୍ କାର୍ଡ', 'ଜମି କାଗଜପତ୍ର / ପଞ୍ଜୀକୃତ ଲିଜ୍', 'ବିସ୍ତୃତ ପ୍ରକଳ୍ପ ରିପୋର୍ଟ (DPR)', 'ବ୍ୟାଙ୍କ ଋଣ ମଞ୍ଜୁରୀ (ଯଦି ପ୍ରଯୁଜ୍ୟ)'],
        applicationProcess: ['ଓଡ଼ିଶାର GO-SUGAM ପୋର୍ଟାଲ୍ ମାଧ୍ୟମରେ ଅନଲାଇନ୍ ଆବେଦନ କରନ୍ତୁ।'],
      },
    },
    officialUrl: 'https://sugam.odisha.gov.in/',
  },
  {
    id: 'enam',
    name: 'e-NAM (National Agriculture Market)',
    state: 'All India',
    category: 'all',
    sector: 'Market Access & Fair Pricing',
    description:
      'Pan-India electronic trading portal networking existing APMC mandis to create a unified national market for transparent price discovery of agricultural produce.',
    eligibility: ['All farmers, FPOs, and licensed traders connected to e-NAM integrated mandis.'],
    benefits: ['Transparent auction pricing, quality assaying, and direct bank payment settlement without middleman exploitation.'],
    requiredDocuments: ['Aadhaar / ID Proof', 'Bank account details (IFSC & account number)', 'Mobile number'],
    applicationProcess: ['Register free on enam.gov.in or at your nearest e-NAM integrated mandi helpdesk.'],
    translations: {
      hi: {
        sector: 'बाजार पहुंच और उचित मूल्य',
        description: 'कृषि उपज के पारदर्शी ऑनलाइन व्यापार और सही दाम दिलाने वाला राष्ट्रीय इलेक्ट्रॉनिक मंडी पोर्टल।',
        eligibility: ['e-NAM से जुड़ी मंडियों के सभी किसान, FPO और पंजीकृत व्यापारी।'],
        benefits: ['पारदर्शी नीलामी मूल्य, गुणवत्ता जांच और बिचौलियों के बिना सीधे बैंक खाते में भुगतान।'],
        requiredDocuments: ['आधार / पहचान पत्र', 'बैंक खाता विवरण (IFSC व खाता संख्या)', 'मोबाइल नंबर'],
        applicationProcess: ['enam.gov.in पर या नजदीकी e-NAM मंडी हेल्पडेस्क पर निःशुल्क पंजीकरण करें।'],
      },
      or: {
        sector: 'ବଜାର ସୁବିଧା ଓ ଉଚିତ ମୂଲ୍ୟ',
        description: 'କୃଷି ଉତ୍ପାଦର ସ୍ୱଚ୍ଛ ଅନଲାଇନ୍ ବିକ୍ରୟ ଏବଂ ଉଚିତ ମୂଲ୍ୟ ପାଇଁ ଜାତୀୟ ଇଲେକ୍ଟ୍ରୋନିକ୍ ମଣ୍ଡି ପୋର୍ଟାଲ୍।',
        eligibility: ['e-NAM ସଂଯୁକ୍ତ ମଣ୍ଡି ସହ ଜଡ଼ିତ ସମସ୍ତ ଚାଷୀ ଓ FPO।'],
        benefits: ['ସ୍ୱଚ୍ଛ ନିଲାମ ମୂଲ୍ୟ, ଗୁଣବତ୍ତା ପରୀକ୍ଷା ଏବଂ ମଧ୍ୟସ୍ଥି ବିନା ସିଧାସଳଖ ବ୍ୟାଙ୍କ ପେମେଣ୍ଟ।'],
        requiredDocuments: ['ଆଧାର / ପରିଚୟ ପତ୍ର', 'ବ୍ୟାଙ୍କ ଖାତା ତଥ୍ୟ (IFSC ଓ ଆକାଉଣ୍ଟ ନମ୍ବର)', 'ମୋବାଇଲ୍ ନମ୍ବର'],
        applicationProcess: ['enam.gov.in ରେ କିମ୍ବା ନିକଟସ୍ଥ e-NAM ମଣ୍ଡି ହେଲ୍ପଡେସ୍କରେ ମାଗଣା ପଞ୍ଜୀକରଣ କରନ୍ତୁ।'],
      },
    },
    officialUrl: 'https://enam.gov.in/',
  },
  {
    id: 'pkvy',
    name: 'PKVY (Paramparagat Krishi Vikas Yojana)',
    state: 'All India',
    category: 'small_marginal',
    sector: 'Organic Farming',
    description:
      'Supports cluster-based organic farming and PGS-India certification to reduce chemical input dependency and improve soil health.',
    eligibility: ['Farmers forming or joining an organic farming cluster (typically 20+ hectares / farmer group).'],
    benefits: ['Financial assistance per hectare over 3 years for organic inputs, PGS certification, packing, and marketing support as per scheme norms.'],
    requiredDocuments: ['Aadhaar Card', 'Landholding proof', 'Cluster / FPO membership details'],
    applicationProcess: ['Approach your District/Block Agriculture Office or State Organic Nodal Agency to join an approved cluster.'],
    translations: {
      hi: {
        sector: 'जैविक खेती',
        description: 'रासायनिक खाद की निर्भरता कम करने और मिट्टी की उर्वरता बढ़ाने के लिए समूह आधारित जैविक खेती योजना।',
        eligibility: ['जैविक खेती क्लस्टर बनाने या उससे जुड़ने वाले किसान।'],
        benefits: ['जैविक आदान, PGS प्रमाणन, पैकिंग और विपणन सहायता के लिए योजना मानदंडों के अनुसार 3 वर्षों तक प्रति हेक्टेयर सहायता।'],
        requiredDocuments: ['आधार कार्ड', 'भूमि प्रमाण पत्र', 'क्लस्टर / FPO सदस्यता विवरण'],
        applicationProcess: ['स्वीकृत क्लस्टर से जुड़ने के लिए अपने जिला/ब्लॉक कृषि कार्यालय से संपर्क करें।'],
      },
      or: {
        sector: 'ଜୈବିକ ଚାଷ',
        description: 'ରାସାୟନିକ ସାର ବ୍ୟବହାର କମାଇବା ଓ ମାଟିର ଉର୍ବରତା ବଢ଼ାଇବା ପାଇଁ କ୍ଲଷ୍ଟର-ଆଧାରିତ ଜୈବିକ ଚାଷ ଯୋଜନା।',
        eligibility: ['ଜୈବିକ ଚାଷ କ୍ଲଷ୍ଟରରେ ସାମିଲ ହେଉଥିବା ଚାଷୀ ସମୂହ।'],
        benefits: ['ଜୈବିକ ଉପକରଣ, PGS ପ୍ରମାଣପତ୍ର ଏବଂ ବଜାର ସହାୟତା ପାଇଁ ଯୋଜନା ନିୟମ ଅନୁଯାୟୀ ୩ ବର୍ଷ ପର୍ଯ୍ୟନ୍ତ ଆର୍ଥିକ ସହାୟତା।'],
        requiredDocuments: ['ଆଧାର କାର୍ଡ', 'ଜମି ପ୍ରମାଣପତ୍ର', 'କ୍ଲଷ୍ଟର / FPO ସଦସ୍ୟତା ତଥ୍ୟ'],
        applicationProcess: ['ଅନୁମୋଦିତ କ୍ଲଷ୍ଟରରେ ଯୋଗଦେବା ପାଇଁ ଜିଲ୍ଲା/ବ୍ଲକ୍ କୃଷି କାର୍ଯ୍ୟାଳୟ ସହ ଯୋଗାଯୋଗ କରନ୍ତୁ।'],
      },
    },
    officialUrl: 'https://pgsindia-ncof.gov.in/',
  },
];

const DISCLAIMERS = {
  en: 'Eligibility norms and seasonal cut-off dates should always be verified directly on the linked official government portal or nearest Block Agriculture Office / CSC.',
  hi: 'पात्रता नियम और अंतिम तिथियों की पुष्टि हमेशा संबंधित आधिकारिक सरकारी पोर्टल या नजदीकी ब्लॉक कृषि कार्यालय / CSC पर करें।',
  or: 'ଯୋଗ୍ୟତା ନିୟମ ଓ ଶେଷ ତାରିଖ ସର୍ବଦା ସଂଲଗ୍ନ ଆଧିକାରିକ ସରକାରୀ ପୋର୍ଟାଲ୍ କିମ୍ବା ବ୍ଲକ୍ କୃଷି କାର୍ଯ୍ୟାଳୟ / CSC ରେ ଯାଞ୍ଚ କରନ୍ତୁ।',
};

export function findGovernmentSchemes({ state = 'All', category = 'all', search = '', language = 'en' } = {}) {
  const lang = ['en', 'hi', 'or'].includes(language) ? language : 'en';
  const stateLower = (state || '').trim().toLowerCase();
  const catLower = (category || 'all').trim().toLowerCase();
  const searchLower = (search || '').trim().toLowerCase();

  const matches = VERIFIED_SCHEMES.filter((scheme) => {
    const schemeState = scheme.state.toLowerCase();
    const stateOk =
      !stateLower ||
      stateLower === 'all' ||
      schemeState === 'all india' ||
      schemeState.includes(stateLower);

    const catOk =
      !catLower ||
      catLower === 'all' ||
      scheme.category === 'all' ||
      scheme.category === catLower;

    const localized = scheme.translations?.[lang];
    const searchOk =
      !searchLower ||
      scheme.name.toLowerCase().includes(searchLower) ||
      scheme.description.toLowerCase().includes(searchLower) ||
      scheme.sector.toLowerCase().includes(searchLower) ||
      scheme.state.toLowerCase().includes(searchLower) ||
      (localized?.description || '').toLowerCase().includes(searchLower) ||
      (localized?.sector || '').toLowerCase().includes(searchLower);

    return stateOk && catOk && searchOk;
  }).map((scheme) => {
    const loc = lang !== 'en' ? scheme.translations?.[lang] : null;
    return {
      id: scheme.id,
      name: scheme.name,
      state: scheme.state,
      category: scheme.category,
      sector: loc?.sector || scheme.sector,
      description: loc?.description || scheme.description,
      eligibility: loc?.eligibility || scheme.eligibility,
      benefits: loc?.benefits || scheme.benefits,
      requiredDocuments: loc?.requiredDocuments || scheme.requiredDocuments,
      applicationProcess: loc?.applicationProcess || scheme.applicationProcess,
      officialUrl: scheme.officialUrl,
    };
  });

  return {
    ok: true,
    source: 'Verified Government of India & Government of Odisha Official Scheme Registry',
    disclaimer: DISCLAIMERS[lang] || DISCLAIMERS.en,
    count: matches.length,
    schemes: matches,
  };
}
