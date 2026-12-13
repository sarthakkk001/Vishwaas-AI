// Multilingual person-name, relationship, and notification-name localization
// Supports bidirectional conversion across English (en), Hindi (hi), and Marathi (mr).

const FULL_NAME_MAP = {
  'ramesh kulkarni': { en: 'Ramesh Kulkarni', hi: 'रमेश कुलकर्णी', mr: 'रमेश कुलकर्णी' },
  'ramesh ji': { en: 'Ramesh Ji', hi: 'रमेश जी', mr: 'रमेश जी' },
  'ananya kulkarni': { en: 'Ananya Kulkarni', hi: 'अनन्या कुलकर्णी', mr: 'अनन्या कुलकर्णी' },
  'dr. kavita deshmukh': { en: 'Dr. Kavita Deshmukh', hi: 'डॉ. कविता देशमुख', mr: 'डॉ. कविता देशमुख' },
  'dr kavita deshmukh': { en: 'Dr. Kavita Deshmukh', hi: 'डॉ. कविता देशमुख', mr: 'डॉ. कविता देशमुख' },
  'kavita deshmukh': { en: 'Kavita Deshmukh', hi: 'कविता देशमुख', mr: 'कविता देशमुख' },
  'suresh deshpande': { en: 'Suresh Deshpande', hi: 'सुरेश देशपांडे', mr: 'सुरेश देशपांडे' },
  rohan: { en: 'Rohan', hi: 'रोहन', mr: 'रोहन' },
}

