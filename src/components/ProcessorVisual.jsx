import { useEffect, useRef, useState } from 'react';
import { createProcessorTrace, processorHex } from '../../shared/processorTrace.js';
import '../styles/processor-visual.css';

const ARRAY_KINDS = ['extrema', 'sort', 'transfer', 'count'];
const TITLES = { registers: 'Inside the address bus', 'hex-arithmetic': 'Follow the ALU', bcd: 'Decimal digits, binary data', multiply: 'Inside the execution unit', extrema: 'Find the limits', sort: 'Watch memory sort itself', transfer: 'A journey through memory', count: 'Find every matching byte', rotate: 'Bits on the move' };

function MemoryBank({ label, values, active = [], moved = [], width = 8, id }) {
  const bank = useRef(null);
  useEffect(() => {
    const target = bank.current?.querySelector('[data-active="true"]');
    if (target && bank.current) {
      const left = target.offsetLeft;
      const right = left + target.offsetWidth;
      if (left < bank.current.scrollLeft || right > bank.current.scrollLeft + bank.current.clientWidth) bank.current.scrollLeft = Math.max(0, left - bank.current.clientWidth / 2);
    }
  }, [active.join(',')]);
  return <div className="pv-memory-bank">
    <div className="pv-bank-label"><span>{label}</span><small>{values.length} bytes · scroll to explore</small></div>
    <div className="pv-memory" ref={bank} role="region" tabIndex={0} aria-label={`${label}, ${values.length} bytes. Scroll horizontally to see every byte.`}>
      {values.map((value, i) => <div key={`${id}-${i}`} className={`pv-cell${active.includes(i) ? ' is-active' : ''}${moved.includes(i) ? ' is-moved' : ''}`} data-active={active.includes(i)} aria-label={`Byte ${i + 1}, ${value === null ? 'not written' : processorHex(value, width)}${active.includes(i) ? ', active' : ''}`}>
        <span>+{i.toString(16).toUpperCase().padStart(2, '0')}</span><strong>{value === null ? '··' : value.toString(16).toUpperCase().padStart(width / 4, '0')}</strong><i />
      </div>)}
    </div>
  </div>;
}

function Register({ name, value, accent = false }) {
  return <div className={`pv-register${accent ? ' is-result' : ''}`}><span>{name}</span><strong>{value ?? '—'}</strong></div>;
}

function DataPath({ kind, values, frame }) {
  const { a, b, width = 8, mode } = values;
  const resultWidth = kind === 'multiply' && mode !== 'DIV' ? 16 : width;
  const operation = kind === 'bcd' ? `BCD ${mode}` : mode;
  return <>
    <div className="pv-data-path" aria-label="Operands flow through the arithmetic unit into the result register">
      <div className="pv-operands"><Register name={kind === 'multiply' ? mode === 'DIV' ? 'AX · dividend' : 'AL · operand' : 'Operand A'} value={processorHex(a, kind === 'multiply' && mode === 'DIV' ? 16 : width)} /><Register name={kind === 'multiply' ? 'Byte operand' : 'Operand B'} value={processorHex(b, width)} /></div>
      <div className="pv-connector"><span /><i>↓</i><span /></div>
      <div className={`pv-alu ${frame.phase === 'execute' ? 'is-working' : ''}`}><small>EXECUTION UNIT</small><strong>{operation}</strong><span>{frame.decodedA !== undefined ? `${frame.decodedA} · ${frame.decodedB} decimal` : kind === 'multiply' ? 'unsigned operation' : `${width}-bit data path`}</span></div>
      <div className="pv-connector"><span /><i>↓</i><span /></div>
      <Register name={kind === 'bcd' ? 'Low two packed BCD digits' : kind === 'multiply' ? mode === 'DIV' ? 'AL · quotient' : 'AX · product' : 'Result register'} value={frame.result === null ? null : processorHex(frame.result, resultWidth)} accent />
      {frame.remainder !== null && frame.remainder !== undefined && <Register name="AH · remainder" value={processorHex(frame.remainder, 8)} accent />}
    </div>
    {kind === 'hex-arithmetic' && <div className="pv-flags" aria-label="Status flags"><span>FLAGS</span>{['CF', 'ZF', 'SF', 'OF'].map(flag => <div key={flag} className={frame.flags?.[flag] ? 'is-set' : ''}><small>{flag}</small><strong>{frame.flags?.[flag] ?? '—'}</strong></div>)}</div>}
    {kind === 'multiply' && <p className="pv-footnote">Result-register model. Arithmetic flags are not shown; DIV flags are undefined.</p>}
    {kind === 'bcd' && <p className="pv-footnote">Packed BCD concept model. This shows decimal conversion and repacking, not a DAA/DAS instruction sequence.</p>}
  </>;
}

