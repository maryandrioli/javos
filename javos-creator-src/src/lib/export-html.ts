import type { GameData } from '../types'
import { getGameEngineScript, getGameStyles } from './game-engine-template'

function escapeForScript(str: string): string {
  return str.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '\\"')
}

export function generateGameHTML(gameData: GameData): string {
  const gameDataJSON = JSON.stringify(gameData)

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Jogo: ${escapeForScript(gameData.name)}</title>
  <style>${getGameStyles()}</style>
</head>
<body>
  <div id="game-root"></div>
  <script>
    window.GAME_DATA = ${gameDataJSON};
    ${getGameEngineScript()}
  </script>
</body>
</html>`
}

export function downloadHTML(html: string, filename: string) {
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function sanitizeFilename(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}
