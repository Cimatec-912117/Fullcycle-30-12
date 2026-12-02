'use strict';

const express = require('express');
const jsonwebtoken = require('jsonwebtoken');
const { calculate, CalculationError } = require('../src/calculator');

function createApp({ secret = process.env.SECRET_KEY } = {}) {
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error('Defina SECRET_KEY com pelo menos 32 bytes.');
  }
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));
  // Emissor didático: não comprova identidade nem implementa autorização real.
  app.get('/token', (req, res) => {
    const user = req.query.user || 'guest';
    const role = req.query.role || 'professor';
    if (typeof user !== 'string' || !/^[A-Za-z0-9._-]{1,64}$/.test(user)
        || typeof role !== 'string' || !['professor', 'student'].includes(role)) {
      return res.status(400).json({ message: 'Parâmetros inválidos.' });
    }
    const token = jsonwebtoken.sign({ sub: user, role }, secret, { algorithm: 'HS256', expiresIn: '1h' });
    res.set('Cache-Control', 'no-store');
    return res.json({ token });
  });
  app.get('/calc', (req, res) => {
    const expr = req.query.expr === undefined ? '2+2' : req.query.expr;
    try {
      const result = calculate(expr);
      return res.json({ result });
    } catch (err) {
      if (err instanceof CalculationError) return res.status(400).json({ message: err.message });
      throw err;
    }
  });
  app.use((req, res) => res.status(404).json({ message: 'Rota não encontrada.' }));
  return app;
}

if (require.main === module) {
  const app = createApp();
  const port = Number(process.env.PORT || 3000);
  const server = app.listen(port, '127.0.0.1', () => console.log(`EduAPI local em http://127.0.0.1:${server.address().port}`));
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close(() => process.exit(0)));
}

module.exports = { createApp };