// Each entry maps lowercase English token -> string (same in hi & mr) or { hi, mr }
const TOKEN_MAP = {
  // Honorifics & titles
  'dr.': { en: 'Dr.', hi: 'डॉ.', mr: 'डॉ.' },
  dr: { en: 'Dr.', hi: 'डॉ.', mr: 'डॉ.' },
  'mr.': { en: 'Mr.', hi: 'श्री', mr: 'श्री.' },
  mr: { en: 'Mr.', hi: 'श्री', mr: 'श्री.' },
  'mrs.': { en: 'Mrs.', hi: 'श्रीमती', mr: 'सौ.' },
  mrs: { en: 'Mrs.', hi: 'श्रीमती', mr: 'सौ.' },
  'ms.': { en: 'Ms.', hi: 'सुश्री', mr: 'कु.' },
  shri: 'श्री',
  'smt.': 'श्रीमती',
  smt: 'श्रीमती',
  'prof.': 'प्रा.',
  prof: 'प्रा.',
  ji: 'जी',

  // Common Indian first names & surnames
  ramesh: 'रमेश',
  ananya: 'अनन्या',
  kavita: 'कविता',
  suresh: 'सुरेश',
  rohan: 'रोहन',
  sarthak: 'सार्थक',
  kulkarni: 'कुलकर्णी',
  deshmukh: 'देशमुख',
  deshpande: 'देशपांडे',
  patil: { hi: 'पाटिल', mr: 'पाटील' },
  joshi: 'जोशी',
  sharma: 'शर्मा',
  verma: 'वर्मा',
  gupta: 'गुप्ता',
  patel: 'पटेल',
  shah: 'शाह',
  mehta: 'मेहता',
  singh: 'सिंह',
  kumar: 'कुमार',
  rao: 'राव',
  iyer: 'अय्यर',
  nair: 'नायर',
  pawar: 'पवार',
  shinde: 'शिंदे',
  jadhav: 'जाधव',
  more: 'मोरे',
  kamble: { hi: 'कांबले', mr: 'कांबळे' },
  sawant: 'सावंत',
  chavan: 'चव्हाण',
  gaikwad: 'गायकवाड',
  bhosale: { hi: 'भोसले', mr: 'भोसळे' },
  salve: { hi: 'साल्वे', mr: 'साळवे' },
  kadam: 'कदम',
  kale: 'काळे',
  gokhale: 'गोखले',
  apte: 'आपटे',
  phadke: 'फडके',
  paranjape: 'परांजपे',
  bhat: 'भट',
  kamat: 'कामत',
  naik: 'नाईक',
  agarwal: 'अग्रवाल',
  banerjee: 'बनर्जी',
  chatterjee: 'चटर्जी',
  mukherjee: 'मुखर्जी',
  reddy: 'रेड्डी',
  menon: 'मेनन',
  kapoor: 'कपूर',
  malhotra: 'मल्होत्रा',
  khanna: 'खन्ना',
  chopra: 'चोपड़ा',
  tiwari: 'तिवारी',
  pandey: 'पांडे',
  mishra: 'मिश्रा',
  dubey: 'दुबे',
  yadav: 'यादव',
  thakur: 'ठाकुर',
  chauhan: 'चौहान',
  solanki: 'सोलंकी',
  rana: 'राणा',
  priya: 'प्रिया',
  amit: 'अमित',
  sneha: 'स्नेहा',
  rahul: 'राहुल',
  pooja: 'पूजा',
  rajesh: 'राजेश',
  sunita: 'सुनीता',
  meera: 'मीरा',
  vikram: 'विक्रम',
  neha: 'नेहा',
  arjun: 'अर्जुन',
  kiran: 'किरण',
  deepak: 'दीपक',
  asha: 'आशा',
  mohan: 'मोहन',
  geeta: 'गीता',
  lata: 'लता',
  prakash: 'प्रकाश',
  sanjay: 'संजय',
  vinod: 'विनोद',
  manish: 'मनोज',
  manoj: 'मनोज',
  nitin: 'नितिन',
  shilpa: 'शिल्पा',
  swati: 'स्वाती',
  rekha: 'रेखा',
  usha: 'उषा',
  seema: 'सीमा',
  kishor: 'किशोर',
  ganesh: 'गणेश',
  mahesh: 'महेश',
  dinesh: 'दिनेश',
  harish: 'हरीश',
  ashok: 'अशोक',
  vijay: 'विजय',
  ajay: 'अजय',
  anil: 'अनिल',
  sunil: 'सुनील',
  ravi: 'रवि',
  ritu: 'ऋतु',
  divya: 'दिव्या',
  gaurav: 'गौरव',
  nikhil: 'निखिल',
  karan: 'करण',
  shruti: 'श्रुति',
  tanvi: 'तन्वी',
  aditya: 'आदित्य',
  aarav: 'आरव',
  vivaan: 'विवान',
  siddharth: 'सिद्धार्थ',
  shankar: 'शंकर',
  narayan: 'नारायण',
  madhav: 'माधव',
  govind: 'गोविंद',
  lakshmi: 'लक्ष्मी',
  laxmi: 'लक्ष्मी',
  saraswati: 'सरस्वती',
  savita: 'सविता',
  kalpana: 'कल्पना',
  vandana: 'वंदना',
  pallavi: 'पल्लवी',
  varsha: 'वर्षा',
  shobha: 'शोभा',
  pushpa: 'पुष्पा',
  kamala: 'कमला',
  radha: 'राधा',
  krishna: 'कृष्ण',
  arvind: 'अरविंद',
  subhash: 'सुभाष',
  pramod: 'प्रमोद',
  sharad: 'शरद',
  pradeep: 'प्रदीप',
  yogesh: 'योगेश',
  nilesh: 'निलेश',
  sachin: 'सचिन',
  milind: 'मिलिंद',
  mangesh: 'मंगेश',
  amol: 'अमोल',
  prashant: 'प्रशांत',
  hemant: 'हेमंत',
  girish: 'गिरीश',
  sudhir: 'सुधीर',
  vivek: 'विवेक',
  devika: 'देविका',
  nandini: 'नंदिनी',
  vasudha: 'वसुधा',
  suhas: 'सुहास',
  avinash: 'अविनाश',
  gopal: 'गोपाल',
  jayant: 'जयंत',
  mukesh: 'मुकेश',
  narendra: 'नरेंद्र',
  omkar: 'ओंकार',
  pandurang: 'पांडुरंग',
  raghav: 'राघव',
  tukaram: 'तुकाराम',
  uday: 'उदय',
  vitthal: 'विठ्ठल',
  yash: 'यश',
  vaibhav: 'वैभव',
  pratik: 'प्रतीक',
  gauri: 'गौरी',
  aditi: 'अदिति',
  sakshi: 'साक्षी',
  mayuri: 'मयूरी',
  komal: 'कोमल',
  rutuja: 'ऋतुजा',
  tejas: 'तेजस',
  sanket: 'संकेत',
  akshay: 'अक्षय',
  swapnil: 'स्वप्निल',
  abhishek: 'अभिषेक',
  shubham: 'शुभम',
  kunal: 'कुणाल',
  harshal: 'हर्षल',
  tushar: 'तुषार',
  pankaj: 'पंकज',
  rakesh: 'राकेश',
  santosh: 'संतोष',
  dilip: 'दिलीप',
  arun: 'अरुण',
  anita: 'अनिता',
  keshav: 'केशव',
  suman: 'सुमन',
  alka: 'अलका',
  meena: 'मीना',
  nirmala: 'निर्मला',
  indira: 'इंदिरा',
  sushila: 'सुशीला',
  leela: 'लीला',
  maya: 'माया',
  uma: 'उमा',
  veena: 'वीणा',
  vidya: 'विद्या',
  ram: 'राम',
  shyam: 'श्याम',
  sita: 'सीता',
  gita: 'गीता',
  om: 'ओम',
  sai: 'साई',
  senior: { en: 'Senior', hi: 'वरिष्ठ', mr: 'ज्येष्ठ' },
  citizen: { en: 'Citizen', hi: 'नागरिक', mr: 'नागरिक' },
  family: { en: 'Family', hi: 'परिवार', mr: 'कुटुंब' },
  admin: { en: 'Admin', hi: 'एडमिन', mr: 'प्रशासक' },
}

