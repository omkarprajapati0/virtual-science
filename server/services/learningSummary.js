import {courses} from '../../shared/courses.js';
import {hubActivities,labSubjects} from '../../src/data/subjectLibrary.js';
const progressSubjects=[...courses.map(c=>({...c,path:`/subjects/${c.id}`})),...labSubjects.map(s=>({...s,practicals:hubActivities.filter(a=>a.subject===s.title)}))];
const mean=rows=>rows.length?Math.round(rows.reduce((s,r)=>s+r.percentage,0)/rows.length):null;
export function summarizeLearning(attempts,completed){
 const subjects=progressSubjects.map(c=>{
  const rows=attempts.filter(a=>a.courseId===c.id);
  const count=c.practicals.filter(p=>completed.includes(p.id)).length;
  const score=mean(rows);
  return {id:c.id,path:c.path,title:c.title,short:c.short,color:c.color,totalTopics:c.practicals.length,completedTopics:count,progress:Math.round(count/c.practicals.length*100),score,quizScore:mean(rows.filter(a=>a.kind==='quiz')),testScore:mean(rows.filter(a=>a.kind==='test')),attempts:rows.length,strength:score===null?'Not assessed':score>=75?'Strong':score<50?'Needs practice':'Developing'};
 });
 const total=subjects.reduce((s,c)=>s+c.totalTopics,0),done=subjects.reduce((s,c)=>s+c.completedTopics,0);
 return {subjects,completedTopics:done,totalTopics:total,progress:Math.round(done/total*100),quizScore:mean(attempts.filter(a=>a.kind==='quiz')),testScore:mean(attempts.filter(a=>a.kind==='test')),attemptCount:attempts.length};
}
