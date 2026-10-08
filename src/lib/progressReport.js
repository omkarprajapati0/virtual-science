import {submissionId} from "./submissionId.js";
import {jsPDF} from 'jspdf';
const ascii=value=>String(value).normalize('NFKD').replace(/[^\x20-\x7E]/g,'?');
const score=value=>value===null?'Not assessed':`${value}%`;
export function buildProgressReport(user,data){
 const doc=new jsPDF();let y=20;
 function page(){doc.addPage();y=20;}
 function line(text,size=11,bold=false){const lines=doc.setFont('helvetica',bold?'bold':'normal').setFontSize(size).splitTextToSize(ascii(text),170);for(const l of lines){if(y>273)page();doc.text(l,20,y);y+=size*.48+2;}return y;}
 doc.setFillColor(23,63,53);doc.rect(0,0,210,8,'F');doc.setTextColor(23,63,53);
 line('LABVERSE',11,true);line('Student progress report',24,true);y+=4;
 line(`Student: ${user.name}`);line(`Email: ${user.email}`);line(`Generated: ${new Date().toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} IST`);y+=5;
 line('Learning overview',15,true);line(`Topics complete: ${data.completedTopics}/${data.totalTopics} (${data.progress}%)`);line(`Quiz average: ${score(data.quizScore)} | Test average: ${score(data.testScore)}`);line(`Saved attempts: ${data.attemptCount}`);y+=5;
 for(const subject of data.subjects){if(y>235)page();line(`${subject.short} - ${subject.title}`,13,true);line(`Completed: ${subject.completedTopics}/${subject.totalTopics} | Progress: ${subject.progress}%`);line(`Quiz: ${score(subject.quizScore)} | Test: ${score(subject.testScore)} | ${subject.strength}`);y+=4;}
 line('How to read this report',13,true);line('Progress includes topics marked complete and science practicals with a submitted quiz. Scores are averages across saved attempts, not topic completion. Strong: 75% or higher; developing: 50-74%; needs practice: below 50%. No attempts means not assessed.',10);y+=6;
 line('Assessment history',15,true);
 if(!data.attempts.length)line('No assessments completed yet.');
 for(const a of data.attempts){if(y>250)page();line(`${a.courseId.toUpperCase()} | ${a.kind.toUpperCase()}${a.topicId?` | ${a.topicId}`:''} | ${a.marks}/${a.total} (${a.percentage}%)`,11,true);line(`${new Date(a.createdAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} IST | Result ID: ${a._id}`,9);y+=3;}
 const pages=doc.getNumberOfPages();for(let p=1;p<=pages;p++){doc.setPage(p);doc.setFontSize(8);doc.setTextColor(110);doc.text(`Personal learning record - not an official marksheet | Page ${p} of ${pages}`,20,288);}
 return doc;
}
export async function exportProgressReport(user,data,share=false){
 const doc=buildProgressReport(user,data);const filename=`progress-report-${new Date().toISOString().slice(0,10)}.pdf`;
 if(window.ReactNativeWebView&&window.__nativeReportBridge){
  const requestId=submissionId();
  await new Promise((resolve,reject)=>{const timer=setTimeout(()=>{window.removeEventListener('native-report-result',receive);reject(new Error('No response from the mobile report handler. Please try again.'));},120000);function receive(event){if(event.detail?.requestId!==requestId)return;clearTimeout(timer);window.removeEventListener('native-report-result',receive);event.detail.error?reject(new Error(event.detail.error)):resolve();}window.addEventListener('native-report-result',receive);window.ReactNativeWebView.postMessage(JSON.stringify({type:'progress-report',requestId,filename,share,base64:doc.output('datauristring').split(',')[1]}));});
  return share?'Share sheet closed. Delivery depends on the app you selected.':'Report saved or exported through your device.';
 }
 if(share){const file=new File([doc.output('blob')],filename,{type:'application/pdf'});if(navigator.canShare?.({files:[file]})){await navigator.share({title:'Student progress report',files:[file]});return 'Share sheet closed. Delivery depends on the app you selected.';}}
 doc.save(filename);return share?'Report downloaded. Attach this PDF in your preferred messaging or email app.':'PDF report downloaded.';
}
