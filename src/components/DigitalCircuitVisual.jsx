import { useId, useState } from 'react';
import '../styles/digital-circuit-visual.css';

const bit = (value, index = 0) => (Number(value) >> index) & 1;
const binary = (value, width = 4) => Number(value).toString(2).padStart(width, '0');
const logic = (name, a, b) => ({ AND: a & b, OR: a | b, NOT: 1 - a, NAND: 1 - (a & b), NOR: 1 - (a | b), XOR: a ^ b, XNOR: 1 - (a ^ b) })[name];
const HIGH = 'dcv-high';

function Wire({ d, high, selected = false }) {
  return <path d={d} className={`dcv-wire ${high ? HIGH : ''} ${selected ? 'dcv-selected' : ''}`} />;
}

function Node({ x, y, value, label, side = 'left' }) {
  return <g className={value === 1 ? HIGH : ''}>
    <circle className="dcv-node" cx={x} cy={y} r="12" />
    <text className="dcv-node-value" x={x} y={y + 4} textAnchor="middle">{typeof value === 'number' ? value : '?'}</text>
    {label && <text className="dcv-label" x={x + (side === 'left' ? -20 : 20)} y={y + 4} textAnchor={side === 'left' ? 'end' : 'start'}>{label}</text>}
  </g>;
}

function SvgBoard({ label, description, height = 220, children }) {
  const id = useId();
  return <svg className="dcv-schematic" viewBox={`0 0 360 ${height}`} role="img" aria-labelledby={`${id}-title ${id}-description`}>
    <title id={`${id}-title`}>{label}</title>
    <desc id={`${id}-description`}>{description}</desc>
    {children}
  </svg>;
}

function Caption({ title, children, badge }) {
  return <div className="dcv-caption"><div><h3>{title}</h3><p>{children}</p></div>{badge && <span className="dcv-badge">{badge}</span>}</div>;
}

function BitCells({ value, width = 4, label, prefix = 'Q', next = false }) {
  return <div className={`dcv-bit-group ${next ? 'dcv-bit-group-next' : ''}`}>
    {label && <span className="dcv-group-label">{label}</span>}
    <div className="dcv-binary" style={{ '--dcv-bit-count': width }} aria-label={`${label || prefix}: ${binary(value, width)}`}>
      {Array.from({ length: width }, (_, position) => {
        const index = width - 1 - position;
        return <span className={`dcv-bit ${bit(value, index) ? HIGH : ''}`} key={index}><small>{prefix}{index}</small><strong>{bit(value, index)}</strong></span>;
      })}
    </div>
  </div>;
}

function InputSwitches({ entries, values, onToggle }) {
  return <div className="dcv-switches">{entries.map(([key, name]) => <button key={key} type="button" className={`dcv-switch ${values[key] ? HIGH : ''}`} aria-label={`Toggle ${name}; currently ${values[key]}`} aria-pressed={Boolean(values[key])} onClick={() => onToggle?.(key)}>
    <span className="dcv-switch-dot" /><span>{name}</span><strong>{values[key]}</strong>
  </button>)}</div>;
}

function Led({ label, value }) {
  return <span className={`dcv-led ${value === 1 ? HIGH : ''}`}><i aria-hidden="true" /><span>{label}</span><strong>{typeof value === 'number' ? value : '—'}</strong></span>;
}

function GateSymbol({ name, x = 135, y = 57, width = 80, height = 96, active = false }) {
  const base = name === 'NAND' ? 'AND' : name === 'NOR' ? 'OR' : name === 'XNOR' ? 'XOR' : name;
  const invert = ['NAND', 'NOR', 'XNOR', 'NOT'].includes(name);
  return <g transform={`translate(${x} ${y}) scale(${width / 80} ${height / 96})`} className={`dcv-gate ${active ? HIGH : ''}`}>
    {base === 'AND' ? <path d="M 0 0 H 32 A 48 48 0 0 1 32 96 H 0 Z" /> : base === 'NOT' ? <path d="M 0 5 L 72 48 L 0 91 Z" /> : <>
      <path d="M 0 0 Q 43 0 78 48 Q 43 96 0 96 Q 25 48 0 0 Z" />
      {base === 'XOR' && <path d="M -10 0 Q 15 48 -10 96" className="dcv-gate-extra" />}
    </>}
    {invert && <circle cx={base === 'NOT' ? 78 : 84} cy="48" r="6" />}
  </g>;
}

function TruthTable({ name, a, b }) {
  return <div className="dcv-truth-wrap"><span className="dcv-group-label">Truth table · current inputs highlighted</span><table className="dcv-truth"><thead><tr><th scope="col">A</th>{name !== 'NOT' && <th scope="col">B</th>}<th scope="col">Y</th></tr></thead><tbody>
    {Array.from({ length: name === 'NOT' ? 2 : 4 }, (_, i) => {
      const rowA = name === 'NOT' ? i : (i >> 1), rowB = i & 1;
      const selected = rowA === a && (name === 'NOT' || rowB === b);
      return <tr key={i} className={selected ? 'dcv-current-row' : ''}><td>{rowA}</td>{name !== 'NOT' && <td>{rowB}</td>}<td>{logic(name, rowA, rowB)}{selected && <span className="dcv-row-marker" aria-label="current row">●</span>}</td></tr>;
    })}
  </tbody></table></div>;
}

