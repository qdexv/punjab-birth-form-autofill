// Deterministic English-to-Gurmukhi (Punjabi) transliterator + official Punjab government terms dictionary.
// Works 100% locally in the browser with zero network calls or server storage.

const OFFICIAL_DICTIONARY: Record<string, string> = {
  // Relations
  self: 'ਖੁਦ',
  father: 'ਪਿਤਾ',
  mother: 'ਮਾਤਾ',
  son: 'ਪੁੱਤਰ',
  daughter: 'ਪੁੱਤਰੀ',
  brother: 'ਭਰਾ',
  sister: 'ਭੈਣ',
  husband: 'ਪਤੀ',
  wife: 'ਪਤਨੀ',
  grandfather: 'ਦਾਦਾ',
  grandmother: 'ਦਾਦੀ',
  guardian: 'ਸਰਪ੍ਰਸਤ',
  uncle: 'ਚਾਚਾ / ਤਾਇਆ',
  aunt: 'ਭੂਆ / ਮਾਸੀ',

  // Genders
  male: 'ਪੁਰਸ਼',
  female: 'ਔਰਤ',
  transgender: 'ਟਰਾਂਸਜੈਂਡਰ',

  // Designations
  sarpanch: 'ਸਰਪੰਚ',
  panch: 'ਪੰਚ',
  'municipal councilor': 'ਮਿਊਂਸਪਲ ਕੌਂਸਲਰ',
  mla: 'ਐਮ. ਐਲ. ਏ.',
  mp: 'ਐਮ. ਪੀ.',
  'gazetted officer': 'ਗਜ਼ਟਡ ਅਫਸਰ',

  // Address & institutional terms
  village: 'ਪਿੰਡ',
  vill: 'ਪਿੰਡ',
  vpo: 'ਪਿੰਡ ਤੇ ਡਾਕਘਰ',
  po: 'ਡਾਕਘਰ',
  tehsil: 'ਤਹਿਸੀਲ',
  teh: 'ਤਹਿਸੀਲ',
  district: 'ਜ਼ਿਲ੍ਹਾ',
  distt: 'ਜ਼ਿਲ੍ਹਾ',
  dist: 'ਜ਼ਿਲ੍ਹਾ',
  state: 'ਰਾਜ',
  punjab: 'ਪੰਜਾਬ',
  india: 'ਭਾਰਤ',
  ward: 'ਵਾਰਡ',
  mohalla: 'ਮੁਹੱਲਾ',
  street: 'ਗਲੀ',
  road: 'ਰੋਡ',
  bazar: 'ਬਜ਼ਾਰ',
  bazaar: 'ਬਜ਼ਾਰ',
  wala: 'ਵਾਲਾ',
  wali: 'ਵਾਲੀ',
  nagar: 'ਨਗਰ',
  colony: 'ਕਾਲੋਨੀ',
  enclave: 'ਐਨਕਲੇਵ',
  sector: 'ਸੈਕਟਰ',
  phase: 'ਫੇਜ਼',
  house: 'ਮਕਾਨ',
  'h.no': 'ਮਕਾਨ ਨੰ.',
  'house no': 'ਮਕਾਨ ਨੰ.',
  near: 'ਨੇੜੇ',
  opposite: 'ਸਾਹਮਣੇ',
  opp: 'ਸਾਹਮਣੇ',
  pin: 'ਪਿੰਨ',
  hospital: 'ਹਸਪਤਾਲ',
  'civil hospital': 'ਸਿਵਲ ਹਸਪਤਾਲ',
  'govt hospital': 'ਸਰਕਾਰੀ ਹਸਪਤਾਲ',
  'government hospital': 'ਸਰਕਾਰੀ ਹਸਪਤਾਲ',
  'nursing home': 'ਨਰਸਿੰਗ ਹੋਮ',
  'medical college': 'ਮੈਡੀਕਲ ਕਾਲਜ',
  home: 'ਘਰ',
  block: 'ਬਲਾਕ',
  office: 'ਦਫ਼ਤਰ',

  // Punjab Districts & Major Cities
  amritsar: 'ਅੰਮ੍ਰਿਤਸਰ',
  barnala: 'ਬਰਨਾਲਾ',
  bathinda: 'ਬਠਿੰਡਾ',
  faridkot: 'ਫਰੀਦਕੋਟ',
  'fatehgarh sahib': 'ਫਤਿਹਗੜ੍ਹ ਸਾਹਿਬ',
  fazilka: 'ਫਾਜ਼ਿਲਕਾ',
  ferozepur: 'ਫਿਰੋਜ਼ਪੁਰ',
  firozpur: 'ਫਿਰੋਜ਼ਪੁਰ',
  gurdaspur: 'ਗੁਰਦਾਸਪੁਰ',
  hoshiarpur: 'ਹੁਸ਼ਿਆਰਪੁਰ',
  jalandhar: 'ਜਲੰਧਰ',
  kapurthala: 'ਕਪੂਰਥਲਾ',
  ludhiana: 'ਲੁਧਿਆਣਾ',
  malerkotla: 'ਮਲੇਰਕੋਟਲਾ',
  mansa: 'ਮਾਨਸਾ',
  moga: 'ਮੋਗਾ',
  mohali: 'ਮੋਹਾਲੀ',
  'sas nagar': 'ਐਸ.ਏ.ਐਸ. ਨਗਰ',
  muktsar: 'ਮੁਕਤਸਰ',
  'sri muktsar sahib': 'ਸ੍ਰੀ ਮੁਕਤਸਰ ਸਾਹਿਬ',
  nawanshahr: 'ਨਵਾਂਸ਼ਹਿਰ',
  'sbs nagar': 'ਸ਼ਹੀਦ ਭਗਤ ਸਿੰਘ ਨਗਰ',
  pathankot: 'ਪਠਾਨਕੋਟ',
  patiala: 'ਪਟਿਆਲਾ',
  rupnagar: 'ਰੂਪਨਗਰ',
  ropar: 'ਰੋਪੜ',
  sangrur: 'ਸੰਗਰੂਰ',
  'tarn taran': 'ਤਰਨ ਤਾਰਨ',
  chandigarh: 'ਚੰਡੀਗੜ੍ਹ',
  khanna: 'ਖੰਨਾ',
  phagwara: 'ਫਗਵਾੜਾ',
  batala: 'ਬਟਾਲਾ',
  abohar: 'ਅਬੋਹਰ',
  rajpura: 'ਰਾਜਪੁਰਾ',
  jagapuri: 'ਜਗਰਾਉਂ',
  jagraon: 'ਜਗਰਾਉਂ',
  samrala: 'ਸਮਰਾਲਾ',
  payal: 'ਪਾਇਲ',
  nakodar: 'ਨਕੋਦਰ',
  phillaur: 'ਫਿਲੌਰ',
  dasuya: 'ਦਸੂਹਾ',
  garshankar: 'ਗੜ੍ਹਸ਼ੰਕਰ',
  sunam: 'ਸੁਨਾਮ',
  dhuri: 'ਧੂਰੀ',
  nabha: 'ਨਾਭਾ',
  samana: 'ਸਮਾਣਾ',
  zira: 'ਜ਼ੀਰਾ',
  kotkapura: 'ਕੋਟਕਪੂਰਾ',
  jaito: 'ਜੈਤੋ',
  rampura: 'ਰਾਮਪੁਰਾ',
  talwandi: 'ਤਲਵੰਡੀ',
  anandpur: 'ਅਨੰਦਪੁਰ',
  kharar: 'ਖਰੜ',
  dera: 'ਡੇਰਾ',
  bassi: 'ਬੱਸੀ',

  // Common Punjabi Names & Surnames
  singh: 'ਸਿੰਘ',
  kaur: 'ਕੌਰ',
  kumar: 'ਕੁਮਾਰ',
  kumari: 'ਕੁਮਾਰੀ',
  devi: 'ਦੇਵੀ',
  sharma: 'ਸ਼ਰਮਾ',
  verma: 'ਵਰਮਾ',
  gupta: 'ਗੁਪਤਾ',
  bansal: 'ਬੰਸਲ',
  garg: 'ਗਰਗ',
  mittal: 'ਮਿੱਤਲ',
  gill: 'ਗਿੱਲ',
  sandhu: 'ਸੰਧੂ',
  sidhu: 'ਸਿੱਧੂ',
  brar: 'ਬਰਾੜ',
  grewal: 'ਗਰੇਵਾਲ',
  dhillon: 'ਢਿੱਲੋਂ',
  saini: 'ਸੈਣੀ',
  bajwa: 'ਬਾਜਵਾ',
  cheema: 'ਚੀਮਾ',
  virk: 'ਵਿਰਕ',
  randhawa: 'ਰੰਧਾਵਾ',
  mann: 'ਮਾਨ',
  aujla: 'ਔਜਲਾ',
  bhullar: 'ਭੁੱਲਰ',
  chahal: 'ਚਾਹਲ',
  johal: 'ਜੋਹਲ',
  kahlon: 'ਕਾਹਲੋਂ',
  kamboj: 'ਕੰਬੋਜ',
  luthra: 'ਲੂਥਰਾ',
  mehta: 'ਮਹਿਤਾ',
  joshi: 'ਜੋਸ਼ੀ',
  kapoor: 'ਕਪੂਰ',
  malhotra: 'ਮਲਹੋਤਰਾ',
  khanna_name: 'ਖੰਨਾ',
  arora: 'ਅਰੋੜਾ',
  bhatia: 'ਭਾਟੀਆ',
  chopra: 'ਚੋਪੜਾ',
  sood: 'ਸੂਦ',
  thakur: 'ਠਾਕੁਰ',
  shri: 'ਸ਼੍ਰੀ',
  smt: 'ਸ਼੍ਰੀਮਤੀ',
  sardar: 'ਸਰਦਾਰ',

  // Common reasons / purposes
  unawareness: 'ਅਣਜਾਣਪੁਣੇ ਕਾਰਨ',
  'domestic reasons': 'ਘਰੇਲੂ ਕਾਰਨਾਂ ਕਰਕੇ',
  'family reasons': 'ਪਰਿਵਾਰਕ ਕਾਰਨਾਂ ਕਰਕੇ',
  passport: 'ਪਾਸਪੋਰਟ',
  school: 'ਸਕੂਲ ਦਾਖਲਾ',
  'school admission': 'ਸਕੂਲ ਦਾਖਲੇ ਲਈ',
  education: 'ਪੜ੍ਹਾਈ',
  job: 'ਨੌਕਰੀ',
  aadhar: 'ਆਧਾਰ ਕਾਰਡ',
};

