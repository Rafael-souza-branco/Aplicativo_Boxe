import test from 'node:test';
import assert from 'node:assert/strict';
import { validateEmail, validateName, validatePassword, validatePasswordMatch } from './validation.ts';

test('nome', () => {
  assert.ok(validateName(' a '));
  assert.ok(validateName('x'.repeat(121)));
  assert.equal(validateName('  Maria Silva '), null);
});
test('e-mail', () => {
  for (const bad of ['', 'abc', 'a@b', 'a b@c.com', '@c.com', 'a@.com']) assert.ok(validateEmail(bad), bad);
  assert.equal(validateEmail(' aluno@exemplo.com '), null);
});
test('senha', () => {
  assert.ok(validatePassword('curta1'));
  assert.ok(validatePassword('somenteletras'));
  assert.ok(validatePassword('12345678'));
  assert.ok(validatePassword('a1' + 'x'.repeat(80)));
  assert.equal(validatePassword('boxe2026!'), null);
});
test('confirmação de senha', () => {
  assert.ok(validatePasswordMatch('abc12345', 'abc12346'));
  assert.equal(validatePasswordMatch('abc12345', 'abc12345'), null);
});
