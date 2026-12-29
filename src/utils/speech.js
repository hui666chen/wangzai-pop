// Studio Neural Human MP3 playback first (textbook-grade audio on iPhone/Android/PC)
// + graceful Web Speech fallback for user-typed custom lines + private local recorder + gentle STT

import {
  AUDIO_DEFAULT,
  AUDIO_PARTNER,
  PARTNER_VOICE_MAP,
} from '../data/audioManifest.js';

let sharedAudio = null;

function normAudioKey(text) {
  return (text || '')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function resolveStudioAudioUrl(text, partnerName = '') {
  const key = normAudioKey(text);
  if (!key) return '';
  if (partnerName && PARTNER_VOICE_MAP[partnerName]) {
    const voice = PARTNER_VOICE_MAP[partnerName];
    const partnerFile = AUDIO_PARTNER[`${voice}|${key}`];
    if (partnerFile) return `./audio/${partnerFile}`;
  }
  const defFile = AUDIO_DEFAULT[key];
  if (defFile) return `./audio/${defFile}`;
  // Fallback: if an NPC line is ever played without partnerName, scan known partner voices
  for (const voice of new Set(Object.values(PARTNER_VOICE_MAP))) {
    const fallbackFile = AUDIO_PARTNER[`${voice}|${key}`];
    if (fallbackFile) return `./audio/${fallbackFile}`;
  }
  return '';
}

export function isSpeechSynthesisSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function getEnglishVoices() {
  if (!isSpeechSynthesisSupported()) return [];
  const voices = window.speechSynthesis.getVoices() || [];
  return voices
    .filter((v) => v.lang && v.lang.toLowerCase().startsWith('en'))
    .sort((a, b) => {
      const score = (v) => {
        const n = v.name.toLowerCase();
        if (n.includes('natural') || n.includes('neural')) return 1;
        if (n.includes('samantha') || n.includes('google us')) return 2;
        if (v.lang === 'en-US') return 3;
        return 4;
      };
      return score(a) - score(b);
    });
}

export function stopSpeaking() {
  if (sharedAudio) {
    try {
      sharedAudio.pause();
      sharedAudio.currentTime = 0;
    } catch {
      // ignore
    }
  }
  if (isSpeechSynthesisSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export function speakText(
  text,
  { rate = 0.78, voiceName = '', partnerName = '', onStart, onEnd } = {}
) {
  if (!text) {
    if (onEnd) onEnd();
    return;
  }
  stopSpeaking();

  const studioUrl = resolveStudioAudioUrl(text, partnerName);
  if (studioUrl && typeof Audio !== 'undefined') {
    try {
      if (!sharedAudio) {
        sharedAudio = new Audio();
      }
      const audio = sharedAudio;
      audio.src = studioUrl;
      // Preserve natural human pitch when slowing down to 0.75x textbook speed
      const clampedRate = rate < 0.85 ? 0.78 : 1.0;
      audio.playbackRate = clampedRate;
      audio.preservesPitch = true;
      audio.webkitPreservesPitch = true;
      audio.mozPreservesPitch = true;

      audio.onplay = () => {
        if (onStart) onStart();
      };
      audio.onended = () => {
        if (onEnd) onEnd();
      };
      audio.onerror = () => {
        speakWithBrowserFallback(text, { rate, voiceName, onStart, onEnd });
      };

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          speakWithBrowserFallback(text, { rate, voiceName, onStart, onEnd });
        });
      }
      return;
    } catch {
      // fall through to browser TTS
    }
  }

  speakWithBrowserFallback(text, { rate, voiceName, onStart, onEnd });
}

function speakWithBrowserFallback(text, { rate = 0.78, voiceName = '', onStart, onEnd } = {}) {
  if (!isSpeechSynthesisSupported()) {
    if (onEnd) onEnd();
    return;
  }
  const cleanText = text.replace(/\*\*/g, '').trim();
  const utter = new SpeechSynthesisUtterance(cleanText);
  utter.lang = 'en-US';
  utter.rate = rate;
  const voices = getEnglishVoices();
  if (voiceName) {
    const exact = voices.find((v) => v.name === voiceName);
    if (exact) utter.voice = exact;
  } else if (voices.length > 0) {
    utter.voice = voices[0];
  }
  utter.onstart = () => onStart && onStart();
  utter.onend = () => onEnd && onEnd();
  utter.onerror = () => onEnd && onEnd();
  try {
    window.speechSynthesis.speak(utter);
  } catch {
    if (onEnd) onEnd();
  }
}

export function speakWord(word, { voiceName = '' } = {}) {
  speakText(word, { rate: 0.9, voiceName });
}

// ---------------- Private Local Recorder (Never Uploaded) ----------------

export function isRecorderSupported() {
  return (
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) &&
    typeof MediaRecorder !== 'undefined'
  );
}

export function isSecureOriginForMic() {
  if (typeof window === 'undefined') return false;
  if (window.isSecureContext) return true;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1';
}

function pickSupportedMimeType() {
  if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) return mime;
  }
  return '';
}