const CONSONANT_CLUSTERS: Array<[string, string]> = [
  ['ksh', 'ਕਸ਼'],
  ['chh', 'ਛ'],
  ['kh', 'ਖ'],
  ['gh', 'ਘ'],
  ['ch', 'ਚ'],
  ['jh', 'ਝ'],
  ['th', 'ਥ'],
  ['dh', 'ਧ'],
  ['ph', 'ਫ'],
  ['bh', 'ਭ'],
  ['sh', 'ਸ਼'],
  ['ng', 'ੰਗ'],
  ['ny', 'ਞ'],
  ['tr', 'ਤ੍ਰ'],
  ['pr', 'ਪ੍ਰ'],
  ['kr', 'ਕ੍ਰ'],
  ['gr', 'ਗ੍ਰ'],
  ['dr', 'ਦ੍ਰ'],
  ['br', 'ਬ੍ਰ'],
  ['k', 'ਕ'],
  ['g', 'ਗ'],
  ['c', 'ਕ'],
  ['j', 'ਜ'],
  ['t', 'ਤ'],
  ['d', 'ਦ'],
  ['n', 'ਨ'],
  ['p', 'ਪ'],
  ['f', 'ਫ'],
  ['b', 'ਬ'],
  ['m', 'ਮ'],
  ['y', 'ਯ'],
  ['r', 'ਰ'],
  ['l', 'ਲ'],
  ['v', 'ਵ'],
  ['w', 'ਵ'],
  ['s', 'ਸ'],
  ['h', 'ਹ'],
  ['z', 'ਜ਼'],
  ['q', 'ਕ'],
  ['x', 'ਕਸ'],
];