function Gates({ kind, values, onToggle }) {
  const options = kind === 'universal' ? ['NAND', 'NOR'] : kind === 'exclusive' ? ['XOR', 'XNOR'] : kind === 'basic-universal' ? ['AND', 'OR', 'NOT'] : ['AND', 'OR', 'NOT', 'XOR', 'XNOR'];
  const [chosen, setChosen] = useState(options[0]);
  const name = options.includes(chosen) ? chosen : options[0];
  const a = values.a, b = values.b, y = logic(name, a, b);
  const equation = { AND: 'A · B', OR: 'A + B', NOT: 'A′', NAND: '(A · B)′', NOR: '(A + B)′', XOR: 'A ⊕ B', XNOR: '(A ⊕ B)′' }[name];
  return <>
    <Caption title={kind === 'basic-universal' || kind === 'exclusive' ? 'Build with NAND gates' : 'Follow the logic'} badge={kind === 'exclusive' ? `${name === 'XOR' ? 4 : 5} NAND gates` : `${name} gate`}>Tap an input and watch the output respond.</Caption>
    <div className="dcv-gate-tabs" role="group" aria-label="Gate to visualize">{options.map(option => <button type="button" key={option} className={name === option ? 'is-active' : ''} aria-pressed={name === option} onClick={() => setChosen(option)}>{option}</button>)}</div>
    {kind === 'basic-universal' ? <NandConstruction name={name} a={a} b={b} /> : kind === 'exclusive' ? <ExclusiveNandConstruction name={name} a={a} b={b} /> : <SvgBoard label={`${name} gate circuit`} description={`A is ${a}${name === 'NOT' ? '' : `, B is ${b}`}. ${name} output Y is ${y}. Mint paths carry logic 1; slate paths carry logic 0.`}>
      <text className="dcv-label dcv-annotation" x="28" y="27">INPUT</text><text className="dcv-label dcv-annotation" x="275" y="27">OUTPUT</text>
      {name === 'NOT' ? <><Wire d="M 60 105 H 135" high={a} /><Node x={60} y={105} value={a} label="A" /></> : <>
        <Wire d={`M 60 82 H ${['OR', 'NOR', 'XOR', 'XNOR'].includes(name) ? 144 : 135}`} high={a} />
        <Wire d={`M 60 128 H ${['OR', 'NOR', 'XOR', 'XNOR'].includes(name) ? 144 : 135}`} high={b} />
        <Node x={60} y={82} value={a} label="A" /><Node x={60} y={128} value={b} label="B" />
      </>}
      <GateSymbol name={name} active={y === 1} />
      <Wire d={`M ${['NAND', 'NOR', 'XNOR'].includes(name) ? 225 : name === 'NOT' ? 219 : 215} 105 H 296`} high={y} />
      <Node x={296} y={105} value={y} label="Y" side="right" />
      <text className="dcv-formula" textAnchor="middle" x="180" y="191">Y = {equation} = {y}</text>
    </SvgBoard>}
    <InputSwitches entries={name === 'NOT' ? [['a', 'A']] : [['a', 'A'], ['b', 'B']]} values={values} onToggle={onToggle} />
    <TruthTable name={name} a={a} b={b} />
  </>;
}

