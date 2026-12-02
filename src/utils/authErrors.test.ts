import test from 'node:test';
import assert from 'node:assert/strict';
import { isNetworkOrRateLimit, translateAuthError } from './authErrors.ts';

test('traduz erros conhecidos', () => {
  assert.equal(translateAuthError({ code: 'invalid_credentials' }), 'E-mail ou senha incorretos.');
  assert.equal(translateAuthError({ message: 'Invalid login credentials' }), 'E-mail ou senha incorretos.');
  assert.match(translateAuthError({ code: 'email_not_confirmed' }), /Confirme seu e-mail/);
  assert.match(translateAuthError({ status: 429 }), /Muitas tentativas/);
  assert.match(translateAuthError({ message: 'TypeError: Failed to fetch' }), /Sem conexão/);
  assert.match(translateAuthError({ code: 'weak_password' }), /Senha fraca/);
});
test('mensagem desconhecida não vaza texto original', () => {
  const out = translateAuthError({ message: 'duplicate key value violates constraint users_pkey' });
  assert.equal(out, 'Não foi possível concluir. Tente novamente.');
});
test('isNetworkOrRateLimit', () => {
  assert.equal(isNetworkOrRateLimit({ status: 429 }), true);
  assert.equal(isNetworkOrRateLimit({ code: 'user_not_found' }), false);
});
