import test from 'node:test';
import assert from 'node:assert/strict';
import { digitalOutput } from '../shared/digitalLab.js';
import { digitalDefaults, processorDefaults, parseProcessorInputs, changeDigitalInputs, nextDigitalState } from '../shared/digitalLabState.js';

test('latch animation retains a changed D when enable closes', () => {
  let values = digitalDefaults('latch');
  values = changeDigitalInputs('latch', values, { b: 1, a: 1 });
  assert.equal(values.q, 1);
  values = changeDigitalInputs('latch', values, { b: 0 });
  values = changeDigitalInputs('latch', values, { a: 0 });
  assert.equal(values.q, 1);
  assert.equal(digitalOutput('latch', values).Q, 1);
});
test('sequential visual stepping agrees with clocked register and counter outputs', () => {
  let state = { ...digitalDefaults('shift-register'), q: 3 };
  assert.equal(nextDigitalState('shift-register', state).q, 6);
  state = { ...digitalDefaults('dt-flip'), a: 1, mode: 'T' };
  assert.equal(nextDigitalState('dt-flip', nextDigitalState('dt-flip', state)).q, 0);
  assert.equal(nextDigitalState('decade', { ...digitalDefaults('decade'), q: 9 }).q, 0);
  assert.throws(() => nextDigitalState('rs', { ...digitalDefaults('rs'), a: 1, b: 1 }), /cannot both/);
});
test('changing from eight channels to four keeps selector and data in range', () => {
  const values = changeDigitalInputs('mux', { ...digitalDefaults('mux'), word: 255, select: 7 }, { channels: 4 });
  assert.equal(values.select, 3); assert.equal(values.word, 15);
  assert.equal(digitalOutput('mux', values)['MUX output'], 1);
  assert.equal(digitalOutput('demux', { ...values, a: 1 })['Y0 … Y3'], '0 0 0 1');
});
test('processor trace inputs validate only the fields visible for that operation', () => {
  assert.deepEqual(parseProcessorInputs('sort', { ...processorDefaults('sort'), a: 'not used', array: 'FF, 00 0A' }).array, [255, 0, 10]);
  assert.equal(parseProcessorInputs('multiply', { ...processorDefaults('multiply'), mode: 'DIV', a: 'FFFF', b: '01' }).a, 65535);
  assert.throws(() => parseProcessorInputs('count', { ...processorDefaults('count'), b: '100' }), /Target/);
  assert.throws(() => parseProcessorInputs('sort', { ...processorDefaults('sort'), array: '' }), /at least one/);
  assert.throws(() => parseProcessorInputs('sort', { ...processorDefaults('sort'), array: '01 100' }), /Byte 2/);
});
