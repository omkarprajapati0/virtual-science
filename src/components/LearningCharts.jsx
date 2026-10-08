export function ProgressRing({value,label,color='#397660',detail}){
 const amount=value??0;
 return <div className="progress-ring-card"><div className="progress-ring" role="img" aria-label={`${label}: ${value===null?'not assessed':`${value}%`}`} style={{background:`conic-gradient(${color} ${amount*3.6}deg, var(--ring-track, #e9ede8) 0deg)`}}><div><strong>{value===null?'—':`${value}%`}</strong></div></div><h3>{label}</h3>{detail&&<p className="small muted">{detail}</p>}</div>;
}
