// Deterministic English-to-Gurmukhi (Punjabi) transliterator + official Punjab government terms & names dictionary.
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
  'municipal corporation': 'ਨਗਰ ਨਿਗਮ',
  'municipal council': 'ਨਗਰ ਕੌਂਸਲ',
  'nagar panchayat': 'ਨਗਰ ਪੰਚਾਇਤ',
  mla: 'ਐਮ. ਐਲ. ਏ.',
  mp: 'ਐਮ. ਪੀ.',
  'gazetted officer': 'ਗਜ਼ਟਡ ਅਫਸਰ',

  // Address & institutional terms
  village: 'ਪਿੰਡ',
  vill: 'ਪਿੰਡ',
  pind: 'ਪਿੰਡ',
  vpo: 'ਪਿੰਡ ਤੇ ਡਾਕਘਰ',
  po: 'ਡਾਕਘਰ',
  tehsil: 'ਤਹਿਸੀਲ',
  teh: 'ਤਹਿਸੀਲ',
  'sub district': 'ਤਹਿਸੀਲ',
  district: 'ਜ਼ਿਲ੍ਹਾ',
  distt: 'ਜ਼ਿਲ੍ਹਾ',
  dist: 'ਜ਼ਿਲ੍ਹਾ',
  state: 'ਰਾਜ',
  punjab: 'ਪੰਜਾਬ',
  india: 'ਭਾਰਤ',
  ward: 'ਵਾਰਡ',
  mohalla: 'ਮੁਹੱਲਾ',
  street: 'ਗਲੀ',
  gali: 'ਗਲੀ',
  road: 'ਰੋਡ',
  marg: 'ਮਾਰਗ',
  bazar: 'ਬਜ਼ਾਰ',
  bazaar: 'ਬਜ਼ਾਰ',
  chowk: 'ਚੌਕ',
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
  main: 'ਮੇਨ',
  near: 'ਨੇੜੇ',
  opposite: 'ਸਾਹਮਣੇ',
  opp: 'ਸਾਹਮਣੇ',
  behind: 'ਪਿੱਛੇ',
  pin: 'ਪਿੰਨ',
  hospital: 'ਹਸਪਤਾਲ',
  'civil hospital': 'ਸਿਵਲ ਹਸਪਤਾਲ',
  'govt hospital': 'ਸਰਕਾਰੀ ਹਸਪਤਾਲ',
  'government hospital': 'ਸਰਕਾਰੀ ਹਸਪਤਾਲ',
  'nursing home': 'ਨਰਸਿੰਗ ਹੋਮ',
  'medical college': 'ਮੈਡੀਕਲ ਕਾਲਜ',
  'health centre': 'ਸਿਹਤ ਕੇਂਦਰ',
  'primary health centre': 'ਪ੍ਰਾਇਮਰੀ ਸਿਹਤ ਕੇਂਦਰ',
  'community health centre': 'ਕਮਿਊਨਿਟੀ ਸਿਹਤ ਕੇਂਦਰ',
  home: 'ਘਰ',
  block: 'ਬਲਾਕ',
  office: 'ਦਫ਼ਤਰ',
  gobind: 'ਗੋਬਿੰਦ',
  guru: 'ਗੁਰੂ',
  nanak: 'ਨਾਨਕ',
  dashmesh: 'ਦਸ਼ਮੇਸ਼',
  model: 'ਮਾਡਲ',
  town: 'ਟਾਊਨ',
  city: 'ਸਿਟੀ',
  urban: 'ਸ਼ਹਿਰੀ',
  rural: 'ਪੇਂਡੂ',
  estate: 'ਅਸਟੇਟ',
  vihar: 'ਵਿਹਾਰ',
  park: 'ਪਾਰਕ',
  garden: 'ਗਾਰਡਨ',
  new: 'ਨਿਊ',
  old: 'ਪੁਰਾਣਾ',
  east: 'ਪੂਰਬ',
  west: 'ਪੱਛਮ',
  north: 'ਉੱਤਰ',
  south: 'ਦੱਖਣ',

  // Punjab Districts, Tehsils & Major Towns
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
  jagraon: 'ਜਗਰਾਉਂ',
  samrala: 'ਸਮਰਾਲਾ',
  payal: 'ਪਾਇਲ',
  nakodar: 'ਨਕੋਦਰ',
  phillaur: 'ਫਿਲੌਰ',
  dasuya: 'ਦਸੂਹਾ',
  garhshankar: 'ਗੜ੍ਹਸ਼ੰਕਰ',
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
  sidhwan: 'ਸਿੱਧਵਾਂ',
  malout: 'ਮਲੋਟ',
  gidderbaha: 'ਗਿੱਦੜਬਾਹਾ',
  budhlada: 'ਬੁਢਲਾਡਾ',
  sirhind: 'ਸਰਹਿੰਦ',
  morinda: 'ਮੋਰਿੰਡਾ',
  kurali: 'ਕੁਰਾਲੀ',
  zirakpur: 'ਜ਼ੀਰਕਪੁਰ',
  banur: 'ਬਨੂੜ',
  patti: 'ਪੱਟੀ',
  ajnala: 'ਅਜਨਾਲਾ',
  baba: 'ਬਾਬਾ',
  bakala: 'ਬਕਾਲਾ',
  mukerian: 'ਮੁਕੇਰੀਆਂ',
  tanda: 'ਟਾਂਡਾ',
  sultanpur: 'ਸੁਲਤਾਨਪੁਰ',
  lodhi: 'ਲੋਧੀ',
  baghapurana: 'ਬਾਘਾਪੁਰਾਣਾ',
  nihal: 'ਨਿਹਾਲ',
  jalalabad: 'ਜਲਾਲਾਬਾਦ',
  dina: 'ਦੀਨਾ',
  dinanagar: 'ਦੀਨਾਨਗਰ',
  qadian: 'ਕਾਦੀਆਂ',
  nangal: 'ਨੰਗਲ',
  chamkaur: 'ਚਮਕੌਰ',
  sahib: 'ਸਾਹਿਬ',

  // Common Surnames & Titles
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
  aggarwal: 'ਅਗਰਵਾਲ',
  agarwal: 'ਅਗਰਵਾਲ',
  goel: 'ਗੋਇਲ',
  goyal: 'ਗੋਇਲ',
  singla: 'ਸਿੰਗਲਾ',
  jindal: 'ਜਿੰਦਲ',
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
  arora: 'ਅਰੋੜਾ',
  bhatia: 'ਭਾਟੀਆ',
  chopra: 'ਚੋਪੜਾ',
  sood: 'ਸੂਦ',
  thakur: 'ਠਾਕੁਰ',
  bhatti: 'ਭੱਟੀ',
  sekhon: 'ਸੇਖੋਂ',
  hundal: 'ਹੁੰਦਲ',
  pannu: 'ਪੰਨੂ',
  badal: 'ਬਾਦਲ',
  shergill: 'ਸ਼ੇਰਗਿੱਲ',
  tiwana: 'ਟਿਵਾਣਾ',
  bains: 'ਬੈਂਸ',
  atwal: 'ਅਟਵਾਲ',
  deol: 'ਦਿਓਲ',
  dosanjh: 'ਦੋਸਾਂਝ',
  kaler: 'ਕਲੇਰ',
  mangal: 'ਮੰਗਲ',
  sodhi: 'ਸੋਢੀ',
  bedi: 'ਬੇਦੀ',
  kohli: 'ਕੋਹਲੀ',
  sethi: 'ਸੇਠੀ',
  tandon: 'ਟੰਡਨ',
  khanna_name: 'ਖੰਨਾ',
  shri: 'ਸ਼੍ਰੀ',
  smt: 'ਸ਼੍ਰੀਮਤੀ',
  sardar: 'ਸਰਦਾਰ',

  // Common First Names
  gurpreet: 'ਗੁਰਪ੍ਰੀਤ',
  harpreet: 'ਹਰਪ੍ਰੀਤ',
  manpreet: 'ਮਨਪ੍ਰੀਤ',
  jaspreet: 'ਜਸਪ੍ਰੀਤ',
  navpreet: 'ਨਵਪ੍ਰੀਤ',
  sukhpreet: 'ਸੁਖਪ੍ਰੀਤ',
  lovepreet: 'ਲਵਪ੍ਰੀਤ',
  jashanpreet: 'ਜਸ਼ਨਪ੍ਰੀਤ',
  harjinder: 'ਹਰਜਿੰਦਰ',
  sukhwinder: 'ਸੁਖਵਿੰਦਰ',
  balwinder: 'ਬਲਵਿੰਦਰ',
  kulwinder: 'ਕੁਲਵਿੰਦਰ',
  rajinder: 'ਰਾਜਿੰਦਰ',
  surinder: 'ਸੁਰਿੰਦਰ',
  mohinder: 'ਮੋਹਿੰਦਰ',
  joginder: 'ਜੋਗਿੰਦਰ',
  ravinder: 'ਰਵਿੰਦਰ',
  davinder: 'ਦਵਿੰਦਰ',
  parminder: 'ਪਰਮਿੰਦਰ',
  manjinder: 'ਮਨਜਿੰਦਰ',
  satinder: 'ਸਤਿੰਦਰ',
  narinder: 'ਨਰਿੰਦਰ',
  varinder: 'ਵਰਿੰਦਰ',
  jatinder: 'ਜਤਿੰਦਰ',
  gurdeep: 'ਗੁਰਦੀਪ',
  hardeep: 'ਹਰਦੀਪ',
  sandeep: 'ਸੰਦੀਪ',
  kuldeep: 'ਕੁਲਦੀਪ',
  mandeep: 'ਮਨਦੀਪ',
  navdeep: 'ਨਵਦੀਪ',
  jagdeep: 'ਜਗਦੀਪ',
  amandeep: 'ਅਮਨਦੀਪ',
  sukhdeep: 'ਸੁਖਦੀਪ',
  pradeep: 'ਪ੍ਰਦੀਪ',
  deepak: 'ਦੀਪਕ',
  manjit: 'ਮਨਜੀਤ',
  harjit: 'ਹਰਜੀਤ',
  daljit: 'ਦਲਜੀਤ',
  kuljit: 'ਕੁਲਜੀਤ',
  baljit: 'ਬਲਜੀਤ',
  surjit: 'ਸੁਰਜੀਤ',
  amarjit: 'ਅਮਰਜੀਤ',
  paramjit: 'ਪਰਮਜੀਤ',
  ranjit: 'ਰਣਜੀਤ',
  sarbjit: 'ਸਰਬਜੀਤ',
  charanjit: 'ਚਰਨਜੀਤ',
  karamjit: 'ਕਰਮਜੀਤ',
  inderjit: 'ਇੰਦਰਜੀਤ',
  simran: 'ਸਿਮਰਨ',
  gursimran: 'ਗੁਰਸਿਮਰਨ',
  navjot: 'ਨਵਜੋਤ',
  harjot: 'ਹਰਜੋਤ',
  prabhjot: 'ਪ੍ਰਭਜੋਤ',
  aman: 'ਅਮਨ',
  gagan: 'ਗਗਨ',
  karan: 'ਕਰਨ',
  arjun: 'ਅਰਜੁਨ',
  jaskaran: 'ਜਸਕਰਨ',
  harman: 'ਹਰਮਨ',
  satnam: 'ਸਤਨਾਮ',
  gurnam: 'ਗੁਰਨਾਮ',
  avtar: 'ਅਵਤਾਰ',
  jagtar: 'ਜਗਤਾਰ',
  kartar: 'ਕਰਤਾਰ',
  balkar: 'ਬਲਕਾਰ',
  darshan: 'ਦਰਸ਼ਨ',
  tarsem: 'ਤਰਸੇਮ',
  resham: 'ਰੇਸ਼ਮ',
  nirmal: 'ਨਿਰਮਲ',
  kamal: 'ਕਮਲ',
  rahul: 'ਰਾਹੁਲ',
  rohit: 'ਰੋਹਿਤ',
  mohit: 'ਮੋਹਿਤ',
  sumit: 'ਸੁਮਿਤ',
  amit: 'ਅਮਿਤ',
  ankit: 'ਅੰਕਿਤ',
  vikas: 'ਵਿਕਾਸ',
  vishal: 'ਵਿਸ਼ਾਲ',
  sachin: 'ਸਚਿਨ',
  kapil: 'ਕਪਿਲ',
  vinod: 'ਵਿਨੋਦ',
  rajesh: 'ਰਾਜੇਸ਼',
  ramesh: 'ਰਮੇਸ਼',
  suresh: 'ਸੁਰੇਸ਼',
  mahesh: 'ਮਹੇਸ਼',
  naresh: 'ਨਰੇਸ਼',
  dinesh: 'ਦਿਨੇਸ਼',
  ashok: 'ਅਸ਼ੋਕ',
  vijay: 'ਵਿਜੇ',
  ajay: 'ਅਜੇ',
  sanjay: 'ਸੰਜੇ',
  sunil: 'ਸੁਨੀਲ',
  anil: 'ਅਨਿਲ',
  manoj: 'ਮਨੋਜ',
  rakesh: 'ਰਾਕੇਸ਼',
  mukesh: 'ਮੁਕੇਸ਼',
  sunita: 'ਸੁਨੀਤਾ',
  anita: 'ਅਨੀਤਾ',
  babita: 'ਬਬੀਤਾ',
  savita: 'ਸਵਿਤਾ',
  kavita: 'ਕਵਿਤਾ',
  mamta: 'ਮਮਤਾ',
  seema: 'ਸੀਮਾ',
  reema: 'ਰੀਮਾ',
  meena: 'ਮੀਨਾ',
  geeta: 'ਗੀਤਾ',
  sita: 'ਸੀਤਾ',
  pooja: 'ਪੂਜਾ',
  neha: 'ਨੇਹਾ',
  priya: 'ਪ੍ਰਿਯਾ',
  anjali: 'ਅੰਜਲੀ',
  kiran: 'ਕਿਰਨ',
  jyoti: 'ਜੋਤੀ',
  aarti: 'ਆਰਤੀ',
  bharti: 'ਭਾਰਤੀ',
  shanti: 'ਸ਼ਾਂਤੀ',
  kanta: 'ਕਾਂਤਾ',
  lata: 'ਲਤਾ',
  usha: 'ਊਸ਼ਾ',
  asha: 'ਆਸ਼ਾ',
  ritu: 'ਰੀਤੂ',
  neetu: 'ਨੀਤੂ',
  rasha: 'ਰਾਸ਼ਾ',
  rani: 'ਰਾਣੀ',
  baldev: 'ਬਲਦੇਵ',
  jasbir: 'ਜਸਬੀਰ',
  balbir: 'ਬਲਬੀਰ',
  kulbir: 'ਕੁਲਬੀਰ',
  sukhbir: 'ਸੁਖਬੀਰ',
  gurbir: 'ਗੁਰਬੀਰ',
  ranbir: 'ਰਣਬੀਰ',
  harbans: 'ਹਰਬੰਸ',

  // Common reasons / purposes
  unawareness: 'ਅਣਜਾਣਪੁਣੇ ਕਾਰਨ',
  'unawareness of registration process': 'ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਪ੍ਰਕਿਰਿਆ ਦੀ ਜਾਣਕਾਰੀ ਨਾ ਹੋਣ ਕਾਰਨ',
  'domestic reasons': 'ਘਰੇਲੂ ਕਾਰਨਾਂ ਕਰਕੇ',
  'family reasons': 'ਪਰਿਵਾਰਕ ਕਾਰਨਾਂ ਕਰਕੇ',
  passport: 'ਪਾਸਪੋਰਟ',
  school: 'ਸਕੂਲ ਦਾਖਲਾ',
  'school admission': 'ਸਕੂਲ ਦਾਖਲੇ ਲਈ',
  education: 'ਪੜ੍ਹਾਈ',
  job: 'ਨੌਕਰੀ',
  aadhar: 'ਆਧਾਰ ਕਾਰਡ',
};

