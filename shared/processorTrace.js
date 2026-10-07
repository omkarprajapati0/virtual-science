import { processorOutput } from './digitalLab.js';

export const processorHex = (value, width = 8) => `${value.toString(16).toUpperCase().padStart(width / 4, '0')}h`;

/** A lazy teaching trace, not an instruction-accurate 8086 CPU emulator. */
export function* createProcessorTrace(kind, supplied = {}) {
  const values = { a: 18, b: 3, width: 8, array: [10, 2, 255, 2], mode: 'ADD', carry: 0, segment: 4096, offset: 32, ...supplied };
  const { a, b, width, mode, carry, segment, offset } = values;
  const memory = [...values.array];
  const output = processorOutput(kind, values);
  const hex = (n) => processorHex(n, width);
  const frame = (title, detail, extra = {}) => ({ title, detail, phase: 'execute', active: [], moved: [], progress: 0, ...extra });
  const arrayKinds = ['extrema', 'sort', 'transfer', 'count'];
  let last = frame('Load the operands', 'Follow the data through one operation.', {
    phase: 'load', a, b, carry, result: null,
    ...(arrayKinds.includes(kind) ? { memory: [...memory], source: [...memory], destination: Array(memory.length).fill(null), inspected: 0, count: 0, remaining: memory.length } : {}),
  });
  if (kind === 'sort') last.detail = `Insertion sort · ${mode === 'descending' ? 'largest' : 'smallest'} first. Each insertion grows a sorted prefix.`;
  if (kind === 'transfer') last.detail = 'Forward byte copy (DF = 0). Source and destination are separate memory blocks.';
  if (kind === 'count') last.detail = `Inspect every byte and count matches for ${hex(b)}.`;
  if (kind === 'extrema') last.detail = 'Scan every byte while retaining the smallest and largest values.';
  if (kind === 'registers') last = { ...last, detail: 'A segment and an offset combine to form a 20-bit physical address.', segment, offset, base: null, result: null };
  yield last;

  if (kind === 'sort') {
    for (let i = 1; i < memory.length; i += 1) {
      let j = i;
      while (j > 0) {
        const swap = mode === 'descending' ? memory[j - 1] < memory[j] : memory[j - 1] > memory[j];
        last = frame('Compare neighboring bytes', `${hex(memory[j - 1])} and ${hex(memory[j])}: ${swap ? 'swap their positions' : 'already in order'}.`, { memory: [...memory], active: [j - 1, j], pass: i, progress: i / Math.max(1, memory.length) });
        yield last;
        if (!swap) break;
        [memory[j - 1], memory[j]] = [memory[j], memory[j - 1]];
        last = { ...last, title: 'Swap the bytes', detail: 'The highlighted bytes have exchanged positions.', memory: [...memory], moved: [j - 1, j] };
        yield last;
        j -= 1;
      }
    }
    last = { ...last, memory: [...memory], pass: Math.max(0, memory.length - 1) };
  } else if (kind === 'transfer') {
    const destination = Array(memory.length).fill(null);
    for (let i = 0; i < memory.length; i += 1) {
      last = frame('Read from DS:SI', `Read byte ${i + 1}: ${hex(memory[i])}.`, { memory: [...memory], source: [...memory], destination: [...destination], active: [i], read: true, pointer: i, remaining: memory.length - i, progress: i / memory.length });
      yield last;
      destination[i] = memory[i];
      last = { ...last, title: 'Write to ES:DI', detail: `Copy ${hex(memory[i])}, advance SI and DI, decrement CX.`, destination: [...destination], read: false, moved: [i], pointer: i + 1, remaining: memory.length - i - 1, progress: (i + 1) / memory.length };
      yield last;
    }
  } else if (kind === 'count') {
    let count = 0;
    for (let i = 0; i < memory.length; i += 1) {
      const match = memory[i] === b;
      if (match) count += 1;
      last = frame(match ? 'Match found' : 'Compare with target', `${hex(memory[i])} ${match ? '=' : '≠'} ${hex(b)}. ${match ? 'Increment the count.' : 'Keep the count unchanged.'}`, { memory: [...memory], active: [i], moved: match ? [i] : [], count, inspected: i + 1, remaining: memory.length - i - 1, progress: (i + 1) / memory.length });
      yield last;
    }
  } else if (kind === 'extrema') {
    let minimum = memory[0];
    let maximum = memory[0];
    for (let i = 0; i < memory.length; i += 1) {
      const changed = i === 0 || memory[i] < minimum || memory[i] > maximum;
      minimum = Math.min(minimum, memory[i]);
      maximum = Math.max(maximum, memory[i]);
      last = frame(i === 0 ? 'Initialize the limits' : 'Compare the next byte', `${hex(memory[i])}: minimum ${hex(minimum)}, maximum ${hex(maximum)}.`, { memory: [...memory], active: [i], moved: changed ? [i] : [], minimum, maximum, inspected: i + 1, progress: (i + 1) / memory.length });
      yield last;
    }
  } else if (kind === 'registers') {
    const base = segment * 16;
    last = frame('Shift the segment left by four bits', `${processorHex(segment, 16)} × 10h = ${processorHex(base, 20)}.`, { segment, offset, base, result: null, progress: 0.35 });
    yield last;
    const result = (base + offset) & 0xfffff;
    last = { ...last, title: 'Add the offset', detail: `${processorHex(base, 20)} + ${processorHex(offset, 16)} = ${processorHex(result, 20)}${base + offset > 0xfffff ? ' after wrapping to the 20-bit address bus' : ''}.`, result, progress: 0.75 };
    yield last;
  } else if (kind === 'rotate') {
    const left = ['SHL', 'ROL', 'RCL'].includes(mode);
    const outgoing = (a >> (left ? width - 1 : 0)) & 1;
    const incoming = ['RCL', 'RCR'].includes(mode) ? carry : ['ROL', 'ROR'].includes(mode) ? outgoing : 0;
    last = frame('Identify the outgoing bit', `The ${left ? 'most' : 'least'} significant bit (${outgoing}) will become CF.`, { a, b, carry, result: null, outgoing, incoming, direction: left ? 'left' : 'right', activeBit: left ? 0 : width - 1, progress: 0.3 });
    yield last;
    last = { ...last, title: `${mode} by one bit`, detail: `Move bits ${left ? 'left' : 'right'}. ${['RCL', 'RCR'].includes(mode) ? `Old CF (${carry}) enters the register.` : ['ROL', 'ROR'].includes(mode) ? `The outgoing bit (${outgoing}) wraps around.` : 'A zero enters the register.'}`, result: parseInt(output.Result, 16), carry: output.CF, shifted: true, progress: 0.8 };
    yield last;
  } else if (kind === 'bcd') {
    const decimal = n => (n >> 4) * 10 + (n & 15);
    last = frame('Decode the BCD digits', `${hex(a)} represents decimal ${decimal(a)}; ${hex(b)} represents decimal ${decimal(b)}.`, { a, b, decodedA: decimal(a), decodedB: decimal(b), result: null, progress: 0.3 });
    yield last;
    last = { ...last, title: 'Calculate in decimal', detail: `${decimal(a)} ${mode === 'SUB' ? '−' : mode === 'MUL' ? '×' : '+'} ${decimal(b)} = ${output['Decimal result']}. Repack the low two decimal digits.`, result: parseInt(output['Low two digits (packed BCD)'], 16), decimalResult: output['Decimal result'], progress: 0.8 };
    yield last;
  } else if (kind === 'multiply') {
    last = frame(mode === 'DIV' ? 'Divide AX by the byte operand' : 'Multiply the unsigned bytes', mode === 'DIV' ? `${processorHex(a, 16)} ÷ ${processorHex(b, 8)}: quotient goes to AL, remainder to AH.` : `${processorHex(a, 8)} × ${processorHex(b, 8)}: the full 16-bit product goes to AX.`, { a, b, result: null, progress: 0.4 });
    yield last;
    last = { ...last, title: 'Write the result registers', detail: mode === 'DIV' ? `AL = ${output['AL quotient']}, AH = ${output['AH remainder']}.` : `AX = ${output['AX product']}.`, result: parseInt(mode === 'DIV' ? output['AL quotient'] : output['AX product'], 16), remainder: mode === 'DIV' ? parseInt(output['AH remainder'], 16) : null, progress: 0.8 };
    yield last;
  } else {
    last = frame(`Execute ${mode}`, `${hex(a)} ${mode === 'SUB' ? '−' : '+'} ${hex(b)}; retain the low ${width} bits.`, { a, b, result: null, progress: 0.4 });
    yield last;
    last = { ...last, title: 'Write back and update flags', detail: `Result ${output.Result}. Carry and signed overflow describe different conditions.`, result: parseInt(output.Result, 16), flags: { CF: output.CF, ZF: output.ZF, SF: output.SF, OF: output.OF }, progress: 0.8 };
    yield last;
  }
  yield { ...last, title: 'Operation complete', detail: 'The final values match the practical result below. Change an input or reset to explore again.', phase: 'complete', active: [], moved: [], progress: 1, output };
}
