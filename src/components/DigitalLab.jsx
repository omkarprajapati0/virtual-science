import {useState} from 'react';
import {digitalOutput,processorOutput} from '../../shared/digitalLab.js';
const processorKinds=['registers','hex-arithmetic','bcd','multiply','extrema','sort','transfer','count','rotate'];
export default function DigitalLab({practical}){
 const {kind}=practical;
 const [v,setV]=useState({a:0,b:0,c:0,word:5,other:3,select:0,q:0,mode:'left',serial:0,ref:5});
 const [raw,setRaw]=useState({a:'12',b:'03',segment:'1000',offset:'0020',array:'0A 02 FF 02',mode:kind==='rotate'?'SHL':kind==='multiply'?'MUL':kind==='sort'?'ascending':'ADD',width:8,carry:0});
 const [logs,setLogs]=useState([]);const [error,setError]=useState('');
 const processor=processorKinds.includes(kind);
 const set=(k,value)=>setV(x=>({...x,[k]:value}));
 let output={};
 try{if(processor){const parse=(s,max)=>{if(!/^[0-9a-f]+$/i.test(s))throw new Error('Enter hexadecimal values without an h suffix.');const n=parseInt(s,16);if(n>max)throw new Error(`Value exceeds ${max.toString(16).toUpperCase()}h.`);return n;};output=processorOutput(kind,{...raw,a:parse(raw.a,kind==='multiply'&&raw.mode==='DIV'?65535:kind==='bcd'||kind==='multiply'?255:2**raw.width-1),b:parse(raw.b,kind==='bcd'||kind==='multiply'?255:2**raw.width-1),segment:parse(raw.segment,65535),offset:parse(raw.offset,65535),array:raw.array.trim().split(/[\s,]+/).map(s=>parse(s,255))});}else output=digitalOutput(kind,v);}catch(e){output={Error:e.message};}
 const bit=(key,label)=><button type="button" className={`bit-switch ${v[key]?'on':''}`} aria-pressed={!!v[key]} onClick={()=>set(key,1-v[key])}>{label}<strong>{v[key]}</strong></button>;
 const number=(key,label,max)=><label>{label}<input type="number" min="0" max={max} value={v[key]} onChange={e=>set(key,Math.max(0,Math.min(max,Number(e.target.value))))}/></label>;
 const sequential=['rs','jk','dt-flip','latch','shift-register','ripple','decade'].includes(kind);
 function record(){if(output.Error){setError(output.Error);return;}setError('');setLogs(l=>[...l.slice(-19),{inputs:processor?JSON.stringify(raw):JSON.stringify(v),output:Object.entries(output).map(([k,val])=>`${k}: ${val}`).join(' · ')}]);}
 function clock(){const next=kind==='jk'?output['Q after clock']:kind==='dt-flip'?(v.mode==='T'?output['T: Q after clock']:output['D: Q after clock']):kind==='shift-register'?parseInt(output['Next register'],2):kind==='ripple'||kind==='decade'?output['Next count']:output.Q;if(typeof next==='number')set('q',next);record();}
 return <section className="learning-card lab-playground"><div className="section-line"><div><p className="eyebrow">TRY IT YOURSELF</p><h2>{processor?'8086 concept explorer':'Digital workbench'}</h2></div><span className="badge">Interactive</span></div><p className="muted">{processor?'A focused instruction model, not a full assembler. All numeric inputs are hexadecimal.':'Ideal logic model. Physical pin wiring, timing and electrical behavior are not simulated.'}</p>
 <div className="lab-inputs">{processor?<>
 {['registers'].includes(kind)?['segment','offset'].map(k=><label key={k}>{k} (hex)<input value={raw[k]} onChange={e=>setRaw({...raw,[k]:e.target.value})}/></label>):null}
 {['extrema','sort','transfer','count'].includes(kind)?<label className="wide">Byte array (hex, space separated)<input maxLength={400} value={raw.array} onChange={e=>setRaw({...raw,array:e.target.value})}/></label>:null}
 {!['registers','extrema','sort','transfer','count'].includes(kind)&&<label>{kind==='multiply'&&raw.mode==='DIV'?'AX dividend':'Operand A'} (hex)<input value={raw.a} onChange={e=>setRaw({...raw,a:e.target.value})}/></label>}
 {['hex-arithmetic','bcd','multiply','count'].includes(kind)&&<label>{kind==='count'?'Target':'Operand B'} (hex)<input value={raw.b} onChange={e=>setRaw({...raw,b:e.target.value})}/></label>}
 {['hex-arithmetic','rotate'].includes(kind)&&<label>Register width<select value={raw.width} onChange={e=>setRaw({...raw,width:Number(e.target.value)})}><option value={8}>8 bits</option><option value={16}>16 bits</option></select></label>}
 {['hex-arithmetic','bcd','multiply','sort','rotate'].includes(kind)&&<label>Operation<select value={raw.mode} onChange={e=>setRaw({...raw,mode:e.target.value})}>{(kind==='sort'?['ascending','descending']:kind==='rotate'?['SHL','SHR','ROL','ROR','RCL','RCR']:kind==='multiply'?['MUL','DIV']:kind==='bcd'?['ADD','SUB','MUL']:['ADD','SUB']).map(m=><option key={m}>{m}</option>)}</select></label>}
 {kind==='rotate'&&<label>Carry in<select value={raw.carry} onChange={e=>setRaw({...raw,carry:Number(e.target.value)})}><option>0</option><option>1</option></select></label>}
 </>:<>
 {!['decoder','comparator','dac','shift-register','ripple','decade','mux'].includes(kind)&&<div className="bit-row">{bit('a',kind==='rs'?'Set':kind==='jk'?'J':kind==='latch'||kind==='dt-flip'?'D / T':'A / Data')}{!['demux','mux-demux','dt-flip'].includes(kind)&&bit('b',kind==='rs'?'Reset':kind==='jk'?'K':kind==='latch'?'Enable':'B')}{['adder','subtractor'].includes(kind)&&bit('c','Carry / Borrow in')}</div>}
 {['decoder','comparator','dac','mux','mux-demux','shift-register'].includes(kind)&&number('word',kind.includes('mux')?'Data word (D7…D0)':'Four-bit word',kind.includes('mux')?255:15)}
 {kind==='comparator'&&number('other','Compare with',15)}
 {['mux','demux','mux-demux'].includes(kind)&&number('select','Select channel (0–3: 4-way; 0–7: 8-way)',7)}
 {kind==='dac'&&number('ref','Reference voltage (V)',15)}
 {kind==='shift-register'&&<><label>Mode<select value={v.mode} onChange={e=>set('mode',e.target.value)}>{['left','right','hold','load'].map(m=><option key={m}>{m}</option>)}</select></label>{bit('serial','Serial in')}</>}
 {kind==='dt-flip'&&<label>Clock model<select value={v.mode==='T'?'T':'D'} onChange={e=>set('mode',e.target.value)}><option>D</option><option>T</option></select></label>}
 {sequential&&<div className="register-state">Stored Q <strong>{v.q.toString(2).padStart(['shift-register','ripple','decade'].includes(kind)?4:1,'0')}</strong></div>}
 </>}</div>
 <div className="lab-outputs" aria-live="polite">{Object.entries(output).map(([k,value])=><div key={k}><span>{k}</span><strong>{value}</strong></div>)}</div>
 <div className="action-row"><button className="button" onClick={sequential?clock:record}>{sequential?'Apply / clock & record':'Record observation'}</button><button className="button button-secondary" onClick={()=>{set('q',0);setLogs([]);setError('');}}>Reset observations</button></div>{error&&<p role="alert">{error}</p>}
 {!!logs.length&&<div className="observation-list"><h3>Your observations</h3>{logs.map((l,i)=><p key={i}><strong>{i+1}.</strong> {l.output}</p>)}<p className="small muted">Observation notes are for this session. Topic completion and assessment results are saved to your account.</p></div>}
 </section>;
}
