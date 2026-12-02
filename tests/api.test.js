'use strict';
const { before, after, test } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const jwt = require('jsonwebtoken');
const { createApp } = require('../services/index');

const secret = randomBytes(48).toString('base64url');
let server, base;
before(async () => {
  server = createApp({ secret }).listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => server.once('listening', resolve).once('error', reject));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => { await new Promise((resolve) => server.close(resolve)); });
test('segredo obrigatório, sem valor padrão', () => assert.throws(() => createApp({ secret: 'curto' })));
test('rota de token original preservada', async () => {
  const response = await fetch(base + '/token?user=lucas&role=professor');
  assert.equal(response.status, 200);
  const { token } = await response.json();
  const claims = jwt.verify(token, secret, { algorithms: ['HS256'] });
  assert.equal(claims.sub, 'lucas');assert.equal(claims.role, 'professor');
  assert.equal(claims.exp - claims.iat, 3600);
  assert.equal(response.headers.get('cache-control'), 'no-store');
});
test('token padrão do laboratório', async () => {
  const { token } = await (await fetch(base + '/token')).json();
  assert.equal(jwt.verify(token, secret).sub, 'guest');
});
for (const suffix of ['?user=a&user=b', '?user=nome%20inv%C3%A1lido', '?role=admin']) {
  test('entrada inválida no emissor ' + suffix, async () => assert.equal((await fetch(base + '/token' + suffix)).status, 400));
}
for (const [expression, status, value] of [[undefined,200,4],['(2+3)*4',200,20],['process.version',400],['1/0',400],['2**3',400],['1;2',400]]) {
  test('GET /calc ' + expression, async () => {
    const url = base + '/calc' + (expression === undefined ? '' : '?expr=' + encodeURIComponent(expression));
    const response = await fetch(url);assert.equal(response.status,status);
    const body=await response.json();
    if(status===200)assert.equal(body.result,value); else assert.equal(typeof body.message,'string');
  });
}
test('array de expressões rejeitado', async () => assert.equal((await fetch(base+'/calc?expr=2&expr=3')).status,400));
test('rota inexistente', async () => assert.equal((await fetch(base+'/inexistente')).status,404));
