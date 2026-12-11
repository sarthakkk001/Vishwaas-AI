const LANG_TO_BCP47 = {
  en: 'en-IN',
  hi: 'hi-IN',
  mr: 'mr-IN',
}

let cachedVoices = []
let speechGeneration = 0

function refreshVoices() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    const list = window.speechSynthesis.getVoices()
    if (list && list.length > 0) {
      cachedVoices = list
    }
  }
  return cachedVoices
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoices()
  if ('onvoiceschanged' in window.speechSynthesis) {
    window.speechSynthesis.onvoiceschanged = refreshVoices
  }
}

export function isSpeechSynthesisSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

export function isSpeechRecognitionSupported() {
  return (
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)
  )
}

function pickVoice(language) {
  const voices = refreshVoices()
  if (!voices.length) return null
  const targetLang = (LANG_TO_BCP47[language] || 'en-IN').toLowerCase()
  const baseLang = language.toLowerCase()

  return (
    voices.find((v) => v.lang.toLowerCase() === targetLang) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(baseLang)) ||
    (baseLang === 'mr' ? voices.find((v) => v.lang.toLowerCase().startsWith('hi')) : null) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
    null
  )
}

function splitSpeechChunks(text, maxLen = 170) {
  const normalized = String(text || '').replace(/\s+/g, ' ').trim()
  if (!normalized) return []
  const sentences = normalized.split(/(?<=[.!?।])\s+/)
  const chunks = []
  let current = ''

  for (const s of sentences) {
    if ((current + ' ' + s).trim().length <= maxLen) {
      current = (current + ' ' + s).trim()
    } else {
      if (current) chunks.push(current)
      if (s.length <= maxLen) {
        current = s
      } else {
        // Break very long clauses cleanly by spaces
        const words = s.split(' ')
        let buf = ''
        for (const w of words) {
          if ((buf + ' ' + w).trim().length <= maxLen) {
            buf = (buf + ' ' + w).trim()
          } else {
            if (buf) chunks.push(buf)
            buf = w
          }
        }
        current = buf
      }
    }
  }
  if (current) chunks.push(current)
  return chunks
}

export function speakText(text, language = 'en', speed = 'normal', onEnd = null) {
  if (!isSpeechSynthesisSupported() || !text) return false

  speechGeneration += 1
  const currentGen = speechGeneration
  window.speechSynthesis.cancel()

  const chunks = splitSpeechChunks(text)
  if (!chunks.length) return false

  const targetLang = LANG_TO_BCP47[language] || 'en-IN'
  const rate = speed === 'slow' ? 0.8 : speed === 'fast' ? 1.12 : 0.94
  const voice = pickVoice(language)

  let index = 0

  const speakNext = () => {
    if (currentGen !== speechGeneration) return
    if (index >= chunks.length) {
      if (typeof onEnd === 'function') onEnd()
      return
    }

    const utterance = new SpeechSynthesisUtterance(chunks[index])
    utterance.lang = targetLang
    utterance.rate = rate
    if (voice) utterance.voice = voice

    utterance.onend = () => {
      if (currentGen !== speechGeneration) return
      index += 1
      speakNext()
    }
    utterance.onerror = () => {
      if (currentGen !== speechGeneration) return
      if (typeof onEnd === 'function') onEnd()
    }

    window.speechSynthesis.speak(utterance)
  }

  speakNext()
  return true
}

export function stopSpeaking() {
  speechGeneration += 1
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel()
  }
}

export function playMicTone(mode = 'start') {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = mode === 'start' ? 580 : 440
    gain.gain.setValueAtTime(0.06, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.15)
    setTimeout(() => ctx.close().catch(() => {}), 250)
  } catch {
    // Audio feedback is purely optional
  }
}

export function startListening({ language = 'en', onInterim, onResult, onError, onEnd }) {
  if (!isSpeechRecognitionSupported()) {
    if (onError) onError('Speech recognition is not supported in this browser.')
    return null
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
  const recognition = new SpeechRecognition()
  recognition.lang = LANG_TO_BCP47[language] || 'en-IN'
  recognition.interimResults = true
  recognition.maxAlternatives = 1

  let finalTranscript = ''

  recognition.onresult = (event) => {
    let interim = ''
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const res = event.results[i]
      if (res.isFinal) {
        finalTranscript += res[0].transcript + ' '
      } else {
        interim += res[0].transcript
      }
    }
    if (interim && onInterim) {
      onInterim((finalTranscript + interim).trim())
    }
    if (finalTranscript.trim() && event.results[event.results.length - 1]?.isFinal) {
      if (onResult) onResult(finalTranscript.trim())
    }
  }

  recognition.onerror = (event) => {
    const map = {
      'not-allowed': 'Microphone permission was blocked. Please allow microphone access or type your question.',
      'no-speech': 'No speech was heard. Tap the microphone again and speak clearly.',
      network: 'Speech service needed a network connection. You can type your question below.',
    }
    if (onError) onError(map[event.error] || 'Could not hear clearly. Please try again or type your question.')
  }

  recognition.onend = () => {
    if (onEnd) onEnd()
  }

  playMicTone('start')
  recognition.start()
  return recognition
}