// Fix accidental duplicate key manish -> मनीष
TOKEN_MAP.manish = 'मनीष'

function toTitleCase(word) {
  if (!word) return ''
  return word.charAt(0).toUpperCase() + word.slice(1)
}

// Build reverse Devanagari -> English lookup from FULL_NAME_MAP and TOKEN_MAP
const REVERSE_FULL_MAP = {}
for (const entry of Object.values(FULL_NAME_MAP)) {
  if (entry.hi) REVERSE_FULL_MAP[entry.hi] = entry.en
  if (entry.mr) REVERSE_FULL_MAP[entry.mr] = entry.en
}

const REVERSE_TOKEN_MAP = {}
for (const [enKey, val] of Object.entries(TOKEN_MAP)) {
  const enWord = typeof val === 'object' && val.en ? val.en : toTitleCase(enKey)
  if (typeof val === 'string') {
    if (!REVERSE_TOKEN_MAP[val]) REVERSE_TOKEN_MAP[val] = enWord
  } else {
    if (val.hi && !REVERSE_TOKEN_MAP[val.hi]) REVERSE_TOKEN_MAP[val.hi] = enWord
    if (val.mr && !REVERSE_TOKEN_MAP[val.mr]) REVERSE_TOKEN_MAP[val.mr] = enWord
  }
}

const DEVANAGARI_RE = /[\u0900-\u097F]/

const INDEPENDENT_VOWELS = [
  ['aa', 'आ'],
  ['ai', 'ऐ'],
  ['au', 'औ'],
  ['ee', 'ई'],
  ['oo', 'ऊ'],
  ['ei', 'ई'],
  ['ou', 'औ'],
  ['a', 'अ'],
  ['i', 'इ'],
  ['u', 'उ'],
  ['e', 'ए'],
  ['o', 'ओ'],
]

const MATRA_VOWELS = [
  ['aa', 'ा'],
  ['ai', 'ै'],
  ['au', 'ौ'],
  ['ee', 'ी'],
  ['oo', 'ू'],
  ['ei', 'ी'],
  ['ou', 'ौ'],
  ['a', ''],
  ['i', 'ि'],
  ['u', 'ु'],
  ['e', 'े'],
  ['o', 'ो'],
]

