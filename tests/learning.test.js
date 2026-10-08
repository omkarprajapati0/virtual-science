import test from 'node:test';
import assert from 'node:assert/strict';
import {courses} from '../shared/courses.js';
import {digitalOutput,processorOutput} from '../shared/digitalLab.js';
import {assessmentQuestions,gradeAssessment} from '../server/services/questionBank.js';
import {summarizeLearning} from '../server/services/learningSummary.js';
test('both manual catalogs have complete coverage and correctly indexed assessments',()=>{
 assert.deepEqual(courses.map(c=>c.practicals.length),[18,15]);
 for(const c of courses)for(const p of c.practicals){const questions=assessmentQuestions(c.id,'quiz',p.id);assert.equal(questions.length,2);assert.ok(p.theory&&p.page);for(const q of questions)assert.ok(q.answer>=0&&q.answer<q.options.length);}
 assert.equal(assessmentQuestions('dt','test').length,36);
});
test('server grading rejects missing/invalid answers and computes actual marks',()=>{
 const q=assessmentQuestions('dt','quiz','dt-1');assert.throws(()=>gradeAssessment(q,{}));assert.throws(()=>gradeAssessment(q,{[q[0].id]:99,[q[1].id]:0}));
 assert.deepEqual(gradeAssessment(q,Object.fromEntries(q.map(q=>[q.id,q.answer]))),{marks:2,total:2,percentage:100});
 assert.equal(gradeAssessment(q,Object.fromEntries(q.map(q=>[q.id,(q.answer+1)%4]))).percentage,0);
});
test('completion is independent of scores and unassessed is not zero',()=>{
 const empty=summarizeLearning([],[]);assert.equal(empty.quizScore,null);assert.equal(empty.progress,0);assert.equal(empty.subjects[0].strength,'Not assessed');
 const summary=summarizeLearning([{courseId:'dt',kind:'quiz',percentage:0},{courseId:'dt',kind:'quiz',percentage:100},{courseId:'dtm',kind:'test',percentage:80}],['dt-1','dt-1','nonexistent']);
 assert.equal(summary.completedTopics,1);assert.equal(summary.quizScore,50);assert.equal(summary.testScore,80);assert.equal(summary.subjects[1].strength,'Strong');assert.equal(summary.subjects[1].progress,0);
});
test('combinational models exhaustively match arithmetic and De Morgan identities',()=>{
 for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++){
 const add=digitalOutput('adder',{a,b,c});assert.equal(add['Full sum']+2*add['Full carry'],a+b+c);
 const sub=digitalOutput('subtractor',{a,b,c});assert.equal(sub['Full difference']-2*sub['Full borrow'],a-b-c);
 const dm=digitalOutput('demorgan',{a,b});assert.equal(dm['NOT(A AND B)'],dm['NOT A OR NOT B']);assert.equal(dm['NOT(A OR B)'],dm['NOT A AND NOT B']);}
 assert.equal(digitalOutput('decoder',{word:10})['Decimal digit'],'Invalid BCD');
 assert.equal(digitalOutput('dac',{word:8,ref:5})['Output voltage'],'-2.5000 V');
});
test('sequential models hold, toggle, wrap and reject forbidden latch inputs',()=>{
 assert.equal(digitalOutput('rs',{a:1,b:1}).Q,'Forbidden (S=R=1)');assert.equal(digitalOutput('jk',{a:1,b:1,q:1})['Q after clock'],0);assert.equal(digitalOutput('latch',{a:0,b:0,q:1}).Q,1);
 assert.equal(digitalOutput('decade',{q:9})['Next count'],0);assert.equal(digitalOutput('ripple',{q:15})['Next count'],0);assert.equal(digitalOutput('shift-register',{q:3,serial:0,mode:'left'})['Next register'],'0110');
});
test('8086 explorer handles width, carry, overflow, division, BCD and rotation',()=>{
 assert.deepEqual(processorOutput('hex-arithmetic',{a:255,b:1}),{Result:'00h',CF:1,ZF:1,SF:0,OF:0});
 assert.equal(processorOutput('hex-arithmetic',{a:127,b:1}).OF,1);
 assert.equal(processorOutput('hex-arithmetic',{a:0,b:1,mode:'SUB'}).CF,1);
 assert.equal(processorOutput('registers',{segment:4096,offset:32})['Physical address'],'10020h');
 assert.throws(()=>processorOutput('multiply',{a:10,b:0,mode:'DIV'}));assert.throws(()=>processorOutput('multiply',{a:65535,b:1,mode:'DIV'}));
 assert.throws(()=>processorOutput('bcd',{a:0xfa,b:1}));assert.equal(processorOutput('bcd',{a:0x59,b:0x41})['Decimal result'],100);
 assert.equal(processorOutput('rotate',{a:0x81,mode:'ROL'}).Result,'03h');assert.equal(processorOutput('rotate',{a:0x81,mode:'RCR',carry:1}).Result,'C0h');
 const array=[10,2,255,2];assert.equal(processorOutput('count',{array,b:2}).Occurrences,2);assert.equal(processorOutput('sort',{array}).Sorted,'02h 02h 0Ah FFh');assert.deepEqual(array,[10,2,255,2]);
});
test('progress covers every subject and ignores duplicate or unknown completions',()=>{
 const summary=summarizeLearning([{courseId:'physics',kind:'quiz',percentage:80}],['dt-1','pendulum','pendulum','network-routing','unknown']);
 assert.equal(summary.subjects.length,9);
 assert.equal(summary.totalTopics,77);
 assert.equal(summary.completedTopics,3);
 assert.equal(summary.subjects.find(s=>s.id==='physics').score,80);
 assert.equal(summary.subjects.find(s=>s.id==='computer-science').completedTopics,1);
 assert.equal(summary.subjects.find(s=>s.id==='civil').score,null);
 assert.equal(summary.subjects.find(s=>s.id==='computer-science').path,'/virtual-lab?subject=Computer%20Science');
});
