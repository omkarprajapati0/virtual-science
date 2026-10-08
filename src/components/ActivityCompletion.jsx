import {useEffect,useState} from 'react';
import {Link,useLocation} from 'react-router-dom';
import {hubActivities} from '../data/subjectLibrary.js';
import {apiRequest} from '../lib/api.js';
import {getToken,subscribeAuth} from '../lib/authStorage.js';

export default function ActivityCompletion(){
 const {pathname}=useLocation();
 const activity=hubActivities.find(a=>a.path===pathname);
 const [signedIn,setSignedIn]=useState(getToken());
 const [done,setDone]=useState(false),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState('');
 useEffect(()=>subscribeAuth(()=>setSignedIn(getToken())),[]);
 useEffect(()=>{let active=true;if(!activity||!signedIn)return;setLoading(true);apiRequest('/learning/summary').then(({data})=>{if(active)setDone(data.completed.includes(activity.id));}).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[activity,signedIn]);
 if(!activity)return null;
 async function save(){setBusy(true);setError('');try{await apiRequest(`/learning/topics/${activity.id}`,{method:'PUT',body:JSON.stringify({completed:true})});setDone(true);}catch(e){setError(e.message);}finally{setBusy(false);}}
 return <section className="container learning-page"><div className="learning-card"><h2>Your learning record</h2><p className="muted">After trying this activity, save it to your subject progress.</p>{error&&<p role="alert" className="learning-error">{error}</p>}{!signedIn?<Link className="button" to="/login" state={{from:pathname}}>Log in to save progress</Link>:<button className="button button-secondary" disabled={loading||busy||done} onClick={save}>{loading?'Loading progress…':busy?'Saving…':done?'✓ Activity completed':'Mark activity complete'}</button>}<Link className="text-button" to="/progress"> View progress →</Link></div></section>;
}
