// Reads text aloud with the voice already built into the phone or computer (free, nothing is sent to us).
export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

export function stopSpeaking() {
  if (canSpeak) window.speechSynthesis.cancel();
}

export function speak(lines, lang) {
  if (!canSpeak) return;
  stopSpeaking();
  const code = lang === 'hi' ? 'hi-IN' : 'en-IN';
  const voices = window.speechSynthesis.getVoices();
  const voice = voices.find((v) => v.lang.replace('_', '-') === code) || voices.find((v) => v.lang.startsWith(lang));
  // One short piece at a time: some browsers cut off long speech.
  lines.filter(Boolean).forEach((text) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = code;
    if (voice) u.voice = voice;
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  });
}

// True only when the device has listed its voices and none of them is Hindi.
export function hindiMissing() {
  if (!canSpeak) return false;
  const voices = window.speechSynthesis.getVoices();
  return voices.length > 0 && !voices.some((v) => v.lang.startsWith('hi'));
}
