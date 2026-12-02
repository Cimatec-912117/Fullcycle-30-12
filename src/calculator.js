'use strict';

class CalculationError extends Error {}

// Gramática: expressão -> termo (+/- termo)*; termo -> fator (*// fator)*.
// Apenas números decimais, operadores aritméticos e parênteses são interpretados.
function calculate(input) {
  if (typeof input !== 'string' || input.length === 0 || input.length > 256) {
    throw new CalculationError('Expressão deve conter de 1 a 256 caracteres.');
  }
  let position = 0;
  let depth = 0;
  function spaces() { while (input[position] === ' ') position++; }
  function finite(value) {
    if (!Number.isFinite(value)) throw new CalculationError('Resultado fora do limite numérico.');
    return value;
  }
  function factor() {
    spaces();
    if (++depth > 32) throw new CalculationError('Limite de profundidade excedido.');
    let value;
    const char = input[position];
    if (char === '+' || char === '-') {
      position++;
      value = (char === '-' ? -1 : 1) * factor();
    } else if (char === '(') {
      position++;
      value = expression();
      spaces();
      if (input[position++] !== ')') throw new CalculationError('Parênteses inválidos.');
    } else {
      const match = input.slice(position).match(/^(?:\d+(?:\.\d*)?|\.\d+)/);
      if (!match) throw new CalculationError('Número ou operador inválido.');
      position += match[0].length;
      value = finite(Number(match[0]));
    }
    depth--;
    return finite(value);
  }
  function term() {
    let value = factor();
    spaces();
    while (input[position] === '*' || input[position] === '/') {
      const operator = input[position++];
      const right = factor();
      if (operator === '/' && right === 0) throw new CalculationError('Divisão por zero.');
      value = finite(operator === '*' ? value * right : value / right);
      spaces();
    }
    return value;
  }
  function expression() {
    let value = term();
    spaces();
    while (input[position] === '+' || input[position] === '-') {
      const operator = input[position++];
      const right = term();
      value = finite(operator === '+' ? value + right : value - right);
      spaces();
    }
    return value;
  }
  const result = expression();
  spaces();
  if (position !== input.length) throw new CalculationError('Caracteres não permitidos.');
  return result;
}

module.exports = { calculate, CalculationError };
