import { useMemo } from 'react'
import type { GameData } from '../types'
import { generateGameHTML } from '../lib/export-html'

interface GamePreviewProps {
  gameData: GameData
  onClose: () => void
}

export function GamePreview({ gameData, onClose }: GamePreviewProps) {
  const htmlContent = useMemo(() => generateGameHTML(gameData), [gameData])
  const blobUrl = useMemo(() => {
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' })
    return URL.createObjectURL(blob)
  }, [htmlContent])

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800">Visualização do Jogo</h2>
        <button
          onClick={onClose}
          className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 cursor-pointer text-sm font-medium"
        >
          ← Voltar para Edição
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <iframe
          src={blobUrl}
          title="Preview do Jogo"
          className="w-full border-0"
          style={{ height: '600px' }}
          sandbox="allow-scripts"
        />
      </div>

      <p className="text-xs text-slate-400 text-center">
        Esta é uma pré-visualização. O arquivo HTML exportado terá a mesma aparência.
      </p>
    </div>
  )
}