function ExclusiveNandConstruction({ name, a, b }) {
  const n = 1 - (a & b), p = 1 - (a & n), r = 1 - (b & n);
  const xor = 1 - (p & r), inverted = name === 'XNOR', result = inverted ? 1 - xor : xor;
  const block = (x, y, width, label, value) => <g className={`dcv-block dcv-nand-stage ${value ? HIGH : ''}`}>
    <rect x={x} y={y} width={width} height="58" rx="12" />
    <text className="dcv-nand-title" x={x + width / 2} y={y + 21} textAnchor="middle">NAND</text>
    <text className="dcv-nand-result" x={x + width / 2} y={y + 44} textAnchor="middle">{label} = {value}</text>
  </g>;
  return <>
    <SvgBoard label={`${name} constructed from ${inverted ? 'five' : 'four'} NAND gates`} description={`A=${a} and B=${b}. Gate 1: N = A NAND B = ${n}. Gate 2: P = A NAND N = ${p}. Gate 3: R = B NAND N = ${r}. Gate 4: X = P NAND R = ${xor}, the XOR result.${inverted ? ` Gate 5 has both inputs tied to X: Y = X NAND X = ${result}, the XNOR result.` : ` Output Y = ${result}.`} All signal values are shown in the gate blocks.`} height={inverted ? 556 : 442}>
      <Wire d="M 60 40 V 96 H 133 M 60 28 H 26 V 220 H 49" high={a} />
      <Wire d="M 300 40 V 115 H 227 M 300 28 H 334 V 220 H 311" high={b} />
      <Wire d="M 180 141 V 165 H 117 V 194 M 180 165 H 243 V 194" high={n} />
      <circle className={`dcv-junction ${n ? HIGH : ''}`} cx="180" cy="165" r="4" />
      <Wire d="M 94 252 V 282 H 153 V 310" high={p} />
      <Wire d="M 266 252 V 282 H 207 V 310" high={r} />
      {inverted ? <>
        <Wire d="M 180 368 V 395 M 153 422 V 395 H 207 V 422" high={xor} />
        <circle className={`dcv-junction ${xor ? HIGH : ''}`} cx="180" cy="395" r="4" />
        <Wire d="M 180 480 V 513" high={result} />
      </> : <Wire d="M 180 368 V 399" high={result} />}
      <Node x={60} y={28} value={a} label="A" side="right" />
      <Node x={300} y={28} value={b} label="B" />
      {block(133, 83, 94, 'N', n)}
      {block(49, 194, 90, 'P', p)}
      {block(221, 194, 90, 'R', r)}
      {block(133, 310, 94, 'X', xor)}
      {inverted && block(133, 422, 94, 'Y', result)}
      <text className="dcv-label" x="249" y="345">XOR</text>
      {inverted && <text className="dcv-label" x="249" y="458">XNOR</text>}
      <Node x={180} y={inverted ? 513 : 399} value={result} label="Y" side="right" />
      <text className="dcv-label" textAnchor="middle" x="180" y={inverted ? 544 : 430}>Y = {inverted ? '(A ⊕ B)′' : 'A ⊕ B'} = {result}</text>
    </SvgBoard>
    <p className="dcv-footnote">N = A NAND B · P = A NAND N · R = B NAND N. The fourth NAND combines P and R to produce XOR.{inverted ? ' Tying both inputs of a fifth NAND to X inverts it to XNOR.' : ''}</p>
  </>;
}

function NandConstruction({ name, a, b }) {
  const y = logic(name, a, b);
  const block = (x, yPos, value, label = 'NAND') => <g className={`dcv-block ${value ? HIGH : ''}`}><rect x={x} y={yPos} width="74" height="48" rx="11" /><text x={x + 37} y={yPos + 29} textAnchor="middle">{label}</text></g>;
  return <SvgBoard label={`${name} using only NAND gates`} description={name === 'NOT' ? `Tie both NAND inputs to A, ${a}; output is ${y}.` : name === 'AND' ? `NAND A and B, then invert that result with a second NAND gate; output is ${y}.` : `Invert A and B using two NAND gates with tied inputs, then NAND their outputs; result is ${y}.`} height={230}>
    {name === 'OR' ? <>
      <Wire d="M 36 65 H 56 M 56 55 V 75 M 56 55 H 78 M 56 75 H 78" high={a} />
      <Wire d="M 36 155 H 56 M 56 145 V 165 M 56 145 H 78 M 56 165 H 78" high={b} />
      <Wire d="M 152 65 H 181 V 100 H 208" high={!a} /><Wire d="M 152 155 H 181 V 120 H 208" high={!b} />
      <Wire d="M 282 110 H 325" high={y} />
      {block(78, 41, !a)}{block(78, 131, !b)}{block(208, 86, y)}
      <Node x={36} y={65} value={a} /><Node x={36} y={155} value={b} /><Node x={325} y={110} value={y} />
      <text className="dcv-label" x="36" y="40" textAnchor="middle">A</text><text className="dcv-label" x="36" y="190" textAnchor="middle">B</text>
      <text className="dcv-label" x="168" y="53">A′</text><text className="dcv-label" x="168" y="178">B′</text>
    </> : name === 'AND' ? <>
      <Wire d="M 34 127 H 60 V 107 H 79" high={b} />
      <Wire d="M 34 87 H 79" high={a} />
      <Wire d="M 153 97 H 185 M 185 87 V 107 M 185 87 H 210 M 185 107 H 210" high={!(a & b)} /><Wire d="M 284 97 H 326" high={y} />
      {block(79, 73, !(a & b))}{block(210, 73, y)}
      <Node x={34} y={87} value={a} /><Node x={34} y={127} value={b} /><Node x={326} y={97} value={y} />
      <text className="dcv-label" x="34" y="60" textAnchor="middle">A</text><text className="dcv-label" x="34" y="160" textAnchor="middle">B</text><text className="dcv-label" x="185" y="143" textAnchor="middle">(AB)′</text>
    </> : <>
      <Wire d="M 60 105 H 103 M 103 95 V 115 M 103 95 H 142 M 103 115 H 142" high={a} /><Wire d="M 216 105 H 300" high={y} />
      {block(142, 81, y)}<Node x={60} y={105} value={a} label="A" /><Node x={300} y={105} value={y} label="Y" side="right" />
      <text className="dcv-label" x="180" y="160" textAnchor="middle">Both inputs tied to A</text>
    </>}
    <text className="dcv-formula" x="180" y="215" textAnchor="middle">{name === 'AND' ? 'Y = (A NAND B) NAND (A NAND B)' : name === 'OR' ? 'Y = (A NAND A) NAND (B NAND B)' : 'Y = A NAND A = A′'}</text>
  </SvgBoard>;
}