const CONSONANT_GROUPS = [
  ['ksh', 'क्ष'],
  ['gya', 'ज्ञ'],
  ['shr', 'श्र'],
  ['chh', 'छ'],
  ['kh', 'ख'],
  ['gh', 'घ'],
  ['ch', 'च'],
  ['jh', 'झ'],
  ['th', 'थ'],
  ['dh', 'ध'],
  ['ph', 'फ'],
  ['bh', 'भ'],
  ['sh', 'श'],
  ['tr', 'त्र'],
  ['dr', 'द्र'],
  ['pr', 'प्र'],
  ['kr', 'क्र'],
  ['gr', 'ग्र'],
  ['gy', 'ज्ञ'],
  ['k', 'क'],
  ['g', 'ग'],
  ['c', 'क'],
  ['j', 'ज'],
  ['t', 'त'],
  ['d', 'द'],
  ['n', 'न'],
  ['p', 'प'],
  ['f', 'फ'],
  ['b', 'ब'],
  ['m', 'म'],
  ['y', 'य'],
  ['r', 'र'],
  ['l', 'ल'],
  ['v', 'व'],
  ['w', 'व'],
  ['s', 'स'],
  ['h', 'ह'],
  ['z', 'ज़'],
  ['q', 'क'],
  ['x', 'क्स'],
]

function matchPrefix(str, idx, pairs) {
  for (const [pat, glyph] of pairs) {
    if (str.startsWith(pat, idx)) {
      return [pat, glyph]
    }
  }
  return null
}

/**
 * Phonetic Latin -> Devanagari fallback for unlisted personal names.
 */
function transliterateLatinWordToDevanagari(rawWord) {
  const word = rawWord.toLowerCase().replace(/[^a-z]/g, '')
  if (!word) return rawWord

  let out = ''
  let i = 0
  let afterConsonant = false

  while (i < word.length) {
    const cMatch = matchPrefix(word, i, CONSONANT_GROUPS)

    // Nasal 'n' before another consonant -> anusvara (ं), e.g., Sanjay -> संजय
    if (
      afterConsonant === false &&
      word[i] === 'n' &&
      i > 0 &&
      i + 1 < word.length &&
      matchPrefix(word, i + 1, CONSONANT_GROUPS) &&
      word[i + 1] !== 'h' &&
      word[i + 1] !== 'y'
    ) {
      out += 'ं'
      i += 1
      continue
    }

    if (cMatch) {
      const [pat, glyph] = cMatch
      if (afterConsonant) {
        out += '्'
      }
      out += glyph
      i += pat.length
      afterConsonant = true
      continue
    }

    const vPairs = afterConsonant ? MATRA_VOWELS : INDEPENDENT_VOWELS
    const vMatch = matchPrefix(word, i, vPairs)
    if (vMatch) {
      const [pat, glyph] = vMatch
      // Final '-a' on names (e.g., Kavita, Meera, Anita) usually renders as aa-matra (ा)
      if (afterConsonant && pat === 'a' && i + 1 === word.length && word.length > 2) {
        out += 'ा'
      } else {
        out += glyph
      }
      i += pat.length
      afterConsonant = false
      continue
    }

    out += rawWord[i] || ''
    i += 1
    afterConsonant = false
  }

  return out
}

const DEVA_CONSONANTS = {
  क: 'k', ख: 'kh', ग: 'g', घ: 'gh', ङ: 'ng',
  च: 'ch', छ: 'chh', ज: 'j', झ: 'jh', ञ: 'ny',
  ट: 't', ठ: 'th', ड: 'd', ढ: 'dh', ण: 'n',
  त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n',
  प: 'p', फ: 'ph', ब: 'b', भ: 'bh', म: 'm',
  य: 'y', र: 'r', ल: 'l', ळ: 'l', व: 'v',
  श: 'sh', ष: 'sh', स: 's', ह: 'h',
}

const DEVA_VOWELS = {
  अ: 'a', आ: 'aa', इ: 'i', ई: 'ee', उ: 'u', ऊ: 'oo',
  ऋ: 'ri', ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au',
}

const DEVA_MATRAS = {
  'ा': 'a', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo',
  'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'o',
}

/**
 * Phonetic Devanagari -> Latin TitleCase fallback for unlisted Devanagari names.
 */
function transliterateDevanagariWordToLatin(word) {
  let out = ''
  const chars = Array.from(word)
  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i]
    const next = chars[i + 1]

    if (DEVA_VOWELS[ch]) {
      out += DEVA_VOWELS[ch]
      continue
    }
    if (DEVA_CONSONANTS[ch]) {
      out += DEVA_CONSONANTS[ch]
      if (next === '्') {
        i += 1
      } else if (next && DEVA_MATRAS[next]) {
        out += DEVA_MATRAS[next]
        i += 1
      } else if (next === 'ं' || next === 'ँ') {
        out += 'an'
        i += 1
      } else if (i < chars.length - 1 && DEVA_CONSONANTS[next]) {
        out += 'a'
      }
      continue
    }
    if (ch === 'ं' || ch === 'ँ') {
      out += 'n'
      continue
    }
    if (ch === '़') continue
    out += ch
  }
  return toTitleCase(out)
}

