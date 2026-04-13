import { useState, useEffect } from 'react'
import type { GameData, Question } from '../types'
import { QuestionForm } from './QuestionForm'
import { QuestionList } from './QuestionList'
import { GamePreview } from './GamePreview'
import { saveDraft, exportDraftJSON } from '../lib/draft-storage'
import { generateGameHTML, downloadHTML, sanitizeFilename } from '../lib/export-html'

interface GameCreatorProps {
  gameData: GameData
  onBack: () => void
}

export function GameCreator({ gameData: initial, onBack }: GameCreatorProps) {
  const [gameData, setGameData] = useState<GameData>(initial)
  const [showForm, setShowForm] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [exported, setExported] = useState(false)

  // Auto-save draft
  useEffect(() => {
    saveDraft(gameData)
  }, [gameData])

  const addQuestion = (question: Question) => {
    setGameData(prev => ({
      ...prev,
      questions: [...prev.questions, question],
    }))
    setShowForm(false)
  }

  const removeQuestion = (id: string) => {
    setGameData(prev => ({
      ...prev,
      questions: prev.questions.filter(q => q.id !== id),
    }))
  }

  const moveQuestion = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1
    setGameData(prev => {
      const questions = [...prev.questions]
      const [moved] = questions.splice(index, 1)
      questions.splice(newIndex, 0, moved)
      return { ...prev, questions }
    })
  }

  const handleExport = () => {
    if (gameData.questions.length === 0) return
    const html = generateGameHTML(gameData)
    const filename = `jogo-${sanitizeFilename(gameData.name)}.html`
    downloadHTML(html, filename)
    setExported(true)
    setTimeout(() => setExported(false), 3000)
  }

  if (showPreview) {
    return <GamePreview gameData={gameData} onClose={() => setShowPreview(false)} />
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-2">
          <button
            onClick={onBack}
            className="text-sm text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            ← Voltar
          </button>
          <div className="flex gap-2">
            <button
              onClick={() => exportDraftJSON(gameData)}
              className="text-xs px-3 py-1 bg-slate-100 text-slate-500 rounded-lg hover:bg-slate-200 cursor-pointer"
              title="Salvar rascunho como JSON"
            >
              Salvar Rascunho
            </button>
          </div>
        </div>
        <h2 className="text-xl font-bold text-slate-800">{gameData.name}</h2>
        <p className="text-sm text-slate-500">
          Modo: {gameData.type === 'visual' ? '👁️ Jogar Vendo' : '👂 Jogar Ouvindo'}
          {' · '}
          {gameData.questions.length} questão(ões)
          {gameData.timerSeconds > 0 && ` · ⏱ ${gameData.timerSeconds}s por questão`}
        </p>
      </div>

      {/* Question list */}
      <QuestionList
        questions={gameData.questions}
        onRemove={removeQuestion}
        onMoveUp={(i) => moveQuestion(i, 'up')}
        onMoveDown={(i) => moveQuestion(i, 'down')}
      />

      {/* Add question form or button */}
      {showForm ? (
        <QuestionForm
          gameType={gameData.type}
          onAdd={addQuestion}
          onCancel={() => setShowForm(false)}
        />
      ) : (
        <button
          onClick={() => setShowForm(true)}
          className="w-full py-4 border-2 border-dashed border-slate-300 rounded-2xl text-slate-500 hover:border-orange-400 hover:text-orange-500 font-semibold transition-colors cursor-pointer"
        >
          + Adicionar Questão
        </button>
      )}

      {/* Action buttons */}
      {gameData.questions.length > 0 && (
        <div className="flex gap-3">
          <button
            onClick={() => setShowPreview(true)}
            className="flex-1 py-3 text-white font-semibold rounded-xl transition-colors cursor-pointer"
            style={{ backgroundColor: '#0088bf' }}
          >
            Visualizar Jogo
          </button>
          <button
            onClick={handleExport}
            className="flex-1 py-3 font-semibold rounded-xl transition-colors cursor-pointer text-white"
            style={{ backgroundColor: exported ? '#22c55e' : '#f48120' }}
          >
            {exported ? '✓ Arquivo Baixado!' : 'Exportar HTML'}
          </button>
        </div>
      )}
    </div>
  )
}