const COMPOUND_PREFIXES: Array<[string, string]> = [
  ['gur', 'ਗੁਰ'],
  ['har', 'ਹਰ'],
  ['man', 'ਮਨ'],
  ['sukh', 'ਸੁਖ'],
  ['jas', 'ਜਸ'],
  ['bal', 'ਬਲ'],
  ['kul', 'ਕੁਲ'],
  ['nav', 'ਨਵ'],
  ['raj', 'ਰਾਜ'],
  ['sat', 'ਸਤ'],
  ['param', 'ਪਰਮ'],
  ['amar', 'ਅਮਰ'],
  ['prabh', 'ਪ੍ਰਭ'],
  ['amrit', 'ਅੰਮ੍ਰਿਤ'],
  ['inder', 'ਇੰਦਰ'],
  ['karam', 'ਕਰਮ'],
  ['charan', 'ਚਰਨ'],
  ['jag', 'ਜਗ'],
  ['love', 'ਲਵ'],
  ['ram', 'ਰਾਮ'],
  ['shiv', 'ਸ਼ਿਵ'],
  ['dev', 'ਦੇਵ'],
];

const COMPOUND_SUFFIXES: Array<[string, string]> = [
  ['preet', 'ਪ੍ਰੀਤ'],
  ['deep', 'ਦੀਪ'],
  ['inder', 'ਿੰਦਰ'],
  ['winder', 'ਵਿੰਦਰ'],
  ['jinder', 'ਜਿੰਦਰ'],
  ['jeet', 'ਜੀਤ'],
  ['jit', 'ਜੀਤ'],
  ['bir', 'ਬੀਰ'],
  ['veer', 'ਵੀਰ'],
  ['meet', 'ਮੀਤ'],
  ['jot', 'ਜੋਤ'],
  ['pal', 'ਪਾਲ'],
  ['karan', 'ਕਰਨ'],
  ['simran', 'ਸਿਮਰਨ'],
  ['nam', 'ਨਾਮ'],
  ['tar', 'ਤਾਰ'],
  ['raj', 'ਰਾਜ'],
  ['ram', 'ਰਾਮ'],
  ['lal', 'ਲਾਲ'],
  ['chand', 'ਚੰਦ'],
  ['nath', 'ਨਾਥ'],
  ['das', 'ਦਾਸ'],
  ['parkash', 'ਪ੍ਰਕਾਸ਼'],
  ['prakash', 'ਪ੍ਰਕਾਸ਼'],
  ['nagar', 'ਨਗਰ'],
  ['pur', 'ਪੁਰ'],
  ['pura', 'ਪੁਰਾ'],
  ['garh', 'ਗੜ੍ਹ'],
  ['kot', 'ਕੋਟ'],
  ['abad', 'ਆਬਾਦ'],
  ['wala', 'ਵਾਲਾ'],
  ['wali', 'ਵਾਲੀ'],
];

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

