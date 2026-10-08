import {useEffect,useState} from 'react';
import {THEME_KEY,readTheme,resolveTheme,saveTheme} from '../lib/theme.js';
const systemTheme=()=>window.matchMedia('(prefers-color-scheme: dark)').matches;
const savedTheme=()=>{try{return readTheme(window.localStorage);}catch{return null;}};
export default function ThemeToggle(){
 const [preference,setPreference]=useState(savedTheme);
 const [systemDark,setSystemDark]=useState(systemTheme);
 const theme=resolveTheme(preference,systemDark);
 useEffect(()=>{const media=window.matchMedia('(prefers-color-scheme: dark)');const change=e=>setSystemDark(e.matches);const sync=e=>{if(e.key===THEME_KEY||e.key===null)setPreference(savedTheme());};media.addEventListener('change',change);window.addEventListener('storage',sync);return()=>{media.removeEventListener('change',change);window.removeEventListener('storage',sync);};},[]);
 useEffect(()=>{document.documentElement.dataset.theme=theme;document.documentElement.style.colorScheme=theme;document.documentElement.style.backgroundColor=theme==='dark'?'#101b18':'#f7f8f2';document.querySelector('meta[name="theme-color"]')?.setAttribute('content',theme==='dark'?'#101b18':'#f7f8f2');const sync=()=>window.ReactNativeWebView?.postMessage(JSON.stringify({type:'theme',theme}));sync();window.addEventListener('native-theme-request',sync);return()=>window.removeEventListener('native-theme-request',sync);},[theme]);
 function toggle(){const next=theme==='dark'?'light':'dark';setPreference(next);try{saveTheme(window.localStorage,next);}catch{}}
 return <button className="theme-toggle" type="button" aria-label={`Switch to ${theme==='dark'?'light':'dark'} mode`} title={`Switch to ${theme==='dark'?'light':'dark'} mode`} onClick={toggle}>{theme==='dark'?<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>:<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20.5 14A8.5 8.5 0 0 1 10 3.5 8.5 8.5 0 1 0 20.5 14Z"/></svg>}</button>;
}
