export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error('Falha ao ler o arquivo'))
    reader.readAsDataURL(file)
  })
}

export function getFileSizeKB(base64: string): number {
  // Remove data URI prefix to calculate actual size
  const base64String = base64.split(',')[1] || base64
  const sizeInBytes = (base64String.length * 3) / 4
  return Math.round(sizeInBytes / 1024)
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}