function pickFromTokenEntry(entry, lang) {
  if (!entry) return null
  if (typeof entry === 'string') return entry
  return entry[lang] || entry.hi || entry.mr || entry.en
}

/**
 * Localizes any person's full name to the active UI language ('en' | 'hi' | 'mr').
 */
export function localizeName(name, lang = 'en') {
  if (!name || typeof name !== 'string') return ''
  const trimmed = name.trim()
  if (!trimmed) return ''

  const targetLang = lang === 'hi' || lang === 'mr' ? lang : 'en'
  const lower = trimmed.toLowerCase()

  // 1. Exact full-name dictionary match (from Latin or Devanagari)
  if (FULL_NAME_MAP[lower]) {
    return FULL_NAME_MAP[lower][targetLang] || trimmed
  }
  if (REVERSE_FULL_MAP[trimmed]) {
    const canonicalEn = REVERSE_FULL_MAP[trimmed]
    if (targetLang === 'en') return canonicalEn
    const canonicalEntry = FULL_NAME_MAP[canonicalEn.toLowerCase()]
    if (canonicalEntry) return canonicalEntry[targetLang] || trimmed
  }

  // 2. If target is English and input is already Latin (no Devanagari), preserve original casing
  const hasDeva = DEVANAGARI_RE.test(trimmed)
  if (targetLang === 'en' && !hasDeva) {
    return trimmed
  }

  // 3. Word-by-word localization (works for Latin->Deva, Deva->Latin, and hi<->mr variants)
  const words = trimmed.split(/(\s+)/)
  return words
    .map((part) => {
      if (!part || /^\s+$/.test(part)) return part

      if (DEVANAGARI_RE.test(part)) {
        const mappedEn = REVERSE_TOKEN_MAP[part]
        if (targetLang === 'en') {
          return mappedEn || transliterateDevanagariWordToLatin(part)
        }
        // Switching between Hindi and Marathi for a known Devanagari word (e.g. पाटिल <-> पाटील)
        if (mappedEn) {
          const entry = TOKEN_MAP[mappedEn.toLowerCase()]
          const variant = pickFromTokenEntry(entry, targetLang)
          if (variant) return variant
        }
        return part
      }

      if (targetLang === 'en') return part

      const key = part.toLowerCase()
      if (TOKEN_MAP[key]) {
        return pickFromTokenEntry(TOKEN_MAP[key], targetLang)
      }

      // Preserve leading/trailing punctuation while transliterating core word
      const match = part.match(/^([^A-Za-z]*)([A-Za-z]+)([^A-Za-z]*)$/)
      if (!match) return part
      const [, prefix, core, suffix] = match
      const coreKey = core.toLowerCase()
      const localizedCore = TOKEN_MAP[coreKey]
        ? pickFromTokenEntry(TOKEN_MAP[coreKey], targetLang)
        : transliterateLatinWordToDevanagari(core)

      return `${prefix}${localizedCore}${suffix}`
    })
    .join('')
}