function tryCompoundSplit(lower: string): string | null {
  for (const [pref, prefGur] of COMPOUND_PREFIXES) {
    if (lower.startsWith(pref) && lower.length > pref.length + 1) {
      const rest = lower.slice(pref.length);
      for (const [suf, sufGur] of COMPOUND_SUFFIXES) {
        if (rest === suf) {
          return `${prefGur}${sufGur}`;
        }
      }
      if (OFFICIAL_DICTIONARY[rest]) {
        return `${prefGur}${OFFICIAL_DICTIONARY[rest]}`;
      }
    }
  }
  return null;
}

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

  const compound = tryCompoundSplit(lower);
  if (compound) {
    return compound;
  }

  // Normalize common Punjabi English-spelling endings:
  let normalized = lower
    .replace(/inder\b/g, 'indar')
    .replace(/jit\b/g, 'jeet')
    .replace(/deep\b/g, 'deep')
    .replace(/y\b/g, 'ee');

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

    // Check consonants (skip duplicate geminate consonants like 'll', 'tt', 'nn' -> addak + consonant)
    if (
      rest.length >= 2 &&
      rest[0] === rest[1] &&
      'bcdfgjklmnpqrstvwxyz'.includes(rest[0]) &&
      !['sh', 'ch', 'kh', 'gh', 'th', 'dh', 'ph', 'bh', 'jh'].includes(rest.slice(0, 2))
    ) {
      out += 'ੱ';
      i += 1;
      prevWasConsonant = false;
      canNasalize = false;
      continue;
    }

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
 * Checks multi-word dictionary entries first, then compound roots & word-by-word transliteration.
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

