import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validarCnpj } from '../web/gestor/logica.mjs';

test('rejeita CNPJ com todos os dígitos iguais, inclusive zeros', () => {
  for (const d of '0123456789') {
    assert.equal(validarCnpj(d.repeat(14)), false, 'aceitou ' + d.repeat(14));
  }
  assert.equal(validarCnpj('00.000.000/0000-00'), false);
});
