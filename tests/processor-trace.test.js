import assert from 'node:assert/strict';
import test from 'node:test';
import { createProcessorTrace } from '../shared/processorTrace.js';
import { processorOutput } from '../shared/digitalLab.js';

const trace = (kind, values) => [...createProcessorTrace(kind, values)];
const final = (kind, values) => trace(kind, values).at(-1);

test('sorting traces preserve every byte and show real adjacent swaps in either order', () => {
  const array = [255, 0, 10, 2, 255, 1, 11, 90, 0, 48, 39, 38, 21, 17, 3, 2, 1, 0];
  for (const mode of ['ascending', 'descending']) {
    const frames = trace('sort', { array, mode });
    const expected = [...array].sort((a, b) => mode === 'descending' ? b - a : a - b);
    assert.deepEqual(frames.at(-1).memory, expected);
    assert.equal(frames.at(-1).pass, array.length - 1);
    assert.deepEqual(frames.at(-1).output, processorOutput('sort', { array, mode }));
    for (let i = 0; i < frames.length; i += 1) {
      const frame = frames[i];
      assert.deepEqual([...frame.memory].sort((a, b) => a - b), [...array].sort((a, b) => a - b));
      if (frame.pass && frame.pass !== frames[i - 1]?.pass) {
        const prefix = frame.memory.slice(0, frame.pass);
        assert.deepEqual(prefix, [...prefix].sort((a, b) => mode === 'descending' ? b - a : a - b), 'each new insertion starts with the previous prefix sorted');
      }
      if (frame.title === 'Swap the bytes') {
        const [a, b] = frame.moved;
        assert.equal(b, a + 1);
        assert.equal(frame.memory[a], frames[i - 1].memory[b]);
        assert.equal(frame.memory[b], frames[i - 1].memory[a]);
      }
    }
    assert.deepEqual(array, [255, 0, 10, 2, 255, 1, 11, 90, 0, 48, 39, 38, 21, 17, 3, 2, 1, 0]);
    assert.deepEqual(frames[0].memory, array, 'earlier frames must remain snapshots');
  }
  for (const array of [[7], [4, 4, 4], [1, 2, 3]]) {
    const frames = trace('sort', { array, mode: 'ascending' });
    assert.deepEqual(frames.at(-1).memory, array);
    assert.equal(frames.at(-1).pass, array.length - 1);
    assert.ok(frames.every(frame => frame.title !== 'Swap the bytes'));
  }
});

test('transfer and count traces process arrays beyond the visible memory viewport', () => {
  const array = Array.from({ length: 80 }, (_, i) => i % 7);
  const copied = trace('transfer', { array });
  const end = copied.at(-1);
  assert.deepEqual(end.destination, array);
  assert.deepEqual(end.source, array);
  assert.equal(end.remaining, 0);
  assert.equal(end.pointer, 80);
  assert.equal(copied.filter(frame => frame.title === 'Write to ES:DI').length, 80);
  assert.ok(copied[0].destination.every(value => value === null));
  assert.deepEqual(copied[2].destination, [0, ...Array(79).fill(null)]);
  const counted = final('count', { array, b: 2 });
  assert.equal(counted.count, 12);
  assert.equal(counted.inspected, 80);
  assert.equal(counted.output.Occurrences, 12);
  assert.equal(final('count', { array, b: 255 }).count, 0);
});

test('extrema examines the last byte and includes unsigned byte boundaries', () => {
  assert.equal(final('extrema', { array: [0x80, 0x90, 0xff] }).maximum, 255);
  assert.equal(final('extrema', { array: [0x80, 0x90, 0] }).minimum, 0);
  const single = final('extrema', { array: [128] });
  assert.equal(single.minimum, 128);
  assert.equal(single.maximum, 128);
});

