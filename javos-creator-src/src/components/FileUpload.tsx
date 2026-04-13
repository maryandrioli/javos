import { useRef } from 'react'

interface FileUploadProps {
  accept: string
  label: string
  onFileSelected: (file: File) => void
  preview?: string | null
  previewType?: 'image' | 'audio'
}

export function FileUpload({ accept, label, onFileSelected, preview, previewType }: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      onFileSelected(file)
    }
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-slate-700">{label}</label>

      {preview && previewType === 'image' && (
        <div className="flex justify-center p-4 bg-slate-50 rounded-xl">
          <img src={preview} alt="Preview" className="max-h-48 rounded-lg object-contain" />
        </div>
      )}

      {preview && previewType === 'audio' && (
        <div className="p-4 bg-slate-50 rounded-xl">
          <audio controls src={preview} className="w-full" />
        </div>
      )}

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="w-full py-3 px-4 border-2 border-dashed border-slate-300 rounded-xl text-slate-500 hover:border-orange-400 hover:text-orange-500 transition-colors cursor-pointer text-sm"
      >
        {preview ? 'Trocar arquivo' : 'Clique para selecionar arquivo'}
      </button>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        className="hidden"
      />
    </div>
  )
}
