/**
 * Text-to-Speech utility using the Web Speech API (SpeechSynthesis).
 * Works in all modern browsers without external dependencies.
 */

export function speak(text: string, lang = 'pt-BR'): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!('speechSynthesis' in window)) {
      reject(new Error('Text-to-Speech não é suportado neste navegador.'))
      return
    }

    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = lang
    utterance.rate = 0.9
    utterance.pitch = 1

    // Try to find a Portuguese voice
    const voices = window.speechSynthesis.getVoices()
    const ptVoice = voices.find(v => v.lang.startsWith('pt'))
    if (ptVoice) utterance.voice = ptVoice

    utterance.onend = () => resolve()
    utterance.onerror = (e) => reject(e)

    window.speechSynthesis.speak(utterance)
  })
}

export function stopSpeaking(): void {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
}

export function isTTSSupported(): boolean {
  return 'speechSynthesis' in window
}

/**
 * Generate a TTS data marker to embed in exported HTML.
 * Instead of a Base64 audio, we store a special marker that the
 * game engine will interpret as "use TTS to read this text".
 */
export function createTTSMarker(text: string): string {
  return `tts:${text}`
}

export function isTTSMarker(data: string): boolean {
  return data.startsWith('tts:')
}

export function getTTSText(marker: string): string {
  return marker.slice(4)
}
