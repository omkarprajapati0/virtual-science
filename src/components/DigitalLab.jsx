import { useEffect, useMemo, useReducer, useState } from 'react';
import { digitalOutput, processorOutput } from '../../shared/digitalLab.js';
import { processorKinds, sequentialKinds, clockedKinds, digitalDefaults, processorDefaults, parseProcessorInputs, changeDigitalInputs, nextDigitalState } from '../../shared/digitalLabState.js';
import DigitalCircuitVisual from './DigitalCircuitVisual.jsx';
import ProcessorVisual from './ProcessorVisual.jsx';
import '../styles/practical-visuals.css';

function initialState(kind) { return { values: digitalDefaults(kind), history: [], logs: [], error: '' }; }
function reducer(state, action) {
  if (action.type === 'reset') return initialState(action.kind);
  if (action.type === 'inputs') {
    const next = changeDigitalInputs(action.kind, state.values, action.changes);
    const history = ['latch', 'rs'].includes(action.kind)
      ? [...state.history.slice(-11), { before: state.values, after: next, output: digitalOutput(action.kind, next) }]
      : state.history;
    return { ...state, values: next, history, error: '' };
  }
  if (action.type === 'clock') {
    try {
      const next = nextDigitalState(action.kind, state.values);
      const output = digitalOutput(action.kind, state.values);
      const sample = { before: state.values, after: next, output };
      return { ...state, values: next, history: [...state.history.slice(-11), sample], error: '' };
    } catch (error) { return { ...state, error: error.message }; }
  }
  if (action.type === 'record') return { ...state, logs: [...state.logs.slice(-19), action.row], error: '' };
  return state;
}

