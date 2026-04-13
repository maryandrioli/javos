export interface Question {
  id: string
  assetData: string           // Base64 data URI, or "tts:texto" for TTS
  assetFileName: string       // Original file name, or text for TTS
  assetType: 'image' | 'audio'
  assetInputMode: 'file' | 'tts'  // How the asset was created
  options: QuestionOption[]
  correctAnswer: number       // Index 0-3
  optionType: 'text' | 'image'
  optionsReadAloud?: boolean  // Whether alternatives should be read via TTS
  audioDescription?: string   // Audiodescrição opcional da imagem (texto lido via TTS)
}

export interface QuestionOption {
  value: string               // Text, Base64 data URI, or "tts:texto"
  label: string               // Display label (A, B, C, D)
  audioDescription?: string   // Audiodescrição opcional (para alternativas de imagem)
}

export interface GameData {
  name: string
  type: 'visual' | 'audio'
  questions: Question[]
  createdAt: string
  timerSeconds: number          // Tempo por questão (0 = sem timer)
}

export type GameStep = 'setup' | 'questions' | 'preview' | 'export'
