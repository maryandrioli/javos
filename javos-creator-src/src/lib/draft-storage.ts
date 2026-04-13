import type { GameData } from '../types'

const DRAFT_KEY = 'javos-draft'

export function saveDraft(gameData: GameData): void {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(gameData))
  } catch {
    console.warn('Não foi possível salvar o rascunho no localStorage.')
  }
}

export function loadDraft(): GameData | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    if (!raw) return null
    return JSON.parse(raw) as GameData
  } catch {
    return null
  }
}

export function clearDraft(): void {
  localStorage.removeItem(DRAFT_KEY)
}

export function exportDraftJSON(gameData: GameData): void {
  const blob = new Blob([JSON.stringify(gameData, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `rascunho-${Date.now()}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function importDraftJSON(file: File): Promise<GameData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result as string) as GameData
        if (!data.name || !data.type || !Array.isArray(data.questions)) {
          reject(new Error('Arquivo de rascunho inválido'))
          return
        }
        resolve(data)
      } catch {
        reject(new Error('Erro ao ler o arquivo JSON'))
      }
    }
    reader.onerror = () => reject(new Error('Erro ao ler o arquivo'))
    reader.readAsText(file)
  })
}
