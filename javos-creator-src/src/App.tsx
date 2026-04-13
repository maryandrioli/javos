import { useState, useRef } from 'react'
import type { GameData } from './types'
import { Header } from './components/Header'
import { GameSetup } from './components/GameSetup'
import { GameCreator } from './components/GameCreator'
import { PageGregMaker } from './components/PageGregMaker'
import { PageSobre } from './components/PageSobre'
import { loadDraft, clearDraft, importDraftJSON } from './lib/draft-storage'

function App() {
  const [gameData, setGameData] = useState<GameData | null>(null)
  const [currentPage, setCurrentPage] = useState('home')
  const draft = loadDraft()
  const importRef = useRef<HTMLInputElement>(null)

  const handleStart = (data: GameData) => {
    setGameData(data)
  }

  const handleBack = () => {
    setGameData(null)
  }

  const handleResumeDraft = () => {
    if (draft) {
      setGameData(draft)
    }
  }

  const handleDiscardDraft = () => {
    clearDraft()
    window.location.reload()
  }

  const handleImportDraft = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const data = await importDraftJSON(file)
      setGameData(data)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Erro ao importar rascunho.')
    }
    if (importRef.current) importRef.current.value = ''
  }

  const handleNavigate = (page: string) => {
    setCurrentPage(page)
    if (page !== 'home') {
      setGameData(null)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header currentPage={currentPage} onNavigate={handleNavigate} />
      <main className="px-4 py-8 pb-12">
        {currentPage === 'gregmaker' && <PageGregMaker />}
        {currentPage === 'sobre' && <PageSobre />}
        {currentPage === 'home' && (
          <>
            {gameData ? (
              <GameCreator gameData={gameData} onBack={handleBack} />
            ) : (
              <div className="space-y-6">
                <GameSetup onStart={handleStart} initialData={null} />

                {draft && draft.name && (
                  <div className="max-w-lg mx-auto bg-amber-50 border border-amber-200 rounded-xl p-4">
                    <p className="text-sm text-amber-800 font-medium mb-2">
                      Rascunho encontrado: "{draft.name}" ({draft.questions.length} questões)
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={handleResumeDraft}
                        className="flex-1 py-2 bg-amber-500 text-white text-sm font-semibold rounded-lg hover:bg-amber-600 cursor-pointer"
                      >
                        Continuar
                      </button>
                      <button
                        onClick={handleDiscardDraft}
                        className="flex-1 py-2 bg-white text-amber-700 text-sm font-semibold rounded-lg border border-amber-300 hover:bg-amber-50 cursor-pointer"
                      >
                        Descartar
                      </button>
                    </div>
                  </div>
                )}

                <div className="max-w-lg mx-auto text-center">
                  <button
                    onClick={() => importRef.current?.click()}
                    className="text-sm text-slate-400 hover:text-slate-600 cursor-pointer underline"
                  >
                    Importar rascunho (.json)
                  </button>
                  <input
                    ref={importRef}
                    type="file"
                    accept=".json"
                    onChange={handleImportDraft}
                    className="hidden"
                  />
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}

export default App
