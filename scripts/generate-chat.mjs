import { readFileSync, writeFileSync } from 'node:fs'
import ts from 'typescript'

export function generateChat() {
  const knowledge = readFileSync(new URL('../src/lib/phoenixKnowledge.ts', import.meta.url), 'utf8').replace(/^export /gm, '')
  const handler = readFileSync(new URL('../src/lib/chatHandler.ts', import.meta.url), 'utf8')
    .replace(/^import .*\r?\n/gm, '')
    .replace('export default async function handler', 'async function handler')
  const source = knowledge + '\n' + handler + '\nmodule.exports = handler\n'
  return '// Generated from phoenixKnowledge.ts and chatHandler.ts by scripts/generate-chat.mjs.\n' +
    ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText
}
writeFileSync(new URL('../api/chat.js', import.meta.url), generateChat())
