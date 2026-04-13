import { useState } from 'react'
import type { GameData } from '../types'

interface GameSetupProps {
  onStart: (gameData: GameData) => void
  initialData?: GameData | null
}

export function GameSetup({ onStart, initialData }: GameSetupProps) {
  const [name, setName] = useState(initialData?.name || '')
  const [type, setType] = useState<'visual' | 'audio'>(initialData?.type || 'visual')
  const [timerSeconds, setTimerSeconds] = useState(initialData?.timerSeconds || 15)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    onStart({
      name: name.trim(),
      type,
      questions: initialData?.questions || [],
      createdAt: initialData?.createdAt || new Date().toISOString(),
      timerSeconds,
    })
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <h2 className="text-2xl font-bold mb-2" style={{ color: '#0088bf' }}>Criar Novo Jogo</h2>
        <p className="text-slate-500 mb-8">
          Defina o nome e o tipo do jogo educacional.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="game-name" className="block text-sm font-semibold text-slate-700 mb-2">
              Nome do Jogo
            </label>
            <input
              id="game-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Quiz das Capitais do Brasil"
              className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl text-base focus:outline-none transition-colors"
              style={{ borderColor: name ? '#0088bf' : undefined }}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-3">
              Tipo de Jogo
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setType('visual')}
                className={`flex flex-col items-center gap-2 p-5 rounded-xl border-2 transition-all cursor-pointer ${
                  type === 'visual'
                    ? 'bg-blue-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
                style={type === 'visual' ? { borderColor: '#0088bf' } : undefined}
              >
                <img src="/icon-eye.png" alt="Jogar Vendo" className="h-10" />
                <span className="font-semibold text-sm">Jogar Vendo</span>
                <span className="text-xs text-slate-500">Questões com imagens</span>
              </button>
              <button
                type="button"
                onClick={() => setType('audio')}
                className={`flex flex-col items-center gap-2 p-5 rounded-xl border-2 transition-all cursor-pointer ${
                  type === 'audio'
                    ? 'bg-orange-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
                style={type === 'audio' ? { borderColor: '#f48120' } : undefined}
              >
                <img src="/icon-ear.png" alt="Jogar Ouvindo" className="h-10" />
                <span className="font-semibold text-sm">Jogar Ouvindo</span>
                <span className="text-xs text-slate-500">Questões com áudios ou texto lido</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-3">
              Tempo por Questão
            </label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min={5}
                max={60}
                step={5}
                value={timerSeconds}
                onChange={(e) => setTimerSeconds(Number(e.target.value))}
                className="flex-1 accent-[#0088bf]"
              />
              <span className="text-lg font-bold min-w-[56px] text-center" style={{ color: '#0088bf' }}>
                {timerSeconds}s
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {type === 'visual'
                ? 'A imagem se moverá da esquerda para a direita neste tempo.'
                : 'O som de relógio acelerará até este tempo esgotar.'}
            </p>
          </div>

          <button
            type="submit"
            disabled={!name.trim()}
            className="w-full py-3 text-white font-semibold rounded-xl transition-colors cursor-pointer disabled:cursor-not-allowed disabled:bg-slate-300"
            style={{ backgroundColor: !name.trim() ? undefined : '#f48120' }}
          >
            Começar a Criar
          </button>
        </form>
      </div>
    </div>
  )
}
