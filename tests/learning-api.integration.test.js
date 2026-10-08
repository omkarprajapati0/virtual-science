import test,{before,after} from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcrypt';
process.env.JWT_SECRET||='learning-integration-only-secret';
let server,base,db,User,Attempt,TopicCompletion,ReportContact;let tokens=[],ids=[];
const run=`learning-${Date.now()}`;
const api=async(path,token,body,method=body?'POST':'GET')=>{const res=await fetch(base+path,{method,headers:{'content-type':'application/json',...(token?{authorization:`Bearer ${token}`}:{})},...(body?{body:JSON.stringify(body)}:{})});return {status:res.status,body:await res.json()};};
before(async()=>{
 db=await import('../server/config/database.js');await db.connectDatabase();({default:User}=await import('../server/models/User.js'));({Attempt,TopicCompletion,ReportContact}=await import('../server/models/Learning.js'));
 await Promise.all([Attempt.init(),TopicCompletion.init()]);
 const {default:app}=await import('../server/app.js');server=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));});base=`http://127.0.0.1:${server.address().port}/api`;
 for(let i=0;i<3;i++){const email=`${run}-${i}@example.com`;const user=await User.create({name:`Learning test ${i}`,email,passwordHash:await bcrypt.hash('TestOnlyPass123!',4),role:i===2?'admin':'student'});ids.push(user._id);const login=await api('/auth/login',null,{email,password:'TestOnlyPass123!'});assert.equal(login.status,200);tokens.push(login.body.data.token);}
});
after(async()=>{if(ids.length){await Promise.all([Attempt.deleteMany({user:{$in:ids}}),TopicCompletion.deleteMany({user:{$in:ids}}),ReportContact.deleteMany({user:{$in:ids}})]);await User.deleteMany({_id:{$in:ids}});}if(server)await new Promise(resolve=>server.close(resolve));if(db)await db.disconnectDatabase();});
test('assessments require login and never disclose answers before submission',async()=>{
 assert.equal((await api('/learning/summary')).status,401);
 const response=await api('/learning/assessment?courseId=dt&kind=quiz&topicId=dt-1',tokens[0]);assert.equal(response.status,200);assert.equal(response.body.data.questions.length,2);assert.ok(response.body.data.questions.every(q=>!('answer' in q)));
 assert.equal((await api('/learning/assessment?courseId=dt&kind=quiz&topicId=dtm-1',tokens[0])).status,400);
});
test('grading saves immutable attempts, rejects incomplete answers and handles simultaneous retries',async()=>{
 const payload={requestId:`${run}-attempt`,courseId:'dt',kind:'quiz',topicId:'dt-1',answers:{'dt-1-q1':0,'dt-1-q2':0},percentage:0,marks:0};
 assert.equal((await api('/learning/attempts',tokens[0],{...payload,answers:{}})).status,400);
 const results=await Promise.all([api('/learning/attempts',tokens[0],payload),api('/learning/attempts',tokens[0],payload)]);for(const r of results){assert.equal(r.status,201);assert.equal(r.body.data.attempt.percentage,100);}assert.equal(results[0].body.data.attempt._id,results[1].body.data.attempt._id);
 const retry=await api('/learning/attempts',tokens[0],{...payload,answers:{'dt-1-q1':1,'dt-1-q2':1}});assert.equal(retry.body.data.attempt.percentage,100);assert.equal(retry.body.data.review[0].selected,0);
 const second=await api('/learning/attempts',tokens[0],{...payload,requestId:`${run}-attempt-2`,answers:{'dt-1-q1':1,'dt-1-q2':1}});assert.equal(second.body.data.attempt.percentage,0);
 const summary=(await api('/learning/summary',tokens[0])).body.data;assert.equal(summary.attemptCount,2);assert.equal(summary.quizScore,50);assert.equal(summary.completedTopics,0);
 assert.equal((await api('/learning/summary',tokens[1])).body.data.attemptCount,0);
});
test('topic completion and contacts are isolated per student',async()=>{
 assert.equal((await api('/learning/topics/dt-1',tokens[0],{completed:true},'PUT')).status,200);await api('/learning/topics/dt-1',tokens[0],{completed:true},'PUT');
 assert.equal((await api('/learning/summary',tokens[0])).body.data.completedTopics,1);assert.equal((await api('/learning/summary',tokens[1])).body.data.completedTopics,0);
 assert.equal((await api('/learning/topics/unknown',tokens[0],{completed:true},'PUT')).status,404);
 const contact=await api('/learning/contacts',tokens[0],{name:'Test Teacher',email:'teacher@example.com'});assert.equal(contact.status,201);
 assert.equal((await api('/learning/summary',tokens[1])).body.data.contacts.length,0);
 await api(`/learning/contacts/${contact.body.data._id}`,tokens[1],null,'DELETE');assert.equal((await api('/learning/summary',tokens[0])).body.data.contacts.length,1);
 await api('/learning/topics/dt-1',tokens[0],{completed:false},'PUT');assert.equal((await api('/learning/summary',tokens[0])).body.data.completedTopics,0);
});
test('only admin can see student performance and no credentials appear',async()=>{
 assert.equal((await api('/learning/students',tokens[0])).status,403);
 const res=await api('/learning/students',tokens[2]);assert.equal(res.status,200);assert.ok(!JSON.stringify(res.body).includes('passwordHash'));const student=res.body.data.find(s=>s._id===String(ids[0]));assert.equal(student.attemptCount,2);assert.equal(student.quizScore,50);
});
test('all-subject summary combines science quizzes and saved activities without leaking between students',async()=>{
 const {default:Experiment}=await import('../server/models/Experiment.js');
 const {default:QuizAttempt}=await import('../server/models/QuizAttempt.js');
 const {default:Progress}=await import('../server/models/Progress.js');
 const {ensureExperimentCatalog}=await import('../server/services/seedCatalog.js');await ensureExperimentCatalog();
 const experiment=await Experiment.findOne({id:'pendulum'});
 try{
  await QuizAttempt.create({user:ids[0],experiment:experiment._id,requestId:`${run}-science`,answers:{},marks:4,total:5,percentage:80});
  await Progress.create({user:ids[0],experiment:experiment._id,status:'completed',quizScore:80,attempts:1});
  await api('/learning/topics/pendulum',tokens[0],{completed:true},'PUT');
  assert.equal((await api('/learning/topics/network-routing',tokens[0],{completed:true},'PUT')).status,200);
  const summary=(await api('/learning/summary',tokens[0])).body.data;
  assert.equal(summary.subjects.length,9);assert.equal(summary.totalTopics,77);assert.equal(summary.completedTopics,2);
  assert.equal(summary.attemptCount,3);assert.equal(summary.subjects.find(s=>s.id==='physics').score,80);
  assert.equal(summary.attempts.find(a=>a.courseId==='physics').topicTitle,'Simple Pendulum');
  assert.ok(!JSON.stringify(summary.attempts).includes('answers'));
  const other=(await api('/learning/summary',tokens[1])).body.data;assert.equal(other.completedTopics,0);assert.equal(other.attemptCount,0);
  const teacher=(await api('/learning/students',tokens[2])).body.data.find(s=>s._id===String(ids[0]));assert.equal(teacher.completedTopics,2);assert.equal(teacher.subjects.length,9);
 }finally{await QuizAttempt.deleteMany({user:{$in:ids}});await Progress.deleteMany({user:{$in:ids}});}
});