test('bit traces show correct edge bits, wraparound and carry input at 8 and 16 bits', () => {
  const cases = [
    { a: 0x81, width: 8, mode: 'SHL', carry: 1, expected: 0x02, cf: 1, incoming: 0 },
    { a: 0x81, width: 8, mode: 'SHR', carry: 1, expected: 0x40, cf: 1, incoming: 0 },
    { a: 0x81, width: 8, mode: 'ROL', carry: 0, expected: 0x03, cf: 1, incoming: 1 },
    { a: 0x81, width: 8, mode: 'ROR', carry: 0, expected: 0xc0, cf: 1, incoming: 1 },
    { a: 0x80, width: 8, mode: 'RCL', carry: 1, expected: 0x01, cf: 1, incoming: 1 },
    { a: 0x01, width: 8, mode: 'RCR', carry: 1, expected: 0x80, cf: 1, incoming: 1 },
    { a: 0x8000, width: 16, mode: 'RCL', carry: 0, expected: 0, cf: 1, incoming: 0 },
    { a: 0x0000, width: 16, mode: 'RCR', carry: 1, expected: 0x8000, cf: 0, incoming: 1 },
    { a: 0xffff, width: 16, mode: 'ROL', carry: 0, expected: 0xffff, cf: 1, incoming: 1 },
  ];
  for (const values of cases) {
    const frames = trace('rotate', values);
    assert.equal(frames[0].carry, values.carry);
    assert.equal(frames[1].outgoing, values.cf);
    assert.equal(frames[1].incoming, values.incoming);
    assert.equal(frames.at(-1).result, values.expected);
    assert.equal(frames.at(-1).carry, values.cf);
    assert.equal(frames.at(-1).flags, undefined, 'do not invent unrelated rotate flags');
  }
});

test('register, arithmetic, BCD and multiplication traces agree with the practical calculator', () => {
  const cases = [
    ['registers', { segment: 0xffff, offset: 0xffff }],
    ['hex-arithmetic', { a: 0xff, b: 1, mode: 'ADD' }],
    ['hex-arithmetic', { a: 0x80, b: 1, mode: 'SUB' }],
    ['bcd', { a: 0x99, b: 0x99, mode: 'MUL' }],
    ['bcd', { a: 0x00, b: 0x01, mode: 'SUB' }],
    ['multiply', { a: 255, b: 255, mode: 'MUL' }],
    ['multiply', { a: 0xffff, b: 0xff, mode: 'DIV' }],
  ];
  // A 16-bit dividend may overflow an 8-bit quotient; reject it before animation.
  assert.throws(() => trace(...cases.pop()), /quotient/);
  cases.push(['multiply', { a: 0x100, b: 3, mode: 'DIV' }]);
  for (const [kind, values] of cases) {
    const frame = final(kind, values);
    assert.deepEqual(frame.output, processorOutput(kind, values));
    assert.equal(frame.phase, 'complete');
    assert.equal(frame.progress, 1);
    if (kind === 'multiply' || kind === 'bcd') assert.equal(frame.flags, undefined);
  }
  assert.equal(final('registers', { segment: 0xffff, offset: 0xffff }).result, 0x0ffef);
  assert.deepEqual(final('hex-arithmetic', { a: 0xff, b: 1, mode: 'ADD' }).flags, { CF: 1, ZF: 1, SF: 0, OF: 0 });
  assert.deepEqual(final('hex-arithmetic', { a: 0x7fff, b: 1, mode: 'ADD', width: 16 }).flags, { CF: 0, ZF: 0, SF: 1, OF: 1 });
  assert.deepEqual(final('hex-arithmetic', { a: 0x8000, b: 1, mode: 'SUB', width: 16 }).flags, { CF: 0, ZF: 0, SF: 0, OF: 1 });
  assert.deepEqual(final('hex-arithmetic', { a: 0, b: 1, mode: 'SUB', width: 16 }).flags, { CF: 1, ZF: 0, SF: 1, OF: 0 });
  assert.equal(final('multiply', { a: 0x100, b: 3, mode: 'DIV' }).remainder, 1);
  assert.throws(() => trace('multiply', { a: 1, b: 0, mode: 'DIV' }), /zero/);
  assert.throws(() => trace('bcd', { a: 0xab, b: 1, mode: 'ADD' }), /BCD/);
});
