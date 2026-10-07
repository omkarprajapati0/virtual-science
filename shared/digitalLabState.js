import { digitalOutput } from './digitalLab.js';

export const processorKinds = ['registers', 'hex-arithmetic', 'bcd', 'multiply', 'extrema', 'sort', 'transfer', 'count', 'rotate'];
export const sequentialKinds = ['rs', 'jk', 'dt-flip', 'latch', 'shift-register', 'ripple', 'decade'];
export const clockedKinds = ['jk', 'dt-flip', 'shift-register', 'ripple', 'decade'];

export function digitalDefaults(kind) {
  return { a: 0, b: 0, c: 0, word: 5, other: 3, select: 0, q: 0, mode: kind === 'dt-flip' ? 'D' : 'left', serial: 0, ref: 5, channels: 8 };
}
export function processorDefaults(kind) {
  return { a: kind === 'rotate' ? '81' : '12', b: '03', segment: '1000', offset: '0020', array: '0A 02 FF 02', mode: kind === 'rotate' ? 'SHL' : kind === 'multiply' ? 'MUL' : kind === 'sort' ? 'ascending' : 'ADD', width: 8, carry: 0 };
}
export function parseProcessorInputs(kind, raw) {
  const result = { a: 0, b: 0, segment: 0, offset: 0, array: [], width: raw.width, mode: raw.mode, carry: raw.carry };
  const parse = (text, max, label) => {
    if (!/^[0-9a-f]+$/i.test(text.trim())) throw new Error(`${label}: enter a hexadecimal value, without an h suffix.`);
    const value = Number.parseInt(text, 16);
    if (value > max) throw new Error(`${label}: use a value from 00 to ${max.toString(16).toUpperCase()}h.`);
    return value;
  };
  if (kind === 'registers') {
    result.segment = parse(raw.segment, 65535, 'Segment');
    result.offset = parse(raw.offset, 65535, 'Offset');
  } else if (['extrema', 'sort', 'transfer', 'count'].includes(kind)) {
    if (!raw.array.trim()) throw new Error('Add at least one hexadecimal byte to the array.');
    result.array = raw.array.trim().split(/[\s,]+/).map((text, i) => parse(text, 255, `Byte ${i + 1}`));
    if (kind === 'count') result.b = parse(raw.b, 255, 'Target');
  } else {
    const max = ['bcd', 'multiply'].includes(kind) ? 255 : 2 ** raw.width - 1;
    result.a = parse(raw.a, kind === 'multiply' && raw.mode === 'DIV' ? 65535 : max, 'Operand A');
    if (['hex-arithmetic', 'bcd', 'multiply'].includes(kind)) result.b = parse(raw.b, max, 'Operand B');
  }
  return result;
}

export function changeDigitalInputs(kind, current, changes) {
  const next = { ...current, ...changes };
  if (changes.channels !== undefined) {
    next.select = Math.min(next.select, next.channels - 1);
    next.word &= 2 ** next.channels - 1;
  }
  // Transparent latches react to their enable level, without an invented clock.
  if (kind === 'latch' && next.b) next.q = next.a;
  if (kind === 'rs' && !(next.a && next.b)) next.q = next.a ? 1 : next.b ? 0 : current.q;
  return next;
}

export function nextDigitalState(kind, current) {
  const output = digitalOutput(kind, current);
  const q = kind === 'jk' ? output['Q after clock']
    : kind === 'dt-flip' ? output[current.mode === 'T' ? 'T: Q after clock' : 'D: Q after clock']
      : kind === 'shift-register' ? Number.parseInt(output['Next register'], 2)
        : ['ripple', 'decade'].includes(kind) ? output['Next count']
          : output.Q;
  if (!Number.isFinite(q)) throw new Error('S and R cannot both be 1. Choose a valid input before recording.');
  return { ...current, q };
}
