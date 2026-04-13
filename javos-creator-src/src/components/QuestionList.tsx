import type { Question } from '../types'

interface QuestionListProps {
  questions: Question[]
  onRemove: (id: string) => void
  onMoveUp: (index: number) => void
  onMoveDown: (index: number) => void
}

export function QuestionList({ questions, onRemove, onMoveUp, onMoveDown }: QuestionListProps) {
  if (questions.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-300">
        <p className="text-slate-400 text-lg">Nenhuma questão adicionada ainda.</p>
        <p className="text-slate-400 text-sm mt-1">
          Clique em "Adicionar Questão" para começar.
        </p>
      </div>
    )
  }

  const labels = ['A', 'B', 'C', 'D']

  return (
    <div className="space-y-3">
      {questions.map((q, index) => (
        <div key={q.id} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4">
          {/* Thumbnail */}
          <div className="w-16 h-16 min-w-[64px] rounded-lg overflow-hidden flex items-center justify-center" style={{ backgroundColor: q.assetType === 'image' ? '#e8f4f8' : '#fff3e6' }}>
            {q.assetType === 'image' ? (
              <img src={q.assetData} alt={`Questão ${index + 1}`} className="w-full h-full object-cover" />
            ) : q.assetInputMode === 'tts' ? (
              <span className="text-2xl" title="Texto lido em voz alta">💬</span>
            ) : (
              <span className="text-2xl">🔊</span>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-slate-700 text-sm">
              Questão {index + 1}
              {q.assetInputMode === 'tts' && <span className="text-xs font-normal text-slate-400 ml-2">(TTS)</span>}
              {q.audioDescription && <span className="text-xs font-normal text-blue-400 ml-2" title="Audiodescrição cadastrada">(AD)</span>}
            </p>
            {q.assetInputMode === 'tts' && (
              <p className="text-xs text-blue-500 truncate">"{q.assetFileName}"</p>
            )}
            <p className="text-xs text-slate-400 truncate">
              {q.optionType === 'text'
                ? q.options.map((o, i) => `${labels[i]}: ${o.value}`).join(' | ')
                : '4 alternativas em imagem'
              }
            </p>
            <p className="text-xs text-green-600 mt-0.5">
              Resposta correta: {labels[q.correctAnswer]}
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => onMoveUp(index)}
              disabled={index === 0}
              className="p-2 text-slate-400 hover:text-slate-600 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
              title="Mover para cima"
            >
              ↑
            </button>
            <button
              onClick={() => onMoveDown(index)}
              disabled={index === questions.length - 1}
              className="p-2 text-slate-400 hover:text-slate-600 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
              title="Mover para baixo"
            >
              ↓
            </button>
            <button
              onClick={() => onRemove(q.id)}
              className="p-2 text-red-400 hover:text-red-600 cursor-pointer"
              title="Remover questão"
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