export default function DigitalLab({ practical }) {
  const { kind } = practical;
  const processor = processorKinds.includes(kind);
  const sequential = sequentialKinds.includes(kind);
  const clocked = clockedKinds.includes(kind);
  const [state, dispatch] = useReducer(reducer, kind, initialState);
  const [raw, setRaw] = useState(() => processorDefaults(kind));
  const [running, setRunning] = useState(false);
  const [visualReset, setVisualReset] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(() => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const [motionEnabled, setMotionEnabled] = useState(true);
  const motion = motionEnabled && !reducedMotion;
  const values = state.values;
  const parsed = useMemo(() => {
    try {
      if (processor) {
        const inputs = parseProcessorInputs(kind, raw);
        return { inputs, output: processorOutput(kind, inputs) };
      }
      return { inputs: values, output: digitalOutput(kind, values) };
    } catch (error) { return { inputs: null, output: { Error: error.message } }; }
  }, [processor, kind, raw, values]);
  const { output } = parsed;

  useEffect(() => {
    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const changed = () => setReducedMotion(Boolean(media?.matches));
    media?.addEventListener?.('change', changed);
    return () => media?.removeEventListener?.('change', changed);
  }, []);
  useEffect(() => {
    if (!running || !motion || !clocked) return;
    const timer = setInterval(() => dispatch({ type: 'clock', kind }), 1000);
    const stopWhenHidden = () => { if (document.hidden) setRunning(false); };
    document.addEventListener('visibilitychange', stopWhenHidden);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', stopWhenHidden); };
  }, [running, motion, clocked, kind]);
  useEffect(() => { if (!motion) setRunning(false); }, [motion]);

  function set(key, value) { dispatch({ type: 'inputs', kind, changes: { [key]: value } }); }
  function clock() { setRunning(false); dispatch({ type: 'clock', kind }); }
  function record() {
    if (output.Error || (kind === 'rs' && values.a && values.b)) return;
    const keys = processor ? ({ registers: ['segment', 'offset'], 'hex-arithmetic': ['a', 'b', 'mode', 'width'], bcd: ['a', 'b', 'mode'], multiply: ['a', 'b', 'mode'], extrema: ['array'], sort: ['array', 'mode'], transfer: ['array'], count: ['array', 'b'], rotate: ['a', 'width', 'mode', 'carry'] })[kind]
      : ({ decoder: ['word'], comparator: ['word', 'other'], dac: ['word', 'ref'], mux: ['word', 'channels', 'select'], demux: ['a', 'channels', 'select'], 'mux-demux': ['word', 'a', 'channels', 'select'], adder: ['a', 'b', 'c'], subtractor: ['a', 'b', 'c'], 'dt-flip': ['a', 'mode', 'q'], 'shift-register': ['q', 'word', 'serial', 'mode'], ripple: ['q'], decade: ['q'] })[kind] || ['a', 'b', ...(sequential ? ['q'] : [])];
    const input = keys.map(key => `${key}: ${(processor ? raw : values)[key]}`).join(' · ');
    dispatch({ type: 'record', row: { inputs: input, output: Object.entries(output).map(([label, value]) => `${label}: ${value}`).join(' · ') } });
  }
  const bit = (key, label) => <button type="button" className={`bit-switch ${values[key] ? 'on' : ''}`} aria-pressed={Boolean(values[key])} onClick={() => set(key, 1 - values[key])}>{label}<strong>{values[key]}</strong><span>{values[key] ? 'HIGH' : 'LOW'}</span></button>;
  const number = (key, label, max, step = 1) => <label>{label}<input type="number" inputMode={step === 1 ? 'numeric' : 'decimal'} min="0" max={max} step={step} value={values[key]} onChange={event => { const n = Number(event.target.value); set(key, Math.max(0, Math.min(max, step === 1 ? Math.trunc(n) : n))); }}/></label>;
  const hexInput = (key, label) => <label key={key}>{label}<input spellCheck="false" autoCapitalize="characters" autoComplete="off" value={raw[key]} onChange={event => setRaw({ ...raw, [key]: event.target.value })}/></label>;

  return <section className="learning-card lab-playground enhanced-practical">
    <div className="section-line lab-intro"><div><p className="eyebrow">SEE THE IDEA IN ACTION</p><h2>{processor ? 'Inside the 8086' : 'Your digital workbench'}</h2></div><span className="live-lab-badge"><span aria-hidden="true"/>Interactive lab</span></div>
    <p className="lab-intro-copy">{processor ? 'Follow the data. Watch each operation happen, then try your own inputs.' : 'Flip a switch and follow the signal. Your circuit responds instantly.'}</p>
    <div className={`practical-visual ${processor ? 'processor-theme' : ''}`} data-motion={motion ? 'on' : 'off'}>
      <div className="visual-toolbar"><span><span className="visual-toolbar-dot" aria-hidden="true"/>{processor ? 'PROCESSOR VIEW' : 'LIVE CIRCUIT'}</span><button type="button" className="motion-control" disabled={reducedMotion} aria-pressed={motion} onClick={() => setMotionEnabled(on => !on)}>{reducedMotion ? 'Reduced motion' : motion ? 'Pause motion' : 'Enable motion'}</button></div>
      {processor ? parsed.inputs && !output.Error ? <ProcessorVisual key={visualReset} kind={kind} values={parsed.inputs} output={output} motion={motion}/> : <div className="visual-input-error"><span aria-hidden="true">⌘</span><h3>Ready when you are</h3><p>{output.Error}</p></div>
        : <DigitalCircuitVisual kind={kind} values={values} output={output} history={state.history} onToggle={key => set(key, 1 - values[key])} onClock={clock} motion={motion}/>}
      {clocked && <div className="clock-controls"><button type="button" onClick={clock}>↦ Step clock</button><button type="button" disabled={!motion} aria-pressed={running} onClick={() => setRunning(on => !on)}>{running ? 'Ⅱ Pause clock' : '▶ Run clock'}</button><span>1 pulse / second · {state.history.length ? 'Recent states shown' : 'Start to trace the output'}</span></div>}
    </div>

    <div className="lab-control-heading"><span className="lab-step-index">01</span><div><h3>Make it yours</h3><p>{processor ? 'Hexadecimal inputs · change a value to restart the trace' : 'Change the inputs and compare the output above'}</p></div></div>
    <div className="lab-inputs">{processor ? <>
      {kind === 'registers' && <>{hexInput('segment', 'Segment (hex)')}{hexInput('offset', 'Offset (hex)')}</>}
      {['extrema', 'sort', 'transfer', 'count'].includes(kind) && <label className="wide">Byte array (hex, space separated)<input spellCheck="false" maxLength={400} value={raw.array} onChange={event => setRaw({ ...raw, array: event.target.value })}/></label>}
      {!['registers', 'extrema', 'sort', 'transfer', 'count'].includes(kind) && hexInput('a', kind === 'multiply' && raw.mode === 'DIV' ? 'AX dividend (hex)' : 'Operand A (hex)')}
      {['hex-arithmetic', 'bcd', 'multiply', 'count'].includes(kind) && hexInput('b', kind === 'count' ? 'Target (hex)' : 'Operand B (hex)')}
      {['hex-arithmetic', 'rotate'].includes(kind) && <label>Register width<select value={raw.width} onChange={event => setRaw({ ...raw, width: Number(event.target.value) })}><option value={8}>8 bits</option><option value={16}>16 bits</option></select></label>}
      {['hex-arithmetic', 'bcd', 'multiply', 'sort', 'rotate'].includes(kind) && <label>Operation<select value={raw.mode} onChange={event => setRaw({ ...raw, mode: event.target.value })}>{(kind === 'sort' ? ['ascending', 'descending'] : kind === 'rotate' ? ['SHL', 'SHR', 'ROL', 'ROR', 'RCL', 'RCR'] : kind === 'multiply' ? ['MUL', 'DIV'] : kind === 'bcd' ? ['ADD', 'SUB', 'MUL'] : ['ADD', 'SUB']).map(mode => <option key={mode}>{mode}</option>)}</select></label>}
      {kind === 'rotate' && <label>Carry in<select value={raw.carry} onChange={event => setRaw({ ...raw, carry: Number(event.target.value) })}><option>0</option><option>1</option></select></label>}
    </> : <>
      {!['decoder', 'comparator', 'dac', 'shift-register', 'ripple', 'decade', 'mux'].includes(kind) && <div className="bit-row">{bit('a', kind === 'rs' ? 'Set · S' : kind === 'jk' ? 'Input J' : kind === 'latch' || kind === 'dt-flip' ? `Input ${kind === 'latch' ? 'D' : values.mode}` : ['demux', 'mux-demux'].includes(kind) ? 'Data input' : 'Input A')}{!['demux', 'mux-demux', 'dt-flip'].includes(kind) && bit('b', kind === 'rs' ? 'Reset · R' : kind === 'jk' ? 'Input K' : kind === 'latch' ? 'Enable' : 'Input B')}{['adder', 'subtractor'].includes(kind) && bit('c', kind === 'adder' ? 'Carry in' : 'Borrow in')}</div>}
      {['mux', 'demux', 'mux-demux'].includes(kind) && <label>Channel count<select value={values.channels} onChange={event => set('channels', Number(event.target.value))}><option value={4}>4 channels</option><option value={8}>8 channels</option></select></label>}
      {['decoder', 'comparator', 'dac', 'mux', 'mux-demux', 'shift-register'].includes(kind) && number('word', kind.includes('mux') ? `Data word (D${values.channels - 1}…D0)` : 'Four-bit word (decimal)', kind.includes('mux') ? 2 ** values.channels - 1 : 15)}
      {kind === 'comparator' && number('other', 'Compare with (decimal)', 15)}
      {['mux', 'demux', 'mux-demux'].includes(kind) && number('select', 'Selected channel', values.channels - 1)}
      {kind === 'dac' && number('ref', 'Reference voltage (V)', 15, 0.1)}
      {kind === 'shift-register' && <><label>Mode<select value={values.mode} onChange={event => set('mode', event.target.value)}>{['left', 'right', 'hold', 'load'].map(mode => <option key={mode}>{mode}</option>)}</select></label>{bit('serial', 'Serial in')}</>}
      {kind === 'dt-flip' && <label>Flip-flop type<select value={values.mode} onChange={event => { setRunning(false); set('mode', event.target.value); }}><option>D</option><option>T</option></select></label>}
      {sequential && <div className="register-state">Stored Q<strong>{values.q.toString(2).padStart(['shift-register', 'ripple', 'decade'].includes(kind) ? 4 : 1, '0')}</strong></div>}
    </>}</div>
    <div className="lab-control-heading"><span className="lab-step-index">02</span><div><h3>Read the result</h3><p>{clocked ? 'Next-state predictions update after every clock pulse' : 'Calculated directly from your current inputs'}</p></div></div>
    <div className="lab-outputs" aria-live={running ? 'off' : 'polite'}>{Object.entries(output).map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
    <div className="action-row"><button type="button" className="button" disabled={Boolean(output.Error) || (kind === 'rs' && values.a && values.b)} onClick={record}>＋ Record observation</button><button type="button" className="button button-secondary" onClick={() => { setRunning(false); dispatch({ type: 'reset', kind }); setRaw(processorDefaults(kind)); setVisualReset(value => value + 1); }}>Reset lab</button></div>
    {state.error && <p className="learning-error" role="alert">{state.error}</p>}
    {!!state.logs.length && <div className="observation-list"><h3>Your observations <span className="observation-count">{state.logs.length}</span></h3>{state.logs.map((row, i) => <div className="visual-observation-row" key={i}><span>{String(i + 1).padStart(2, '0')}</span><div><p>{row.output}</p><small>{row.inputs}</small></div></div>)}<p className="small muted">Observations stay in this session. Topic completion and assessment scores are saved to your account.</p></div>}
    <p className="lab-model-note">{processor ? 'Instruction concept model · not a complete 8086 emulator. All numeric inputs are hexadecimal.' : 'Ideal logic model · diagrams show logical behavior, not physical IC pin wiring or propagation delays.'}</p>
  </section>;
}
