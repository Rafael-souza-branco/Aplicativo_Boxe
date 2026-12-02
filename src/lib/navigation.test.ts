import test from 'node:test';
import assert from 'node:assert/strict';
import { ROUTES, PUBLIC_ROUTES, STUDENT_ROUTES, ADMIN_ROUTES, buildPath } from './routes.ts';
import { STUDENT_NAV, ADMIN_NAV, isNavActive } from './navigation.ts';

// Lista copiada literalmente da seção 6 do projeto.
const SPEC_ROUTES = [
  '/login', '/cadastro', '/recuperar-senha', '/redefinir-senha',
  '/app', '/app/aprender', '/app/categorias/:id', '/app/aula/:id', '/app/combinacoes',
  '/app/footwork', '/app/treinar', '/app/treino/:id', '/app/executar/:id',
  '/app/progresso', '/app/favoritos', '/app/perfil',
  '/admin', '/admin/usuarios', '/admin/categorias', '/admin/aulas', '/admin/exercicios',
  '/admin/combinacoes', '/admin/treinamentos', '/admin/configuracoes',
];

test('as rotas definidas coincidem exatamente com as do projeto', () => {
  const all = [...PUBLIC_ROUTES, ...STUDENT_ROUTES, ...ADMIN_ROUTES];
  assert.deepEqual([...all].sort(), [...SPEC_ROUTES].sort());
  assert.equal(new Set(all).size, all.length, 'sem caminhos duplicados');
});

test('rotas do aluno ficam em /app e as do admin em /admin', () => {
  assert.ok(STUDENT_ROUTES.every((p) => p === '/app' || p.startsWith('/app/')));
  assert.ok(ADMIN_ROUTES.every((p) => p === '/admin' || p.startsWith('/admin/')));
});

test('menu inferior tem 5 itens na ordem do projeto e todos apontam para rotas existentes', () => {
  assert.deepEqual(STUDENT_NAV.map((i) => i.label), ['Início', 'Aprender', 'Treinar', 'Progresso', 'Perfil']);
  for (const item of STUDENT_NAV) assert.ok(STUDENT_ROUTES.includes(item.to), item.to);
});

test('menu do admin cobre todas as rotas administrativas', () => {
  assert.deepEqual(ADMIN_NAV.map((i) => i.to).sort(), [...ADMIN_ROUTES].sort());
});

test('toda rota do aluno sem parâmetro ativa exatamente um item do menu (exceto telas fora do menu)', () => {
  const sample = (p: string) => buildPath(p, { id: 'abc' });
  for (const route of STUDENT_ROUTES) {
    const active = STUDENT_NAV.filter((i) => isNavActive(i, sample(route)));
    assert.equal(active.length, 1, `${route} ativou ${active.length} itens`);
  }
});

test('Início não fica ativo em subrotas; Aprender fica ativo em aula e categoria', () => {
  const [home, learn] = STUDENT_NAV;
  assert.equal(isNavActive(home, '/app/aprender'), false);
  assert.equal(isNavActive(home, '/app'), true);
  assert.equal(isNavActive(learn, '/app/aula/123'), true);
  assert.equal(isNavActive(learn, '/app/categorias/9'), true);
});

test('prefixo não casa por coincidência de texto (/app/aprenderX)', () => {
  assert.equal(isNavActive(STUDENT_NAV[1], '/app/aprenderX'), false);
});

test('buildPath monta caminhos e exige parâmetros', () => {
  assert.equal(buildPath(ROUTES.app.lesson, { id: '42' }), '/app/aula/42');
  assert.equal(buildPath(ROUTES.app.home), '/app');
  assert.equal(buildPath(ROUTES.app.lesson, { id: 'a/b' }), '/app/aula/a%2Fb');
  assert.throws(() => buildPath(ROUTES.app.lesson), /ausente/);
});
