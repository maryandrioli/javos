import { useState } from 'react'
import type { Question, QuestionOption } from '../types'
import { FileUpload } from './FileUpload'
import { fileToBase64, generateId } from '../lib/file-to-base64'
import { createTTSMarker, speak, isTTSSupported } from '../lib/tts'

interface QuestionFormProps {
  gameType: 'visual' | 'audio'
  onAdd: (question: Question) => void
  onCancel: () => void
}

export function QuestionForm({ gameType, onAdd, onCancel }: QuestionFormProps) {
  // Asset state
  const [assetInputMode, setAssetInputMode] = useState<'file' | 'tts'>(gameType === 'visual' ? 'file' : 'file')
  const [assetData, setAssetData] = useState<string>('')
  const [assetFileName, setAssetFileName] = useState<string>('')
  const [ttsText, setTtsText] = useState('')

  // Options state
  const [optionType, setOptionType] = useState<'text' | 'image'>('text')
  const [optionsReadAloud, setOptionsReadAloud] = useState(false)
  const [textOptions, setTextOptions] = useState(['', '', '', ''])
  const [imageOptions, setImageOptions] = useState<string[]>(['', '', '', ''])
  const [imageOptionADs, setImageOptionADs] = useState<string[]>(['', '', '', ''])
  const [correctAnswer, setCorrectAnswer] = useState<number>(0)

  const [audioDescription, setAudioDescription] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const ttsAvailable = isTTSSupported()

  const handleAssetFile = async (file: File) => {
    setLoading(true)
    try {
      const base64 = await fileToBase64(file)
      setAssetData(base64)
      setAssetFileName(file.name)
      setAssetInputMode('file')
      setError('')
    } catch {
      setError('Erro ao carregar o arquivo.')
    }
    setLoading(false)
  }

  const handleTtsPreview = () => {
    if (ttsText.trim()) speak(ttsText.trim())
  }

  const handleOptionImage = async (file: File, index: number) => {
    try {
      const base64 = await fileToBase64(file)
      setImageOptions(prev => {
        const updated = [...prev]
        updated[index] = base64
        return updated
      })
    } catch {
      setError('Erro ao carregar imagem da alternativa.')
    }
  }

  const handleTextOption = (index: number, value: string) => {
    setTextOptions(prev => {
      const updated = [...prev]
      updated[index] = value
      return updated
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Validate asset
    const usingTTS = gameType === 'audio' && assetInputMode === 'tts'
    if (usingTTS && !ttsText.trim()) {
      setError('Digite o texto que será lido em voz alta.')
      return
    }
    if (!usingTTS && !assetData) {
      setError(gameType === 'visual' ? 'Selecione uma imagem para a questão.' : 'Selecione um áudio ou digite um texto.')
      return
    }

    // Build options
    const options: QuestionOption[] = []
    const labels = ['A', 'B', 'C', 'D']

    if (optionType === 'text') {
      for (let i = 0; i < 4; i++) {
        if (!textOptions[i].trim()) {
          setError(`Preencha a alternativa ${labels[i]}.`)
          return
        }
        options.push({ value: textOptions[i].trim(), label: labels[i] })
      }
    } else {
      for (let i = 0; i < 4; i++) {
        if (!imageOptions[i]) {
          setError(`Selecione a imagem da alternativa ${labels[i]}.`)
          return
        }
        options.push({
          value: imageOptions[i],
          label: labels[i],
          audioDescription: imageOptionADs[i].trim() || undefined,
        })
      }
    }

    const finalAssetData = usingTTS ? createTTSMarker(ttsText.trim()) : assetData
    const finalAssetFileName = usingTTS ? ttsText.trim() : assetFileName

    const question: Question = {
      id: generateId(),
      assetData: finalAssetData,
      assetFileName: finalAssetFileName,
      assetType: gameType === 'visual' ? 'image' : 'audio',
      assetInputMode: usingTTS ? 'tts' : 'file',
      options,
      correctAnswer,
      optionType,
      optionsReadAloud: optionsReadAloud,
      audioDescription: audioDescription.trim() || undefined,
    }

    onAdd(question)
  }

  const labels = ['A', 'B', 'C', 'D']

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
      <h3 className="text-lg font-bold" style={{ color: '#0088bf' }}>Nova Questão</h3>

      {/* === ASSET SECTION === */}
      {gameType === 'audio' && ttsAvailable && (
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">Origem do Conteúdo</label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setAssetInputMode('file')}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                assetInputMode === 'file'
                  ? 'text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
              style={assetInputMode === 'file' ? { backgroundColor: '#0088bf' } : undefined}
            >
              Enviar Áudio
            </button>
            <button
              type="button"
              onClick={() => setAssetInputMode('tts')}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                assetInputMode === 'tts'
                  ? 'text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
              style={assetInputMode === 'tts' ? { backgroundColor: '#0088bf' } : undefined}
            >
              Digitar Texto (leitura em voz)
            </button>
          </div>
        </div>
      )}

      {/* File upload for asset */}
      {(gameType === 'visual' || assetInputMode === 'file') && (
        <FileUpload
          accept={gameType === 'visual' ? 'image/png,image/jpeg,image/webp' : 'audio/mpeg,audio/mp3,audio/wav,audio/ogg'}
          label={gameType === 'visual' ? 'Imagem da Questão' : 'Áudio da Questão'}
          onFileSelected={handleAssetFile}
          preview={assetData || null}
          previewType={gameType === 'visual' ? 'image' : 'audio'}
        />
      )}

      {/* TTS text input */}
      {gameType === 'audio' && assetInputMode === 'tts' && (
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700">
            Texto para leitura em voz alta
          </label>
          <textarea
            value={ttsText}
            onChange={(e) => setTtsText(e.target.value)}
            placeholder="Digite o texto que será lido pelo computador. Ex: Qual é a capital do Brasil?"
            rows={3}
            className="w-full px-3 py-2 border-2 border-slate-200 rounded-lg text-sm focus:outline-none transition-colors resize-none"
            style={{ borderColor: ttsText ? '#0088bf' : undefined }}
          />
          {ttsText.trim() && (
            <button
              type="button"
              onClick={handleTtsPreview}
              className="text-sm px-4 py-2 rounded-lg text-white cursor-pointer"
              style={{ backgroundColor: '#0088bf' }}
            >
              Ouvir Preview
            </button>
          )}
        </div>
      )}

      {/* === AUDIO DESCRIPTION (optional, visual mode) === */}
      {gameType === 'visual' && ttsAvailable && (
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700">
            Audiodescrição da Imagem <span className="font-normal text-slate-400">(opcional)</span>
          </label>
          <textarea
            value={audioDescription}
            onChange={(e) => setAudioDescription(e.target.value)}
            placeholder="Descreva a imagem para acessibilidade. Ex: Foto de uma célula vegetal com parede celular, cloroplastos e vacúolo central destacados."
            rows={2}
            className="w-full px-3 py-2 border-2 border-slate-200 rounded-lg text-sm focus:outline-none transition-colors resize-none"
            style={{ borderColor: audioDescription ? '#0088bf' : undefined }}
          />
          {audioDescription.trim() && (
            <button
              type="button"
              onClick={() => speak(audioDescription.trim())}
              className="text-sm px-4 py-2 rounded-lg text-white cursor-pointer"
              style={{ backgroundColor: '#0088bf' }}
            >
              Ouvir Audiodescrição
            </button>
          )}
          <p className="text-xs text-slate-400">
            Durante o jogo, o aluno poderá pressionar → (seta direita) para ouvir esta descrição.
          </p>
        </div>
      )}

      {/* === OPTION TYPE === */}
      {gameType === 'visual' && (
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">Tipo de Alternativas</label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setOptionType('text')}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                optionType === 'text'
                  ? 'text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
              style={optionType === 'text' ? { backgroundColor: '#f48120' } : undefined}
            >
              Texto
            </button>
            <button
              type="button"
              onClick={() => setOptionType('image')}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                optionType === 'image'
                  ? 'text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
              style={optionType === 'image' ? { backgroundColor: '#f48120' } : undefined}
            >
              Imagens
            </button>
          </div>
        </div>
      )}

      {/* === OPTIONS === */}
      <div className="space-y-3">
        <label className="block text-sm font-semibold text-slate-700">Alternativas</label>
        {labels.map((label, index) => (
          <div key={label} className="flex items-start gap-3">
            <button
              type="button"
              onClick={() => setCorrectAnswer(index)}
              title={correctAnswer === index ? 'Alternativa correta' : 'Marcar como correta'}
              className="mt-1 w-9 h-9 min-w-[36px] flex items-center justify-center rounded-full font-bold text-sm transition-all cursor-pointer"
              style={
                correctAnswer === index
                  ? { backgroundColor: '#22c55e', color: '#fff' }
                  : { backgroundColor: '#e2e8f0', color: '#64748b' }
              }
            >
              {label}
            </button>
            <div className="flex-1">
              {optionType === 'text' ? (
                <input
                  type="text"
                  value={textOptions[index]}
                  onChange={(e) => handleTextOption(index, e.target.value)}
                  placeholder={`Alternativa ${label}`}
                  className="w-full px-3 py-2 border-2 border-slate-200 rounded-lg text-sm focus:outline-none transition-colors"
                />
              ) : (
                <div className="space-y-2">
                  <FileUpload
                    accept="image/png,image/jpeg,image/webp"
                    label=""
                    onFileSelected={(file) => handleOptionImage(file, index)}
                    preview={imageOptions[index] || null}
                    previewType="image"
                  />
                  {imageOptions[index] && ttsAvailable && (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={imageOptionADs[index]}
                        onChange={(e) => {
                          setImageOptionADs(prev => {
                            const updated = [...prev]
                            updated[index] = e.target.value
                            return updated
                          })
                        }}
                        placeholder={`Audiodescrição da imagem ${label} (opcional)`}
                        className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none"
                      />
                      {imageOptionADs[index].trim() && (
                        <button
                          type="button"
                          onClick={() => speak(imageOptionADs[index].trim())}
                          className="text-xs px-2 py-1.5 rounded-lg text-white cursor-pointer shrink-0"
                          style={{ backgroundColor: '#0088bf' }}
                          title="Ouvir audiodescrição"
                        >
                          🔊
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
        <p className="text-xs text-slate-400">
          Clique na letra para marcar a alternativa correta (destacada em verde).
        </p>
      </div>

      {/* === READ ALOUD OPTIONS === */}
      {optionType === 'text' && ttsAvailable && (
        <label className="flex items-center gap-3 cursor-pointer p-3 rounded-lg bg-slate-50">
          <input
            type="checkbox"
            checked={optionsReadAloud}
            onChange={(e) => setOptionsReadAloud(e.target.checked)}
            className="w-4 h-4 cursor-pointer"
          />
          <span className="text-sm text-slate-600">
            Ler alternativas em voz alta durante o jogo
          </span>
        </label>
      )}

      {error && (
        <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg">{error}</div>
      )}

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-3 bg-slate-100 text-slate-600 font-semibold rounded-xl hover:bg-slate-200 transition-colors cursor-pointer"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex-1 py-3 text-white font-semibold rounded-xl transition-colors cursor-pointer disabled:cursor-not-allowed disabled:bg-slate-300"
          style={{ backgroundColor: loading ? undefined : '#f48120' }}
        >
          Adicionar Questão
        </button>
      </div>
    </form>
  )
}