function Equivalence({ kind, values, onToggle }) {
  const { a, b } = values;
  const pairs = kind === 'demorgan' ? [
    { left: '(A · B)′', right: 'A′ + B′', value: 1 - (a & b), leftTerms: `${a} AND ${b}, then NOT`, rightTerms: `${1 - a} OR ${1 - b}` },
    { left: '(A + B)′', right: 'A′ · B′', value: 1 - (a | b), leftTerms: `${a} OR ${b}, then NOT`, rightTerms: `${1 - a} AND ${1 - b}` },
  ] : [{ left: 'A′B + AB′', right: '(A+B)(A′+B′)', value: a ^ b, leftTerms: `${(1 - a) & b} OR ${a & (1 - b)}`, rightTerms: `${a | b} AND ${(1 - a) | (1 - b)}` }];
  return <>
    <Caption title={kind === 'demorgan' ? 'Two paths. Equal outputs.' : 'One function, two forms'}>Change A and B to compare each expression.</Caption>
    <InputSwitches entries={ [['a', 'A'], ['b', 'B']] } values={values} onToggle={onToggle} />
    <div className="dcv-equivalences">{pairs.map((pair, i) => <div className="dcv-equivalence" key={pair.left}>
      <div className="dcv-expression"><span>{kind === 'sop-pos' ? 'SUM OF PRODUCTS' : `THEOREM ${i + 1} · LEFT`}</span><strong>{pair.left}</strong><small>{pair.leftTerms}</small><Led label="Y" value={pair.value} /></div>
      <span className="dcv-equals" aria-label="equals">=</span>
      <div className="dcv-expression"><span>{kind === 'sop-pos' ? 'PRODUCT OF SUMS' : `THEOREM ${i + 1} · RIGHT`}</span><strong>{pair.right}</strong><small>{pair.rightTerms}</small><Led label="Y" value={pair.value} /></div>
    </div>)}</div>
    <p className="dcv-footnote">The matching indicators show logical equivalence for the selected inputs. A′ means NOT A.</p>
  </>;
}

function Arithmetic({ kind, values, output, onToggle }) {
  const subtract = kind === 'subtractor';
  const sum = output[subtract ? 'Full difference' : 'Full sum'];
  const carry = output[subtract ? 'Full borrow' : 'Full carry'];
  const halfSum = output[subtract ? 'Half difference' : 'Half sum'];
  const halfCarry = output[subtract ? 'Half borrow' : 'Half carry'];
  const { a, b, c } = values;
  return <>
    <Caption title={subtract ? 'Binary subtraction, illuminated' : 'See every bit add up'} badge="1-bit circuit">Toggle the inputs to follow the result and {subtract ? 'borrow' : 'carry'}.</Caption>
    <SvgBoard label={`Full ${kind} signal diagram`} description={`A=${a}, B=${b}, ${subtract ? 'borrow' : 'carry'} in=${c}. ${subtract ? 'Difference' : 'Sum'}=${sum}; ${subtract ? 'borrow' : 'carry'} out=${carry}.`} height={234}>
      {[['A', a, 60], ['B', b, 108], [subtract ? 'Bin' : 'Cin', c, 156]].map(([label, value, y]) => <g key={label}><Wire d={`M 66 ${y} H 130`} high={value} /><Node x={66} y={y} value={value} label={label} /></g>)}
      <g className="dcv-block"><rect x="130" y="36" width="113" height="145" rx="18" /><text x="186.5" y="91" textAnchor="middle">FULL</text><text x="186.5" y="115" textAnchor="middle">{subtract ? 'SUBTRACTOR' : 'ADDER'}</text><text className="dcv-label" x="186.5" y="144" textAnchor="middle">1 bit</text></g>
      <Wire d="M 243 76 H 289" high={sum} /><Node x={289} y={76} value={sum} label={subtract ? 'Diff' : 'Sum'} side="right" />
      <Wire d="M 243 140 H 289" high={carry} /><Node x={289} y={140} value={carry} label={subtract ? 'Bout' : 'Cout'} side="right" />
      <text className="dcv-formula" x="180" y="215" textAnchor="middle">{subtract ? `${a} − ${b} − ${c} = ${sum} − 2 × ${carry}` : `${a} + ${b} + ${c} = ${carry}${sum}₂`}</text>
    </SvgBoard>
    <InputSwitches entries={ [['a', 'A'], ['b', 'B'], ['c', subtract ? 'Borrow in' : 'Carry in']] } values={values} onToggle={onToggle} />
    <div className="dcv-result-strip"><span>Half {kind}<small>A and B only</small></span><Led label={subtract ? 'Diff' : 'Sum'} value={halfSum} /><Led label={subtract ? 'Borrow' : 'Carry'} value={halfCarry} /></div>
  </>;
}