const VOWEL_INDEPENDENT: Array<[string, string]> = [
  ['aa', 'ਆ'],
  ['ai', 'ਐ'],
  ['au', 'ਔ'],
  ['ee', 'ਈ'],
  ['oo', 'ਊ'],
  ['ei', 'ਏ'],
  ['ou', 'ਔ'],
  ['a', 'ਅ'],
  ['e', 'ਏ'],
  ['i', 'ਇ'],
  ['o', 'ਓ'],
  ['u', 'ਉ'],
];

const VOWEL_MATRA: Array<[string, string]> = [
  ['aa', 'ਾ'],
  ['ai', 'ੈ'],
  ['au', 'ੌ'],
  ['ee', 'ੀ'],
  ['ea', 'ੀ'],
  ['oo', 'ੂ'],
  ['ou', 'ੌ'],
  ['ei', 'ੇ'],
  ['a', 'ਾ'],
  ['i', 'ਿ'],
  ['e', 'ੇ'],
  ['o', 'ੋ'],
  ['u', 'ੁ'],
];

function transliterateWord(word: string): string {
  const lower = word.toLowerCase();
  if (!lower) return '';
  if (OFFICIAL_DICTIONARY[lower]) {
    return OFFICIAL_DICTIONARY[lower];
  }
  // Keep pure numbers / punctuation intact
  if (/^[0-9.,\-/:()]+$/.test(word)) {
    return word;
  }

  // Normalize common Punjabi English-spelling endings:
  // "-inder" -> "ਿੰਦਰ" (Harjinder -> ਹਰਜਿੰਦਰ), "-jit" -> "jeet" (Manjit -> ਮਨਜੀਤ)
  let normalized = lower
    .replace(/inder\b/g, 'indar')
    .replace(/jit\b/g, 'jeet');

  let i = 0;
  let out = '';
  let prevWasConsonant = false;
  let canNasalize = false;

  while (i < normalized.length) {
    const rest = normalized.slice(i);

    // Handle 'n' + consonant nasalization (tippi/bindi) after a consonant or vowel
    if (canNasalize && rest.startsWith('n') && rest.length > 1) {
      const nextChar = rest[1];
      if (!'aeiou'.includes(nextChar)) {
        out += 'ੰ';
        i += 1;
        prevWasConsonant = false;
        canNasalize = false;
        continue;
      }
    }

    // Check vowels
    let matchedVowel = false;
    const vowelList = prevWasConsonant ? VOWEL_MATRA : VOWEL_INDEPENDENT;
    for (const [lat, gur] of vowelList) {
      if (rest.startsWith(lat)) {
        // Short 'a' inside a word after consonant is inherent schwa (unless at end of word)
        if (prevWasConsonant && lat === 'a' && i + 1 < normalized.length) {
          i += 1;
          prevWasConsonant = false;
          canNasalize = true;
          matchedVowel = true;
          break;
        }
        out += gur;
        i += lat.length;
        prevWasConsonant = false;
        canNasalize = true;
        matchedVowel = true;
        break;
      }
    }
    if (matchedVowel) continue;

    // Check consonants
    let matchedConsonant = false;
    for (const [lat, gur] of CONSONANT_CLUSTERS) {
      if (rest.startsWith(lat)) {
        out += gur;
        i += lat.length;
        prevWasConsonant = true;
        canNasalize = true;
        matchedConsonant = true;
        break;
      }
    }
    if (matchedConsonant) continue;

    // Fallback: pass character through
    out += word[i];
    i += 1;
    prevWasConsonant = false;
    canNasalize = false;
  }

  return out;
}

