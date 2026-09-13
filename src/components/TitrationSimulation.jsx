const scaleMarks = Array.from({ length: 26 }, (_, index) => index * 2);

export default function TitrationSimulation({ volume, solutionColor, dripping, pH }) {
  const remaining = Math.max(0, 50 - volume);
  const liquidTop = 64 + volume * 3.2;
  const endpoint = Math.abs(volume - 25) <= 0.3;
  const state = volume < 24.7 ? "Acidic" : volume <= 25.3 ? "Endpoint" : "Endpoint passed";

  return <div className="titration-apparatus">
    <svg viewBox="0 0 760 430" role="img" aria-label={`Titration apparatus. ${volume.toFixed(2)} millilitres delivered, pH ${pH.toFixed(2)}, ${state}.`}>
      <defs>
        <linearGradient id="glass" x1="0" x2="1"><stop stopColor="#fff" stopOpacity=".72"/><stop offset=".48" stopColor="#bfe0e4" stopOpacity=".18"/><stop offset="1" stopColor="#fff" stopOpacity=".62"/></linearGradient>
        <linearGradient id="metal" x1="0" x2="1"><stop stopColor="#566763"/><stop offset=".5" stopColor="#a9b5ae"/><stop offset="1" stopColor="#40534e"/></linearGradient>
        <clipPath id="buretteClip"><rect x="369" y="42" width="34" height="225" rx="13"/></clipPath>
        <clipPath id="flaskClip"><path d="M300 339 347 257v-53h78v53l48 82q13 23-14 23H314q-27 0-14-23Z"/></clipPath>
      </defs>

      <rect className="titration-bench" x="55" y="372" width="650" height="22" rx="5"/>
      <rect fill="url(#metal)" x="126" y="45" width="15" height="327" rx="5"/>
      <rect fill="url(#metal)" x="83" y="45" width="100" height="13" rx="6"/>
      <path className="titration-clamp" d="M140 98h224m-16-15v31m0-16h20"/>

      <rect className="titration-glass" x="365" y="35" width="42" height="238" rx="17"/>
      <rect clipPath="url(#buretteClip)" x="369" y={liquidTop} width="34" height={Math.max(0, 267 - liquidTop)} fill="#91c7d2" opacity=".82"/>
      <ellipse cx="386" cy={liquidTop} rx="17" ry="4" fill="#6eaab7" clipPath="url(#buretteClip)"/>
      {scaleMarks.map((mark) => <g key={mark}><line className="titration-mark" x1={mark % 10 === 0 ? 407 : 414} y1={44 + mark * 4.35} x2="428" y2={44 + mark * 4.35}/>{mark % 10 === 0 && <text className="titration-scale-label" x="434" y={48 + mark * 4.35}>{mark}</text>}</g>)}
      <path className="titration-nozzle" d="M378 273h16v24h-5v31h-6v-31h-5z"/>
      <g className="titration-stopcock"><rect x="363" y="274" width="47" height="10" rx="4"/><circle cx="386" cy="279" r="8"/></g>

      <path className="titration-flask" d="M300 339 347 257v-53h78v53l48 82q13 23-14 23H314q-27 0-14-23Z"/>
      <path d="M304 332h164l8 14q8 16-14 16H311q-22 0-14-16z" fill={solutionColor} opacity=".88" clipPath="url(#flaskClip)"/>
      <ellipse cx="386" cy="333" rx="80" ry="10" fill={solutionColor} opacity=".7"/>
      <path className={endpoint ? "titration-swirl active" : "titration-swirl"} d="M326 337c24-17 92-17 120 0-30 18-96 18-120 0Z"/>

      {dripping && <g className="titration-drops"><path d="M386 307c-8 12-8 17 0 17s8-5 0-17Z"/><path d="M386 333c-5 8-5 12 0 12s5-4 0-12Z"/></g>}

      <g className="titration-readout"><rect x="520" y="75" width="166" height="148" rx="14"/><text x="540" y="104">BURETTE READING</text><text className="titration-reading" x="540" y="141">{volume.toFixed(2)} mL</text><line x1="540" y1="158" x2="666" y2="158"/><text x="540" y="182">pH {pH.toFixed(2)}</text><text className={`titration-state ${endpoint ? "endpoint" : ""}`} x="540" y="207">{state}</text></g>
      <text className="titration-vessel-label" x="344" y="405">Conical flask</text>
      <text className="titration-vessel-label" x="350" y="25">50 mL burette</text>
      <text className="titration-small-note" x="535" y="246">Titrant remaining: {remaining.toFixed(2)} mL</text>
    </svg>
  </div>;
}