const segmentShapes = {
  a: '244,42 254,32 298,32 308,42 298,52 254,52',
  b: '310,45 320,55 320,100 310,110 300,100 300,55',
  c: '310,116 320,126 320,171 310,181 300,171 300,126',
  d: '244,184 254,174 298,174 308,184 298,194 254,194',
  e: '242,116 252,126 252,171 242,181 232,171 232,126',
  f: '242,45 252,55 252,100 242,110 232,100 232,55',
  g: '244,113 254,103 298,103 308,113 298,123 254,123',
};

function Decoder({ values, output }) {
  const valid = values.word <= 9;
  const pattern = valid ? output['Segments a–g (1 = lit)'] : '0000000';
  return <>
    <Caption title="Bring a digit to life" badge="BCD → 7 segment">Each bright segment is a decoded logic 1.</Caption>
    <BitCells value={values.word} label="BCD input · 8, 4, 2, 1" prefix="D" />
    <SvgBoard height={234} label="BCD to seven-segment display" description={valid ? `BCD ${binary(values.word)} displays digit ${values.word}. Segments a through g are ${pattern.split('').join(', ')}.` : `${binary(values.word)} is invalid BCD. No defined decimal digit is displayed.`}>
      {[3, 2, 1, 0].map((index, row) => <g key={index}><Wire d={`M 47 ${57 + row * 36} H 102`} high={bit(values.word, index)} /><Node x={47} y={57 + row * 36} value={bit(values.word, index)} /><text className="dcv-label" x="22" y={61 + row * 36}>D{index}</text></g>)}
      <g className="dcv-block"><rect x="102" y="35" width="94" height="152" rx="15" /><text x="149" y="92" textAnchor="middle">BCD</text><text x="149" y="117" textAnchor="middle">DECODER</text><text className="dcv-label" x="149" y="147" textAnchor="middle">4 → 7</text></g>
      <path className="dcv-bus" d="M 196 113 H 222" /><text className="dcv-label" x="208" y="99" textAnchor="middle">7</text>
      {Object.entries(segmentShapes).map(([name, points], i) => <polygon key={name} points={points} className={`dcv-segment ${pattern[i] === '1' ? HIGH : ''}`} />)}
      <text className={`dcv-label ${valid ? '' : 'dcv-warning-text'}`} x="276" y="222" textAnchor="middle">{valid ? `DECIMAL ${values.word}` : 'INVALID BCD'}</text>
    </SvgBoard>
    <div className="dcv-segment-legend">{Object.keys(segmentShapes).map((name, i) => <Led key={name} label={name} value={valid ? Number(pattern[i]) : undefined} />)}</div>
    {!valid && <p className="dcv-footnote">Codes 10–15 are outside decimal BCD; their segment outputs are undefined.</p>}
  </>;
}

function Comparator({ values, output }) {
  return <>
    <Caption title="Compare two binary words" badge="4-bit comparator">Only one comparison output is high at a time.</Caption>
    <div className="dcv-word-pair"><BitCells value={values.word} label={`A · decimal ${values.word}`} prefix="A" /><BitCells value={values.other} label={`B · decimal ${values.other}`} prefix="B" /></div>
    <SvgBoard label="Magnitude comparator" description={`${values.word} is ${values.word > values.other ? 'greater than' : values.word < values.other ? 'less than' : 'equal to'} ${values.other}.`} height={200}>
      <text className="dcv-formula" x="40" y="74" textAnchor="middle">A</text><text className="dcv-label" x="40" y="97" textAnchor="middle">{values.word}</text><text className="dcv-formula" x="40" y="134" textAnchor="middle">B</text><text className="dcv-label" x="40" y="157" textAnchor="middle">{values.other}</text>
      <path className="dcv-bus" d="M 64 75 H 107 M 64 135 H 107" />
      <g className="dcv-block"><rect x="107" y="39" width="115" height="131" rx="18" /><text className="dcv-big-text" x="164" y="109" textAnchor="middle">{values.word > values.other ? '>' : values.word < values.other ? '<' : '='}</text><text className="dcv-label" x="164" y="146" textAnchor="middle">A versus B</text></g>
      {['A > B', 'A = B', 'A < B'].map((label, i) => <g key={label}><Wire d={`M 222 ${57 + i * 47} H 271`} high={output[label]} /><Node x={271} y={57 + i * 47} value={output[label]} label={label} side="right" /></g>)}
    </SvgBoard>
  </>;
}