export async function startPrivateRecording({ onLevel, onStop, onError } = {}) {
  if (!isRecorderSupported()) {
    if (onError) {
      onError(
        isSecureOriginForMic()
          ? '当前浏览器暂不支持麦克风录音，点下面「心里默读通关」也完全没问题哦～'
          : '手机浏览器要求 https:// 网址才会开启麦克风（用 GitHub Pages 链接打开即可正常录音！）。'
      );
    }
    return null;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mimeType = pickSupportedMimeType();
    const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
    const chunks = [];

    let rafId = null;
    let audioCtx = null;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx && onLevel) {
        audioCtx = new Ctx();
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          analyser.getByteFrequencyData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i += 1) sum += data[i];
          onLevel(Math.min(1, sum / data.length / 128));
          rafId = requestAnimationFrame(tick);
        };
        tick();
      }
    } catch {
      // visualizer optional
    }

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (audioCtx) audioCtx.close().catch(() => {});
      stream.getTracks().forEach((t) => t.stop());
      if (onLevel) onLevel(0);
      const blob = new Blob(chunks, { type: mimeType || 'audio/webm' });
      const url = URL.createObjectURL(blob);
      if (onStop) onStop(url, blob);
    };

    recorder.start();
    return {
      stop: () => {
        if (recorder.state !== 'inactive') recorder.stop();
      },
    };
  } catch (err) {
    const msg =
      err && err.name === 'NotAllowedError'
        ? '麦克风权限没开哦～可以在浏览器里允许麦克风，或者直接点「默读通关」也很棒！'
        : '暂时没连上麦克风，点下面「心里默读通关」完全不影响拿三颗星～';
    if (onError) onError(msg);
    return null;
  }
}

// ---------------- Gentle Speech Recognition ----------------

export function isSpeechRecognitionSupported() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

const CONTRACTIONS = {
  "don't": 'do not',
  "doesn't": 'does not',
  "didn't": 'did not',
  "isn't": 'is not',
  "aren't": 'are not',
  "can't": 'cannot',
  "couldn't": 'could not',
  "won't": 'will not',
  "wouldn't": 'would not',
  "i'm": 'i am',
  "i'd": 'i would',
  "i'll": 'i will',
  "i've": 'i have',
  "it's": 'it is',
  "that's": 'that is',
  "what's": 'what is',
  "you're": 'you are',
  "let's": 'let us',
  "here's": 'here is',
  "how's": 'how is',
  "that'll": 'that will',
};

function normalizeForMatch(str) {
  let clean = (str || '')
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9'\s]/g, ' ');
  for (const [k, v] of Object.entries(CONTRACTIONS)) {
    clean = clean.replace(new RegExp(`\\b${k}\\b`, 'g'), v);
  }
  return clean.split(/\s+/).filter(Boolean);
}

export function compareSpokenGently(targetSentence, spokenTranscript) {
  const targetTokens = (targetSentence || '')
    .split(/\s+/)
    .map((raw) => raw.replace(/^[^a-zA-Z0-9']+|[^a-zA-Z0-9']+$/g, ''))
    .filter(Boolean);

  const spokenWords = new Set(normalizeForMatch(spokenTranscript));
  const wordStates = targetTokens.map((raw) => {
    const expanded = normalizeForMatch(raw);
    const matched = expanded.length > 0 && expanded.every((w) => spokenWords.has(w));
    return { word: raw, matched };
  });

  const matchedCount = wordStates.filter((w) => w.matched).length;
  const ratio = matchedCount / (wordStates.length || 1);
  const trickyWords = wordStates.filter((w) => !w.matched).map((w) => w.word);

  let feedback = '';
  if (ratio >= 0.8) {
    feedback = '太顺口啦！屏幕一眼就听懂你说的话了 ✨';
  } else if (ratio >= 0.5) {
    feedback = '超棒！关键意思都说出来啦，浅色的词可以点一下再听听看～';
  } else if (spokenTranscript.trim().length > 0) {
    feedback = '勇敢张嘴就已经很厉害啦！点浅色词听一遍原声，再轻轻试一次 ☕';
  } else {
    feedback = '刚刚声音有点轻，靠近一点再试一次，或者直接默读通关也可以！';
  }

  return { wordStates, matchedCount, ratio, trickyWords, feedback };
}

export function startGentleRecognition({ onInterim, onResult, onEnd, onError } = {}) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    if (onError) {
      onError('当前浏览器暂不支持实时转文字，切到旁边的「私密录音对比」一样超好用～');
    }
    return null;
  }

  const recognition = new SR();
  recognition.lang = 'en-US';
  recognition.interimResults = true;
  recognition.continuous = false;

  let finalTranscript = '';

  recognition.onresult = (event) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const piece = event.results[i][0].transcript;
      if (event.results[i].isFinal) finalTranscript += `${piece} `;
      else interim += piece;
    }
    if (onInterim) onInterim((finalTranscript + interim).trim());
    if (finalTranscript.trim() && onResult) onResult(finalTranscript.trim());
  };

  recognition.onerror = (e) => {
    let msg = '没收到声音呢，再点一下轻轻说就好～';
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
      msg = '麦克风未授权，可以先切到「私密录音」或直接默读通关哦～';
    } else if (e.error === 'network') {
      msg = '语音转文字需要网络，建议先用「私密录音对比」，完全离线也能对比原声！';
    }
    if (onError) onError(msg);
  };

  recognition.onend = () => {
    if (onEnd) onEnd(finalTranscript.trim());
  };

  try {
    recognition.start();
    return {
      stop: () => {
        try {
          recognition.stop();
        } catch {
          // ignore
        }
      },
    };
  } catch {
    if (onError) onError('语音识别暂时忙线，试试旁边的「私密录音对比」吧～');
    return null;
  }
}
