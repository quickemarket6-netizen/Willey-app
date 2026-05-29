export function playAudio(text: string, language: string = 'fr-FR') {
  if (!('speechSynthesis' in window)) return;
  
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = language;
  utterance.rate = 0.9;
  utterance.pitch = 1.1;
  
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}