function RoutingDiagram({ values, demux = false, channelCount }) {
  const { word, select, a } = values;
  const top = 47, gap = channelCount === 4 ? 46 : 28, height = top + (channelCount - 1) * gap + 69;
  const mid = top + (channelCount - 1) * gap / 2;
  const selectedValue = demux ? a : bit(word, select);
  return <SvgBoard height={height} label={demux ? `${channelCount}-way demultiplexer` : `${channelCount}-input multiplexer`} description={demux ? `Data ${a} is routed to output Y${select}. All other outputs are zero.` : `Select ${select} connects input D${select}, value ${selectedValue}, to Y. Other input paths are not selected.`}>
    <text className="dcv-label dcv-annotation" x="33" y="22">{demux ? 'DATA IN' : 'DATA INPUTS'}</text><text className="dcv-label dcv-annotation" x="249" y="22">{demux ? 'OUTPUTS' : 'DATA OUT'}</text>
    <path className="dcv-router" d={demux ? `M 137 ${top + 12} L 213 ${top - 15} V ${top + (channelCount - 1) * gap + 15} L 137 ${top + (channelCount - 1) * gap - 12} Z` : `M 137 ${top - 15} L 213 ${top + 12} V ${top + (channelCount - 1) * gap - 12} L 137 ${top + (channelCount - 1) * gap + 15} Z`} />
    {Array.from({ length: channelCount }, (_, i) => {
      const y = top + i * gap, selected = i === select, value = demux ? (selected ? a : 0) : bit(word, i);
      return <g key={i}>
        <Wire d={demux ? `M 213 ${y} H 292` : `M 67 ${y} H 137`} high={value} selected={selected} />
        {selected && <Wire d={demux ? `M 137 ${mid} L 213 ${y}` : `M 137 ${y} L 213 ${mid}`} high={selectedValue} selected />}
        <Node x={demux ? 292 : 67} y={y} value={value} label={`${demux ? 'Y' : 'D'}${i}`} side={demux ? 'right' : 'left'} />
        {selected && <circle className="dcv-select-marker" cx={demux ? 231 : 119} cy={y} r="4" />}
      </g>;
    })}
    <Wire d={demux ? `M 67 ${mid} H 137` : `M 213 ${mid} H 292`} high={selectedValue} selected />
    <Node x={demux ? 67 : 292} y={mid} value={selectedValue} label={demux ? 'Data' : 'Y'} side={demux ? 'left' : 'right'} />
    <text className="dcv-label" x="176" y={height - 28} textAnchor="middle">SELECT {binary(select, channelCount === 4 ? 2 : 3)}₂ → {demux ? 'Y' : 'D'}{select}</text>
  </SvgBoard>;
}

function Routing({ kind, values, onToggle }) {
  const channelCount = values.channels === 4 ? 4 : 8;
  return <>
    <Caption title={kind === 'mux' ? 'Choose a path for your data' : kind === 'demux' ? 'Send one bit to one channel' : 'Explore both directions'} badge={`${channelCount} channels`}>The amber marker identifies the selected channel.</Caption>
    {kind !== 'demux' && <><span className="dcv-group-label">Multiplexer · many inputs → one output</span><RoutingDiagram values={values} channelCount={channelCount} /></>}
    {kind !== 'mux' && <><span className="dcv-group-label">Demultiplexer · one input → many outputs</span><RoutingDiagram values={values} demux channelCount={channelCount} /><InputSwitches entries={ [['a', 'Data in']] } values={values} onToggle={onToggle} /></>}
    <p className="dcv-footnote">Mint means logic 1. Selection is shown even when the chosen bit is 0.</p>
  </>;
}

function Waveform({ history, values, width = 1, label = 'Q' }) {
  const recent = history.slice(-7);
  const samples = recent.length ? [recent[0].before.q, ...recent.map(entry => entry.after.q)] : [values.q];
  const gap = 272 / Math.max(samples.length, 2);
  const traces = Array.from({ length: width }, (_, row) => {
    const index = width - 1 - row, baseline = 32 + row * 42;
    let d = '';
    samples.forEach((value, i) => {
      const y = baseline + (bit(value, index) ? 0 : 19), x = 53 + i * gap;
      d += i === 0 ? `M ${x} ${y}` : ` V ${y}`;
      d += ` H ${x + gap}`;
    });
    return <g key={index}><text className="dcv-label" x="35" y={baseline + 13} textAnchor="end">{label}{width > 1 ? index : ''}</text><path className="dcv-trace-baseline" d={`M 53 ${baseline + 19} H 325`} /><path className="dcv-wave-trace" d={d} />{samples.map((value, i) => <circle key={i} className={bit(value, index) ? 'dcv-sample-high' : 'dcv-sample-low'} cx={53 + (i + 0.5) * gap} cy={baseline + (bit(value, index) ? 0 : 19)} r="3" />)}</g>;
  });
  return <div className="dcv-history"><span className="dcv-group-label">Recorded state trace <small>high = 1 · low = 0</small></span><SvgBoard label="Stored output history" description={`Most recent applied ${label} states: ${samples.map(value => binary(value, width)).join(', ')}. Positions represent actions, not elapsed time.`} height={width * 42 + 41}>
    {samples.map((_, i) => <g key={i}><path className="dcv-time-grid" d={`M ${53 + i * gap} 18 V ${width * 42 + 16}`} /><text className="dcv-tick" x={53 + (i + 0.5) * gap} y={width * 42 + 32} textAnchor="middle">{i === 0 ? 'prior' : i}</text></g>)}{traces}
  </SvgBoard><p className="dcv-footnote">{recent.length ? 'Each step is an input change or clock pulse; spacing does not represent elapsed time.' : 'Change a latch input or apply a clock pulse to build your trace.'}</p></div>;
}