function BitPath({ values, frame }) {
  const { a, width = 8, mode, carry } = values;
  const left = ['SHL', 'ROL', 'RCL'].includes(mode);
  const bits = (number, after) => <div className="pv-bits" data-width={width} style={{ '--pv-bit-count': width }} role="group" aria-label={`${after ? 'After' : 'Before'}: ${number === null ? 'waiting for operation' : number.toString(2).padStart(width, '0')}`}>{Array.from({ length: width }, (_, i) => <div className={`pv-bit${!after && frame.activeBit === i ? ' is-outgoing' : ''}${after && frame.shifted && i === (left ? width - 1 : 0) ? ' is-incoming' : ''}${number !== null && ((number >> (width - 1 - i)) & 1) ? ' is-one' : ''}`} key={i}><small>{width - 1 - i}</small><strong>{number === null ? '·' : (number >> (width - 1 - i)) & 1}</strong></div>)}</div>;
  return <div className="pv-bit-path">
    <div className="pv-bank-label"><span>BEFORE · {processorHex(a, width)}</span><small>MSB → LSB</small></div>{bits(a, false)}
    {width === 16 && <p className="pv-bit-layout-note">High byte (15–8) above low byte (7–0)</p>}
    <div className="pv-shift-route"><div className="pv-carry"><small>CF before</small><strong>{carry}</strong></div><div className="pv-shift-arrow"><span>{left ? '←' : '→'}</span><strong>{mode} · 1 bit</strong><small>{['ROL', 'ROR'].includes(mode) ? 'Outgoing bit wraps around' : ['RCL', 'RCR'].includes(mode) ? 'Rotate through carry' : 'Zero fills the vacant bit'}</small></div><div className={`pv-carry ${frame.shifted ? 'is-lit' : ''}`}><small>CF after</small><strong>{frame.shifted ? frame.carry : '—'}</strong></div></div>
    <div className="pv-bank-label"><span>AFTER</span><small>{frame.result === null ? 'Step to move the bits' : processorHex(frame.result, width)}</small></div>{bits(frame.result, true)}
    <p className="pv-footnote">Highlighted edge: outgoing bit → CF. Only the carry flag is modeled here.</p>
  </div>;
}

function AddressPath({ frame }) {
  return <div className="pv-address-path"><div className="pv-address-inputs"><Register name="DS · segment" value={processorHex(frame.segment, 16)} /><Register name="Offset" value={processorHex(frame.offset, 16)} /></div><div className="pv-address-formula"><span>DS × 10h</span><b>+</b><span>Offset</span><b>=</b><span>20-bit address</span></div><Register name="Segment base · shifted left 4" value={frame.base === null ? null : processorHex(frame.base, 20)} /><div className="pv-address-bus"><span /><span /><span /><span /><span /><i>ADDRESS BUS ↓</i></div><Register name="Physical memory address" value={frame.result === null ? null : processorHex(frame.result, 20)} accent /><p className="pv-footnote">Physical address = (segment × 16 + offset) modulo 1,048,576.</p></div>;
}

function ArrayPath({ kind, values, frame }) {
  const width = values.width || 8;
  return <div className="pv-array-path">
    <MemoryBank id="source" label={kind === 'transfer' ? 'SOURCE · DS:SI' : 'BYTE MEMORY'} values={frame.memory} active={frame.active} moved={kind === 'transfer' ? [] : frame.moved} width={width} />
    {kind === 'transfer' && <><div className="pv-copy-bus"><span>↓</span><strong>{frame.phase === 'load' ? 'REP MOVSB · forward copy' : frame.phase === 'complete' ? 'Copy complete' : frame.read ? 'READ byte' : 'WRITE byte'}</strong><span>↓</span></div><MemoryBank id="destination" label="DESTINATION · ES:DI" values={frame.destination} active={frame.read ? [] : frame.active} moved={frame.moved} width={width} /></>}
    <div className="pv-array-stats">
      {kind === 'sort' && <><Register name="Algorithm" value="Insertion sort" /><Register name="Insertion pass" value={`${frame.pass ?? 0} / ${Math.max(0, frame.memory.length - 1)}`} /></>}
      {kind === 'extrema' && <><Register name="Minimum" value={frame.minimum === undefined ? null : processorHex(frame.minimum, width)} accent /><Register name="Maximum" value={frame.maximum === undefined ? null : processorHex(frame.maximum, width)} accent /></>}
      {kind === 'count' && <><Register name="Target" value={processorHex(values.b, width)} /><Register name="Matches" value={frame.count} accent /></>}
      {kind === 'transfer' && <><Register name="SI / DI · byte offset" value={processorHex(frame.pointer || 0, 16)} /><Register name="CX · remaining" value={frame.remaining} accent /></>}
    </div><div className="pv-memory-legend"><span><i /> Comparing / reading</span><span><i /> Updated / matched</span></div>
  </div>;
}