const RELATION_MAP = {
  daughter: { en: 'Daughter', hi: 'बेटी', mr: 'मुलगी' },
  son: { en: 'Son', hi: 'बेटा', mr: 'मुलगा' },
  grandson: { en: 'Grandson', hi: 'पोता', mr: 'नातू' },
  granddaughter: { en: 'Granddaughter', hi: 'पोती', mr: 'नात' },
  wife: { en: 'Wife', hi: 'पत्नी', mr: 'पत्नी' },
  husband: { en: 'Husband', hi: 'पति', mr: 'पती' },
  mother: { en: 'Mother', hi: 'माँ', mr: 'आई' },
  father: { en: 'Father', hi: 'पिता', mr: 'वडील' },
  sister: { en: 'Sister', hi: 'बहन', mr: 'बहीण' },
  brother: { en: 'Brother', hi: 'भाई', mr: 'भाऊ' },
  nephew: { en: 'Nephew', hi: 'भतीजा', mr: 'पुतण्या' },
  niece: { en: 'Niece', hi: 'भतीजी', mr: 'पुतणी' },
  'daughter-in-law': { en: 'Daughter-in-law', hi: 'बहू', mr: 'सून' },
  'son-in-law': { en: 'Son-in-law', hi: 'दामाद', mr: 'जावई' },
  caregiver: { en: 'Caregiver', hi: 'देखभालकर्ता', mr: 'काळजीवाहू' },
  relative: { en: 'Relative', hi: 'रिश्तेदार', mr: 'नातेवाईक' },
  friend: { en: 'Friend', hi: 'मित्र', mr: 'मित्र' },
  neighbor: { en: 'Neighbor', hi: 'पड़ोसी', mr: 'शेजारी' },
  neighbour: { en: 'Neighbor', hi: 'पड़ोसी', mr: 'शेजारी' },
  doctor: { en: 'Doctor', hi: 'डॉक्टर', mr: 'डॉक्टर' },
}

const REVERSE_RELATION_MAP = {}
for (const [key, entry] of Object.entries(RELATION_MAP)) {
  REVERSE_RELATION_MAP[entry.en.toLowerCase()] = key
  REVERSE_RELATION_MAP[entry.hi] = key
  REVERSE_RELATION_MAP[entry.mr] = key
}

/**
 * Localizes family relationship labels across EN / HI / MR.
 */
export function localizeRelation(relation, lang = 'en') {
  if (!relation || typeof relation !== 'string') return ''
  const trimmed = relation.trim()
  if (!trimmed) return ''
  const targetLang = lang === 'hi' || lang === 'mr' ? lang : 'en'
  const canonicalKey = REVERSE_RELATION_MAP[trimmed.toLowerCase()] || REVERSE_RELATION_MAP[trimmed]
  if (canonicalKey && RELATION_MAP[canonicalKey]) {
    return RELATION_MAP[canonicalKey][targetLang] || trimmed
  }
  return localizeName(trimmed, targetLang)
}

/**
 * Localizes known seeded/system notification copy and any embedded person names.
 */
export function localizeNotificationText(text, lang = 'en') {
  if (!text || typeof text !== 'string') return ''
  const targetLang = lang === 'hi' || lang === 'mr' ? lang : 'en'

  if (text === 'Welcome to Vishwaas AI') {
    if (targetLang === 'hi') return 'विश्वास एआई में आपका स्वागत है'
    if (targetLang === 'mr') return 'विश्वास एआयमध्ये आपले स्वागत आहे'
    return text
  }

  if (
    text ===
    'Your trusted family contact Ananya Kulkarni is connected and ready to help verify requests.'
  ) {
    const contactName = localizeName('Ananya Kulkarni', targetLang)
    if (targetLang === 'hi') {
      return `आपका विश्वसनीय पारिवारिक संपर्क ${contactName} जुड़ा हुआ है और अनुरोधों की पुष्टि करने में मदद के लिए तैयार है।`
    }
    if (targetLang === 'mr') {
      return `तुमचा विश्वासू कौटुंबिक संपर्क ${contactName} जोडलेला आहे आणि विनंत्यांची पडताळणी करण्यात मदत करण्यासाठी तयार आहे.`
    }
    return text
  }

  let updated = text
  for (const fullEntry of Object.values(FULL_NAME_MAP)) {
    const localized = fullEntry[targetLang]
    if (!localized) continue
    for (const variant of [fullEntry.en, fullEntry.hi, fullEntry.mr]) {
      if (variant && variant !== localized && updated.includes(variant)) {
        updated = updated.split(variant).join(localized)
      }
    }
  }
  return updated
}

/**
 * Returns a clean single-character or Devanagari base-letter avatar initial.
 */
export function getNameInitial(name, fallback = 'R') {
  if (!name || typeof name !== 'string') return fallback
  const trimmed = name.trim()
  if (!trimmed) return fallback
  const chars = Array.from(trimmed)
  const first = chars[0]
  return /[A-Za-z]/.test(first) ? first.toUpperCase() : first
}