function Sequential({ kind, values, output, history, onToggle, onClock }) {
  const { a, b, q, mode } = values;
  const clocked = ['jk', 'dt-flip'].includes(kind);
  const name = kind === 'rs' ? 'SR latch' : kind === 'jk' ? 'JK flip-flop' : kind === 'dt-flip' ? `${mode === 'T' ? 'T' : 'D'} flip-flop` : 'D latch';
  const next = kind === 'jk' ? output['Q after clock'] : kind === 'dt-flip' ? output[mode === 'T' ? 'T: Q after clock' : 'D: Q after clock'] : output.Q;
  const valid = typeof next === 'number';
  const first = kind === 'rs' ? 'S' : kind === 'jk' ? 'J' : kind === 'dt-flip' && mode === 'T' ? 'T' : 'D';
  const second = kind === 'rs' ? 'R' : kind === 'jk' ? 'K' : 'EN';
  const state = !valid ? 'Forbidden input' : !clocked ? kind === 'latch' ? b ? 'Enabled · Q follows D' : 'Disabled · Q holds' : a ? 'Set · Q = 1' : b ? 'Reset · Q = 0' : 'Hold previous state' : next === q ? 'Hold state' : next === 1 ? 'Set output' : 'Reset output';
  return <>
    <Caption title="A circuit that remembers" badge={name}>{clocked ? 'Inputs determine the next state. Apply a pulse to update Q.' : kind === 'latch' ? 'Q follows D while Enable is 1. Disable it to hold the last bit.' : 'Set or reset Q instantly. With both inputs low, Q holds its state.'}</Caption>
    <SvgBoard label={`${name} state diagram`} description={`${first}=${a}${kind === 'dt-flip' ? '' : `, ${second}=${b}`}. ${valid ? `Stored Q=${q}${clocked ? `; next Q=${next}` : ''}` : `S=R=1 is forbidden; the last valid stored Q was ${q} and no valid output is shown`}.`} height={230}>
      <Wire d="M 62 69 H 128" high={a} /><Node x={62} y={69} value={a} label={first} />
      {kind !== 'dt-flip' && <><Wire d="M 62 124 H 128" high={b} /><Node x={62} y={124} value={b} label={second} /></>}
      <g className={`dcv-block ${valid && q ? HIGH : ''}`}><rect x="128" y="36" width="111" height="139" rx="18" /><text x="183" y="79" textAnchor="middle">{valid ? 'STORED Q' : 'INVALID'}</text><text className="dcv-big-text" x="183" y="127" textAnchor="middle">{valid ? q : '?'}</text>{clocked && <path className="dcv-clock-symbol" d="M 145 175 L 154 164 L 163 175" />}</g>
      <Wire d="M 239 102 H 294" high={valid && q} /><Node x={294} y={102} value={valid ? q : undefined} label="Q" side="right" />
      <text className="dcv-label" x="183" y="208" textAnchor="middle">{name.toUpperCase()}</text>
    </SvgBoard>
    <InputSwitches entries={kind === 'dt-flip' ? [['a', first]] : [['a', first], ['b', second]]} values={values} onToggle={onToggle} />
    <div className={`dcv-state-preview ${!valid ? 'dcv-state-invalid' : ''}`}><span><small>{state}</small><strong>{valid ? clocked ? `Q ${q} → ${next}` : `Q = ${q}` : 'S = R = 1'}</strong></span>{clocked && <button type="button" className="dcv-apply" onClick={onClock} disabled={!valid}>↑ Clock pulse<span aria-hidden="true">→</span></button>}</div>
    {!valid && <p className="dcv-footnote">Choose a valid S/R combination. The trace retains the last valid stored state while this forbidden input is selected.</p>}
    <Waveform history={history} values={values} />
  </>;
}

function Registers({ kind, values, output, history, onToggle, onClock }) {
  const shift = kind === 'shift-register', next = shift ? parseInt(output['Next register'], 2) : output['Next count'];
  const { q, mode, serial } = values;
  const max = kind === 'decade' ? 10 : 16;
  const direction = mode === 'right' ? '→' : mode === 'left' ? '←' : mode === 'hold' ? '•' : '↓';
  return <>
    <Caption title={shift ? 'Move bits through memory' : 'Watch the count advance'} badge={shift ? '4-bit register' : kind === 'decade' ? 'MOD 10' : 'MOD 16'}>{shift ? 'Preview the next word, then apply one clock pulse.' : 'Each pulse adds one. The count wraps back to zero.'}</Caption>
    <BitCells value={q} label={`Stored word · decimal ${q}`} />
    <div className={`dcv-register-flow ${shift ? '' : 'dcv-register-count-flow'}`} aria-label={shift ? `${mode} mode` : 'one count per pulse'}>{shift ? Array.from({ length: 4 }, (_, i) => <span key={i}>{direction}</span>) : <span>↓ +1 count per clock pulse</span>}</div>
    <BitCells value={next} label={`After next pulse · decimal ${next}`} next />
    {shift ? <div className="dcv-shift-detail"><span className="dcv-mode-badge">{mode.toUpperCase()}</span>{['left', 'right'].includes(mode) ? <><span>Serial {serial} enters Q{mode === 'left' ? '0' : '3'}; Q{mode === 'left' ? '3' : '0'} shifts out.</span><InputSwitches entries={ [['serial', 'Serial in']] } values={values} onToggle={onToggle} /></> : <span>{mode === 'hold' ? 'All four stored bits remain unchanged.' : `Load ${binary(values.word)} from the parallel input.`}</span>}</div> : <div className="dcv-count-track" aria-label={`Count ${q} of ${max - 1}`}>{Array.from({ length: max }, (_, i) => <span className={i === q ? 'is-active' : ''} key={i}>{i}</span>)}</div>}
    <div className="dcv-state-preview"><span><small>{shift ? 'One step at a time' : q === max - 1 ? 'Next pulse wraps to 0' : `Count range 0–${max - 1}`}</small><strong>{binary(q)} → {binary(next)}</strong></span><button type="button" className="dcv-apply" onClick={onClock}>↑ Clock pulse<span aria-hidden="true">→</span></button></div>
    <Waveform history={history} values={values} width={4} />
  </>;
}