/**
 * Transliterates an English phrase (name, address, place) into Gurmukhi Punjabi.
 * Checks multi-word dictionary entries first, then word-by-word transliteration.
 */
export function toPunjabi(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';

  // If input already contains Gurmukhi characters, return as-is
  if (/[\u0A00-\u0A7F]/.test(trimmed)) {
    return trimmed;
  }

  const lowerFull = trimmed.toLowerCase();
  if (OFFICIAL_DICTIONARY[lowerFull]) {
    return OFFICIAL_DICTIONARY[lowerFull];
  }

  // Replace known multi-word phrases first
  let working = trimmed;
  const multiWordKeys = Object.keys(OFFICIAL_DICTIONARY)
    .filter((k) => k.includes(' '))
    .sort((a, b) => b.length - a.length);

  for (const phrase of multiWordKeys) {
    const regex = new RegExp(`\\b${phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
    working = working.replace(regex, OFFICIAL_DICTIONARY[phrase]);
  }

  // Split preserving separators (spaces, commas, slashes, hyphens)
  const tokens = working.split(/(\s+|[,/\-()])/);
  return tokens
    .map((token) => {
      if (!token || /^(\s+|[,/\-()])$/.test(token)) return token;
      if (/[\u0A00-\u0A7F]/.test(token)) return token;
      return transliterateWord(token);
    })
    .join('');
}

/**
 * Optional BYOK Gemini translation for natural-language Punjabi sentences (e.g., delayed reason).
 * Never stores the API key; runs purely in-memory when explicitly requested by the user.
 */
export async function translateWithGemini(
  englishText: string,
  fieldContext: string,
  apiKey: string
): Promise<string> {
  if (!englishText.trim() || !apiKey.trim()) {
    return toPunjabi(englishText);
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
    apiKey.trim()
  )}`;

  const prompt = `Translate/transliterate the following Punjab Government Birth Registration form field into formal Punjabi (Gurmukhi script only). Preserve names, numbers, and dates accurately. Return ONLY the Punjabi text, with no quotes or explanation.\n\nField: ${fieldContext}\nText: ${englishText}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.1, maxOutputTokens: 200 },
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini API error (${response.status})`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const result = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  return result || toPunjabi(englishText);
}
