import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import ts from 'typescript'
const transpile = source => ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
const asModule = source => 'data:text/javascript;base64,' + Buffer.from(source).toString('base64')
const knowledgeUrl = asModule(transpile(readFileSync('src/lib/phoenixKnowledge.ts','utf8')))
const { serviceAnswer } = await import(knowledgeUrl)
assert.match(serviceAnswer('AI chatbot'), /AI chatbots/)
assert.match(serviceAnswer('set up desktops'), /on-site IT setup/)
const handlerUrl = asModule(transpile(readFileSync('api/chat.ts', 'utf8').replace('../src/lib/phoenixKnowledge', knowledgeUrl)))
const { default: handler } = await import(handlerUrl)
const oldKey = process.env.GROQ_API_KEY
const oldFetch = globalThis.fetch
const call = async (body, method = 'POST') => {
  let status, data
  const res = { setHeader() {}, status(n) { status=n; return this }, json(x) { data=x; return this } }
  await handler({ method, body, headers: {}, socket:{ remoteAddress:'test' } }, res)
  return { status, data }
}
try {
  delete process.env.GROQ_API_KEY
  assert.equal((await call({}, 'GET')).status, 405)
  assert.equal((await call({question:'x'.repeat(601)})).status, 400)
  assert.equal((await call({question:'Office IT setup'})).data.mode, 'guide')
  process.env.GROQ_API_KEY='mock-only'
  globalThis.fetch = async (url, req) => {
    assert.equal(url, 'https://api.groq.com/openai/v1/chat/completions')
    assert.equal(req.headers.Authorization,'Bearer mock-only')
    const payload=JSON.parse(req.body)
    assert.equal(payload.messages[0].role,'system')
    assert.equal(payload.messages[1].content,'Build a chatbot')
    assert.equal(payload.max_completion_tokens,350)
    return { ok:true, json: async () => ({choices:[{message:{content:'We can help build a chatbot.'}}]}) }
  }
  assert.deepEqual((await call({question:'Build a chatbot'})).data, {answer:'We can help build a chatbot.',mode:'ai'})
  globalThis.fetch = async () => ({ ok:false })
  assert.equal((await call({question:'AI chatbot'})).data.mode,'guide')
  console.log('Passed chat validation, service guide, mocked Groq integration and provider failure checks.')
} finally {
  if (oldKey === undefined) delete process.env.GROQ_API_KEY
  else process.env.GROQ_API_KEY = oldKey
  globalThis.fetch=oldFetch
}