function ProcessorRun({ kind, values, output, motion }) {
  const iterator = useRef(null);
  const initialize = () => { iterator.current = createProcessorTrace(kind, values); return iterator.current.next().value; };
  const [frame, setFrame] = useState(initialize);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const finished = frame.phase === 'complete';
  const canAnimate = motion && !reduced;
  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const update = event => setReduced(event.matches);
    query?.addEventListener?.('change', update);
    return () => query?.removeEventListener?.('change', update);
  }, []);
  useEffect(() => {
    const pauseWhenHidden = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener('visibilitychange', pauseWhenHidden);
    return () => document.removeEventListener('visibilitychange', pauseWhenHidden);
  }, []);
  const advance = () => {
    const next = iterator.current.next();
    if (!next.done) { setFrame(next.value); setStep(current => current + 1); }
    if (next.done || next.value.phase === 'complete') setPlaying(false);
  };
  useEffect(() => {
    if (!canAnimate) setPlaying(false);
    if (!playing || !canAnimate || finished) return undefined;
    const timer = window.setInterval(advance, 900);
    return () => window.clearInterval(timer);
  }, [playing, canAnimate, finished]);
  const reset = () => { setPlaying(false); setStep(0); setFrame(initialize()); };
  const finish = () => {
    setPlaying(false);
    let next = iterator.current.next();
    let last = frame;
    let count = 0;
    while (!next.done) { last = next.value; count += 1; next = iterator.current.next(); }
    setFrame(last); setStep(current => current + count);
  };
  const finalOutput = frame.output || output;
  return <div className={`processor-visual pv-kind-${kind}`} data-motion={canAnimate ? 'on' : 'off'} data-playing={playing}>
    <div className="pv-heading"><div><span className="pv-kicker">8086 · LIVE CONCEPT LAB</span><h3>{TITLES[kind]}</h3></div><span className={`pv-status${playing ? ' is-playing' : ''}`}><i />{finished ? 'Complete' : playing ? 'Running' : 'Ready'}</span></div>
    <div className="pv-board">
      <div className="pv-board-top"><span>DATA FLOW / {kind === 'registers' ? '20-BIT BUS' : kind === 'multiply' ? values.mode === 'DIV' ? '16-BIT ÷ 8-BIT' : '8-BIT × 8-BIT' : `${values.width || 8}-BIT INPUT`}</span><span>● ● ●</span></div>
      {ARRAY_KINDS.includes(kind) ? <ArrayPath kind={kind} values={values} frame={frame} /> : kind === 'rotate' ? <BitPath values={values} frame={frame} /> : kind === 'registers' ? <AddressPath frame={frame} /> : <DataPath kind={kind} values={values} frame={frame} />}
    </div>
    <div className="pv-step-description" aria-live={playing ? 'off' : 'polite'}><div className="pv-step-number">{String(step + 1).padStart(2, '0')}</div><div><strong>{frame.title}</strong><p>{frame.detail}</p></div></div>
    <div className="pv-progress" role="progressbar" aria-label="Operation progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(frame.progress * 100)}><span style={{ width: `${frame.progress * 100}%` }} /></div>
    <div className="pv-controls"><button type="button" className="pv-play" onClick={() => setPlaying(current => !current)} disabled={finished || !canAnimate} aria-label={playing ? 'Pause operation animation' : 'Play operation animation'}>{playing ? 'Ⅱ Pause' : '▶ Play'}</button><button type="button" onClick={() => { setPlaying(false); advance(); }} disabled={finished}>Next step →</button><button type="button" onClick={reset}>↺ Reset</button>{ARRAY_KINDS.includes(kind) && <button type="button" onClick={finish} disabled={finished}>Finish</button>}</div>
    {!canAnimate && <p className="pv-motion-note">Animation is off. Use Next step to explore at your own pace.</p>}
    {finished && <div className="pv-final-result"><span>✓ OPERATION COMPLETE</span><p>{Object.entries(finalOutput).map(([key, value]) => `${key}: ${value}`).join(' · ')}</p></div>}
    <p className="pv-model-note">Concept visualization · not a full CPU emulator</p>
  </div>;
}

export default function ProcessorVisual({ kind, values, output, motion = true }) {
  if (!values || output?.Error) return null;
  return <ProcessorRun key={JSON.stringify({ kind, values })} kind={kind} values={values} output={output} motion={motion} />;
}
