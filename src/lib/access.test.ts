import test from 'node:test';
import assert from 'node:assert/strict';
import { decideAccess, homeForRole, safeRedirectPath } from './access.ts';

const S = (status: 'loading' | 'authenticated' | 'unauthenticated' | 'error', role: 'admin' | 'student' | null = null) => ({ status, role });

test('sem sessão: áreas privadas redirecionam para /login; telas de convidado liberam', () => {
  for (const area of ['student', 'admin'] as const) {
    assert.deepEqual(decideAccess(area, S('unauthenticated')), { kind: 'redirect', to: '/login' });
  }
  assert.deepEqual(decideAccess('guest', S('unauthenticated')), { kind: 'allow' });
});
test('aluno não entra no admin e é levado para /app', () => {
  assert.deepEqual(decideAccess('admin', S('authenticated', 'student')), { kind: 'redirect', to: '/app' });
  assert.deepEqual(decideAccess('student', S('authenticated', 'student')), { kind: 'allow' });
});
test('admin entra no admin e também na área do aluno', () => {
  assert.deepEqual(decideAccess('admin', S('authenticated', 'admin')), { kind: 'allow' });
  assert.deepEqual(decideAccess('student', S('authenticated', 'admin')), { kind: 'allow' });
});
test('logado fora das telas de convidado vai para a home do seu papel', () => {
  assert.deepEqual(decideAccess('guest', S('authenticated', 'student')), { kind: 'redirect', to: '/app' });
  assert.deepEqual(decideAccess('guest', S('authenticated', 'admin')), { kind: 'redirect', to: '/admin' });
  assert.equal(homeForRole('admin'), '/admin');
});
test('carregando espera; erro e papel desconhecido nunca liberam acesso', () => {
  for (const area of ['guest', 'student', 'admin'] as const) {
    assert.deepEqual(decideAccess(area, S('loading')), { kind: 'wait' });
    assert.deepEqual(decideAccess(area, S('error')), { kind: 'error' });
    assert.deepEqual(decideAccess(area, S('authenticated', null)), { kind: 'error' });
  }
});
test('safeRedirectPath aceita só caminhos internos e ignora telas de login', () => {
  assert.equal(safeRedirectPath('/app/aula/1'), '/app/aula/1');
  assert.equal(safeRedirectPath('//evil.com'), null);
  assert.equal(safeRedirectPath('https://evil.com'), null);
  assert.equal(safeRedirectPath('/\\evil.com'), null);
  assert.equal(safeRedirectPath('/login'), null);
  assert.equal(safeRedirectPath('/login?x=1'), null);
  assert.equal(safeRedirectPath(undefined), null);
  assert.equal(safeRedirectPath(42), null);
});