function Dac({ values, output }) {
  const { word, ref } = values;
  return <>
    <Caption title="Turn digital bits into voltage" badge="4-bit DAC">Explore the weighted contribution of every bit.</Caption>
    <BitCells value={word} label={`Digital input · decimal ${word}`} prefix="D" />
    <SvgBoard label="Ideal inverting digital to analog converter" description={`Input ${binary(word)} with reference ${ref} volts gives ${output['Output voltage']}. Bit weights from D3 to D0 are one half, one quarter, one eighth and one sixteenth of the reference.`} height={253}>
      {[3, 2, 1, 0].map((index, row) => <g key={index}>
        <Node x={39} y={43 + row * 45} value={bit(word, index)} /><text className="dcv-label" x="17" y={47 + row * 45}>D{index}</text>
        <Wire d={`M 51 ${43 + row * 45} H 74 M 132 ${43 + row * 45} H 156`} high={bit(word, index)} />
        <g className={`dcv-weight ${bit(word, index) ? HIGH : ''}`}><rect x="74" y={28 + row * 45} width="58" height="30" rx="7" /><text x="103" y={48 + row * 45} textAnchor="middle">1/{2 ** (4 - index)}</text></g>
        <Wire d={`M 156 ${43 + row * 45} L 180 110`} high={bit(word, index)} />
      </g>)}
      <Wire d="M 180 110 H 192" high={word > 0} /><path className="dcv-amplifier" d="M 192 68 L 257 110 L 192 152 Z" /><text className="dcv-formula" x="214" y="118" textAnchor="middle">−Σ</text><Wire d="M 257 110 H 313" high={word > 0 && ref > 0} /><circle className={`dcv-node ${word > 0 && ref > 0 ? HIGH : ''}`} cx="313" cy="110" r="8" />
      <text className="dcv-label" x="281" y="83" textAnchor="middle">Vout</text><text className="dcv-label" x="180" y="221" textAnchor="middle">Vout = −Vref × code / 16</text>
      <text className="dcv-label dcv-annotation" x="180" y="244" textAnchor="middle">WEIGHTED-BIT CONCEPT DIAGRAM</text>
    </SvgBoard>
    <div className="dcv-voltage"><span>Analog output<strong>{output['Output voltage']}</strong></span><span>Resolution<strong>{output['Step size']}</strong></span></div>
    <div className="dcv-gauge"><div role="meter" aria-label="Output voltage magnitude as fraction of reference" aria-valuemin={0} aria-valuemax={100} aria-valuenow={ref > 0 ? word / 16 * 100 : 0} className="dcv-gauge-track"><span style={{ width: `${ref > 0 ? word / 16 * 100 : 0}%` }} /></div><div className="dcv-gauge-labels"><span>0 V</span><span>−Vref ({Number(-ref)} V)</span></div></div>
    <p className="dcv-footnote">Ideal inverting transfer: the largest 4-bit code gives −15/16 × Vref. This diagram shows bit weights, not physical resistor wiring.</p>
  </>;
}

export default function DigitalCircuitVisual({ kind, values, output, history = [], onToggle, onClock }) {
  const props = { kind, values, output, history, onToggle, onClock };
  let content;
  if (['gates', 'universal', 'basic-universal', 'exclusive'].includes(kind)) content = <Gates {...props} />;
  else if (['demorgan', 'sop-pos'].includes(kind)) content = <Equivalence {...props} />;
  else if (['adder', 'subtractor'].includes(kind)) content = <Arithmetic {...props} />;
  else if (kind === 'decoder') content = <Decoder {...props} />;
  else if (kind === 'comparator') content = <Comparator {...props} />;
  else if (['mux', 'demux', 'mux-demux'].includes(kind)) content = <Routing {...props} />;
  else if (['rs', 'jk', 'dt-flip', 'latch'].includes(kind)) content = <Sequential {...props} />;
  else if (['shift-register', 'ripple', 'decade'].includes(kind)) content = <Registers {...props} />;
  else if (kind === 'dac') content = <Dac {...props} />;
  else return null;
  return <div className="digital-circuit-visual">{content}</div>;
}
