import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync(new URL('../src/lib/deliverContact.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
});
const { deliverContact } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);
const payload = { name: 'Test', email: 'test@example.com', message: 'Test message', phone: '+27 82 123 4567', budget: null, service: null };
const saved = async () => ({ error: null });
const unavailable = async () => ({ error: 'TypeError: Failed to fetch' });
const networkFailure = async () => { throw new TypeError('Failed to fetch'); };
const accepted = async (_url, request) => {
  assert.equal(JSON.parse(request.body).message, payload.message);
  assert.equal(request.headers.Accept, 'application/json');
  return { ok: true };
};
const rejected = async () => ({ ok: false });
await deliverContact(payload, unavailable, accepted);
await deliverContact(payload, networkFailure, accepted);
await deliverContact(payload, saved, rejected);
await deliverContact(payload, saved, networkFailure);
await deliverContact(payload, saved, accepted);
await assert.rejects(deliverContact(payload, unavailable, rejected));
await assert.rejects(deliverContact(payload, networkFailure, networkFailure));
const stalled = () => new Promise(() => {});
await deliverContact(payload, stalled, accepted, 10);
await deliverContact(payload, saved, stalled, 10);
await assert.rejects(deliverContact(payload, stalled, stalled, 10));
console.log('Passed 10 contact delivery scenarios (mocked; no messages sent).');

// Verify both channels receive the complete payload exactly once.
let saves = 0;
let sends = 0;
const both = await deliverContact(payload, async (received, signal) => {
  saves++;
  assert.deepEqual(received, payload);
  assert.ok(signal instanceof AbortSignal);
  return { error: null };
}, async (url, request) => {
  sends++;
  assert.equal(url, 'https://formspree.io/f/mgvqqopy');
  assert.equal(request.method, 'POST');
  const body = JSON.parse(request.body);
  for (const [key, value] of Object.entries(payload)) assert.equal(body[key], value);
  return { ok: true };
});
assert.equal(saves, 1);
assert.equal(sends, 1);
assert.deepEqual(both, { savedToDashboard: true, receivedByFormspree: true });
assert.deepEqual(await deliverContact(payload, unavailable, accepted), { savedToDashboard: false, receivedByFormspree: true });
assert.deepEqual(await deliverContact(payload, saved, rejected), { savedToDashboard: true, receivedByFormspree: false });
let databaseSignal;
await deliverContact(payload, (_payload, signal) => { databaseSignal = signal; return stalled(); }, accepted, 10);
assert.equal(databaseSignal.aborted, true);
console.log('Passed payload, single-delivery, channel-result, and cancellation checks.');

// Exercise the real Supabase insert builder with a mocked HTTP transport.
const { createClient } = await import('@supabase/supabase-js');
let databaseRequest;
globalThis.__contactTestSupabase = createClient('https://contact-test.supabase.co', 'test-key', {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  global: { fetch: async (url, request) => {
    databaseRequest = { url: String(url), ...request };
    return new Response(null, { status: 201 });
  } },
});
const inquirySource = readFileSync(new URL('../src/hooks/useInquiries.ts', import.meta.url), 'utf8')
  .replace(/import .* from "react";/, '')
  .replace('import { supabase } from "../lib/supabase";', 'const supabase = globalThis.__contactTestSupabase;');
const inquiryJs = ts.transpileModule(inquirySource, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } }).outputText;
const { submitInquiry } = await import(`data:text/javascript;base64,${Buffer.from(inquiryJs).toString('base64')}`);
const signal = new AbortController().signal;
assert.deepEqual(await submitInquiry(payload, signal), { error: null });
assert.ok(databaseRequest.url.endsWith('/rest/v1/inquiries'));
assert.equal(databaseRequest.method, 'POST');
assert.deepEqual(JSON.parse(databaseRequest.body), { ...payload, status: 'new' });
assert.equal(databaseRequest.signal, signal);
delete globalThis.__contactTestSupabase;
console.log('Passed real Supabase SDK dashboard-inquiry insert check (mocked HTTP).');
