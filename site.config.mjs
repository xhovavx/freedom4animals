// ─────────────────────────────────────────────────────────────
//  Site settings. Most day-to-day changes happen here or in
//  src/locales/<lang>.json — no code knowledge needed.
// ─────────────────────────────────────────────────────────────

export default {
  siteUrl: 'https://freedom4animals.org',

  // Languages. The first one is the default and is served at "/".
  // Every other language is served at "/<code>/".
  // To add a language: copy src/locales/en.json to src/locales/<code>.json,
  // translate it, and add a line here. Missing strings fall back to `fallback`.
  locales: [
    { code: 'he', name: 'עברית', short: 'עב', dir: 'rtl', ogLocale: 'he_IL' },
    { code: 'en', name: 'English', short: 'EN', dir: 'ltr', ogLocale: 'en_US', fallback: 'he' },
    { code: 'ru', name: 'Русский', short: 'RU', dir: 'ltr', ogLocale: 'ru_RU', fallback: 'en' },
    { code: 'fr', name: 'Français', short: 'FR', dir: 'ltr', ogLocale: 'fr_FR', fallback: 'en' },
    // { code: 'ar', name: 'العربية', short: 'ع', dir: 'rtl', ogLocale: 'ar_IL', fallback: 'he' },
  ],

  // Logo per language (Hebrew-first logo for RTL, English-first for the rest).
  logos: { he: '/brand/logo-he.png', default: '/brand/logo-en.png' },

  contact: {
    email: 'contact@freedom4animals.org',
    phone: '052-8667453',
    phoneIntl: '+972528667453',
  },

  social: [
    { id: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/freedom_4_animals/' },
    { id: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/freedom4animalsIsrael' },
    { id: 'tiktok', label: 'TikTok', url: 'https://www.tiktok.com/@freedom4animals' },
    { id: 'youtube', label: 'YouTube', url: 'https://youtube.com/@freedomforanimals6100' },
    { id: 'x', label: 'X', url: 'https://twitter.com/hofechbaalehaim' },
    { id: 'linkedin', label: 'LinkedIn', url: 'https://il.linkedin.com/company/freedom4animals' },
  ],

  links: {
    // Where every "Donate" button goes. Point it at the donation provider when ready.
    donate: 'https://freedom4animals.org/donate/',
    pigsCampaign: 'https://pigs.freedom4animals.org',
    livePetition: 'https://freedom4animals.org/on-their-way-to-hell/',
    petitions: 'https://freedom4animals.org/%d7%aa%d7%95%d7%a1%d7%99%d7%a4%d7%95-%d7%a7%d7%95%d7%9c-%d7%9c%d7%a2%d7%a6%d7%95%d7%9e%d7%95%d7%aa/',
    veganGuide: 'https://freedom4animals.org/download/2364/',
    report2023: 'https://freedom4animals.org/wp-content/uploads/2024/07/DOC-20240509-WA0052_240724_125331_compressed.pdf',
    report2022: 'https://freedom4animals.org/wp-content/uploads/2024/08/Freedom-for-Animals-2022-Rev1.pdf',
    wfa: 'https://wfa.org',
  },

  // Photos. These currently load from the existing sites; before launch, copy them
  // into public/images/ and change the paths to "/images/<file>".
  images: {
    pigHero: 'https://pigs.freedom4animals.org/assets/hero-pig1-Dzhy18gi.webp',
    pig2: 'https://pigs.freedom4animals.org/assets/hero-pig2-3osvftD8.webp',
    pig3: 'https://pigs.freedom4animals.org/assets/hero-pig3-DGdjqT0f.webp',
    pig4: 'https://pigs.freedom4animals.org/assets/hero-pig4-C2yYp9Fz.webp',
    pig5: 'https://pigs.freedom4animals.org/assets/hero-pig5-NAxPgyS1.webp',
    pigTruck: 'https://pigs.freedom4animals.org/assets/OG.jpg',
    pigInv1: 'https://pigs.freedom4animals.org/assets/investigation-pigs1-BdGxRmWZ.webp',
    pigInv2: 'https://pigs.freedom4animals.org/assets/investigation-pigs2-Dj-Cf7En.webp',
    farm: 'https://freedom4animals.org/wp-content/uploads/2024/07/FARM-ANIMALS.jpg',
    shipments: 'https://static.wixstatic.com/media/ecd25a_4e96661b4b7243b09c9c2dc1fd7b2c36~mv2_d_1920_1280_s_2.jpg',
    shipmentsInv: 'https://static.wixstatic.com/media/ecd25a_8f52a19028374b9e936114a877681ceb~mv2.jpg',
    shipmentsBanner: 'https://freedom4animals.org/wp-content/uploads/2026/07/WhatsApp-Image-2026-07-13-at-11.41.30.jpeg',
    investigations: 'https://freedom4animals.org/wp-content/uploads/2024/07/חופש-לבעלי-החיים-תחקירים.jpg',
    legislation: 'https://freedom4animals.org/wp-content/uploads/2024/07/חופש-לבעלי-החיים-חקיקה-ולוביזם.jpg',
    education: 'https://freedom4animals.org/wp-content/uploads/2024/07/חופש-לבעלי-החיים-חינוך-למען-הסביבה-והחי.jpg',
    climate: 'https://freedom4animals.org/wp-content/uploads/2024/08/למען-האקלים.jpg',
    beach: 'https://freedom4animals.org/wp-content/uploads/2024/08/מנקים-את-החופים.jpg',
    fishReport: 'https://freedom4animals.org/wp-content/uploads/2025/03/דוח-עמותת-חופש-לבעלי-החיים-על-יבוא-דגים.jpg',
    report2023: 'https://freedom4animals.org/wp-content/uploads/2024/08/דוח-2023.jpg',
    report2022: 'https://freedom4animals.org/wp-content/uploads/2024/08/דוח-לשנת-2022.jpg',
  },

  // Campaigns that have their own website and channels (shown on the campaign page).
  campaignSites: {
    pigs: { url: 'https://pigs.freedom4animals.org' },
    'live-shipments': {
      url: 'https://www.shiptohell.org',
      volunteer: 'https://docs.google.com/forms/d/17UNrgqcV7Zv-0RQY7yIbIDrkGGvwvCU3FTy7C89I42Q/viewform',
      social: [
        { id: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/IsraelAgainstLiveShipments/' },
        { id: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/israel.against.live.shipments/' },
        { id: 'youtube', label: 'YouTube', url: 'https://www.youtube.com/channel/UCgJDxkpeS6bVr2Dh3GsHSjw' },
        { id: 'x', label: 'X', url: 'https://twitter.com/BanLivExport_IL' },
      ],
    },
  },

  // Donation amounts shown on the donate page (₪), same as the pigs campaign.
  donationAmounts: [36, 72, 103, 360, 518],
};