const onlineCache = new Map<string, string>();

/**
 * Free online English-to-Punjabi conversion via `/api/punjabi` proxy
 * (Google Input Tools for names/addresses, Google Translate for sentences),
 * with in-memory caching and automatic fallback to offline `toPunjabi()`.
 */
export async function convertToPunjabiOnline(
  englishText: string,
  mode: 'transliterate' | 'translate' = 'transliterate'
): Promise<string> {
  const trimmed = englishText.trim();
  if (!trimmed) return '';
  if (/[\u0A00-\u0A7F]/.test(trimmed)) return trimmed;

  const cacheKey = `${mode}:${trimmed.toLowerCase()}`;
  const cached = onlineCache.get(cacheKey);
  if (cached) return cached;

  try {
    if (mode === 'translate') {
      const res = await fetch(
        `/api/punjabi?text=${encodeURIComponent(trimmed)}&mode=translate`
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { punjabi?: string };
      const result = data.punjabi?.trim();
      if (result && /[\u0A00-\u0A7F]/.test(result)) {
        onlineCache.set(cacheKey, result);
        return result;
      }
      return toPunjabi(trimmed);
    }

    // For transliteration: replace multi-word official phrases first, then split by commas/slashes/numbers
    // because Google Input Tools stops at commas/punctuation.
    let working = trimmed;
    const multiWordKeys = Object.keys(OFFICIAL_DICTIONARY)
      .filter((k) => k.includes(' '))
      .sort((a, b) => b.length - a.length);
    for (const phrase of multiWordKeys) {
      const regex = new RegExp(`\\b${phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
      working = working.replace(regex, OFFICIAL_DICTIONARY[phrase]);
    }

    // Also replace standalone official abbreviations/keywords before sending chunks
    working = working.replace(/\b(vpo|po|tehsil|teh|district|distt|dist|ward|no|pin|h\.no)\b\.?/gi, (m) => {
      const key = m.replace(/\.$/, '').toLowerCase();
      if (key === 'no') return 'ਨੰ.';
      return OFFICIAL_DICTIONARY[key] || m;
    });

    // Split into segments by commas, slashes, hyphens, parentheses, Gurmukhi runs, or numbers
    const parts = working.split(/([,/\-()\n]+|[\u0A00-\u0A7F\s]*[\u0A00-\u0A7F]+|[0-9]+)/);
    const convertedParts = await Promise.all(
      parts.map(async (part) => {
        if (!part) return '';
        if (/^[,/\-()\n\s0-9.]+$/.test(part) || /[\u0A00-\u0A7F]/.test(part)) {
          return part;
        }
        const subTrimmed = part.trim();
        if (!subTrimmed) return part;

        const leadSpace = part.match(/^\s*/)?.[0] ?? '';
        const trailSpace = part.match(/\s*$/)?.[0] ?? '';

        const subKey = `transliterate:${subTrimmed.toLowerCase()}`;
        let subOut = onlineCache.get(subKey);
        if (!subOut) {
          const res = await fetch(
            `/api/punjabi?text=${encodeURIComponent(subTrimmed)}&mode=transliterate`
          );
          if (res.ok) {
            const data = (await res.json()) as { punjabi?: string };
            if (data.punjabi && /[\u0A00-\u0A7F]/.test(data.punjabi)) {
              subOut = data.punjabi.trim();
              onlineCache.set(subKey, subOut);
            }
          }
        }
        return `${leadSpace}${subOut || toPunjabi(subTrimmed)}${trailSpace}`;
      })
    );

    const finalResult = convertedParts.join('').replace(/\s{2,}/g, ' ').trim();
    if (finalResult) {
      onlineCache.set(cacheKey, finalResult);
      return finalResult;
    }
  } catch {
    // Fallback cleanly to deterministic offline transliterator
  }

  return toPunjabi(trimmed);
}
