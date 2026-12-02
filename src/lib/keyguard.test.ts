import test from 'node:test';
import assert from 'node:assert/strict';
import { checkSupabaseConfig, supabaseKeyProblem } from './keyguard.ts';

const b64url = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt = (role: string) => `${b64url({ alg: 'HS256' })}.${b64url({ role })}.assinatura`;

test('recusa JWT com role service_role', () => {
  assert.match(supabaseKeyProblem(jwt('service_role')) ?? '', /service_role/);
});
test('aceita JWT anon e chave publishable', () => {
  assert.equal(supabaseKeyProblem(jwt('anon')), null);
  assert.equal(supabaseKeyProblem('sb_publishable_abc123'), null);
});
test('recusa chave secreta no formato novo', () => {
  assert.ok(supabaseKeyProblem('sb_secret_abc123'));
});
test('JWT ilegível não derruba a checagem', () => {
  assert.equal(supabaseKeyProblem('a.%%%.c'), null);
});
test('config exige url e chave, https (exceto localhost) e chave pública', () => {
  assert.equal(checkSupabaseConfig(undefined, 'k').ok, false);
  assert.equal(checkSupabaseConfig('https://x.supabase.co', undefined).ok, false);
  assert.equal(checkSupabaseConfig('não é url', 'sb_publishable_x').ok, false);
  assert.equal(checkSupabaseConfig('http://x.supabase.co', 'sb_publishable_x').ok, false);
  assert.equal(checkSupabaseConfig('http://localhost:54321', 'sb_publishable_x').ok, true);
  assert.equal(checkSupabaseConfig('https://x.supabase.co', jwt('service_role')).ok, false);
  assert.equal(checkSupabaseConfig('https://x.supabase.co', 'sb_publishable_x').ok, true);
});
