/** Order is the order they're translated and listed in. `azure` is the Translator code, `live` keeps one up */
export const languages = [
  { code: 'en', name: 'English', hreflang: 'en', azure: 'en' },
  { code: 'de', name: 'Deutsch', hreflang: 'de', azure: 'de', live: true },
  { code: 'es', name: 'Español', hreflang: 'es', azure: 'es', live: true },
  { code: 'fr', name: 'Français', hreflang: 'fr', azure: 'fr', live: true },
  { code: 'pt', name: 'Português', hreflang: 'pt-BR', azure: 'pt', live: true },
  { code: 'it', name: 'Italiano', hreflang: 'it', azure: 'it', live: true },
  { code: 'ru', name: 'Русский', hreflang: 'ru', azure: 'ru', live: true },
  { code: 'ja', name: '日本語', hreflang: 'ja', azure: 'ja', live: true },
];

export const source = languages[0];
export const translated = languages.slice(1);
export const byCode = Object.fromEntries(languages.map((lang) => [lang.code, lang]));
