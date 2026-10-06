import { courses } from '../../shared/courses.js';
// Answers remain on the server; public quiz responses exclude them.
const items = {
gates:[['Which gate is high only when its two inputs differ?',['XOR','AND','NOR','XNOR'],0],['Which IC contains AND gates?',['7408','7404','7432','7486'],0]],
universal:[['Which pair consists of universal gates?',['AND and OR','NAND and NOR','XOR and XNOR','NOT and AND'],1],['A NAND gate with both inputs tied together behaves as:',['OR','Buffer','NOT','XOR'],2]],
'basic-universal':[['How can a NAND gate implement NOT?',['Tie its inputs together','Ground its output','Leave inputs floating','Add a clock'],0],['Inverting both inputs of a NAND produces:',['OR','AND','XOR','NOR'],0]],
exclusive:[['How many two-input NAND gates are needed for a standard XOR construction?',['2','3','4','8'],2],['XNOR gives 1 when its inputs are:',['Different','Equal','Both floating','Clocked'],1]],
demorgan:[["NOT(A AND B) equals:",['NOT A OR NOT B','NOT A AND NOT B','A OR B','A XOR B'],0],["NOT(A OR B) equals:",['A AND B','NOT A AND NOT B','NOT A OR NOT B','A XOR B'],1]],
adder:[['A full adder with A=1, B=1, Cin=1 produces:',['S=1, C=1','S=0, C=1','S=1, C=0','S=0, C=0'],0],['Half-adder carry is:',['A XOR B','A OR B','A AND B','NOT A'],2]],
subtractor:[['Half subtraction 0 - 1 produces:',['D=1, borrow=1','D=0, borrow=1','D=1, borrow=0','D=0, borrow=0'],0],['A full subtractor has how many inputs?',['1','2','3','4'],2]],
decoder:[['Which input is invalid in BCD?',['1001','0000','1010','0101'],2],['A seven-segment decoder controls:',['Seven display segments','Seven clocks','Eight registers','Four counters'],0]],
comparator:[['If A=9 and B=6, which comparator output is high?',['A<B','A=B','A>B','None'],2],['Which IC is a magnitude comparator?',['7485','7404','7490','7447'],0]],
mux:[['How many select bits does an 8:1 MUX need?',['1','2','3','8'],2],['In a 4:1 MUX, selector 10 selects:',['D0','D1','D2','D3'],2]],
demux:[['A demultiplexer routes:',['One input to a selected output','Many inputs to one output','Only clock signals','Analog to digital'],0],['A 1:4 DEMUX needs how many select bits?',['1','2','4','8'],1]],
rs:[['The forbidden input for a NOR RS latch is:',['00','01','10','11'],3],['For a NOR RS latch, S=0 and R=0 causes:',['Hold','Set','Reset','Toggle'],0]],
jk:[['JK=11 at the active clock event causes:',['Hold','Reset','Toggle','Set'],2],['Master-slave operation helps prevent:',['Race-around','All propagation delay','Power use','Binary counting'],0]],
'dt-flip':[['A D flip-flop on its active clock event:',['Copies D to Q','Always toggles','Always resets','Adds two bits'],0],['T=0 at a clock event causes:',['Toggle','Hold','Reset','Set'],1]],
'shift-register':[['A universal register can:',['Only count','Only reset','Hold, shift or parallel-load','Only add'],2],['Logical left shift of 0011 with serial input 0 gives:',['0110','0001','1001','0011'],0]],
ripple:[['A four-bit binary counter has how many states?',['4','8','16','10'],2],['Ripple counter outputs settle:',['After propagation delays','All instantly','Only when unpowered','Without clocks'],0]],
decade:[['A decade counter returns to zero after:',['7','9','15','16'],1],['How many states has a decade counter?',['4','8','10','16'],2]],
dac:[['A four-bit R-2R DAC uses resistor values:',['R and 2R','R and 4R only','All different','Only 2R'],0],['At Vref=5 V and code=8, ideal unity-gain inverting output is:',['-2.5 V','5 V','-5 V','0.5 V'],0]],
'sop-pos':[['SOP stands for:',['Sum of products','Shift of pointers','Sum of powers','Serial output pulse'],0],['Which is a POS expression?',["(A+B)(A′+B′)",'AB+CD','A XOR B','ABCD'],0]],
'mux-demux':[['A 4:1 MUX has how many select bits?',['1','2','3','4'],1],['A DEMUX performs:',['Data distribution','Addition','Storage only','Multiplication'],0]],
latch:[['A transparent D latch follows D when:',['Enable is high','Enable is low','Always','Never'],0],['When enable becomes low, a D latch:',['Holds Q','Toggles Q','Resets Q','Sets Q'],0]],
registers:[['Physical address for segment 1000h and offset 0020h is:',['10020h','01020h','10002h','10200h'],0],['Which flag indicates a zero arithmetic result?',['CF','ZF','OF','DF'],1]],
'hex-arithmetic':[['8-bit FFh + 01h yields:',['00h with carry','100h in AL','FFh without carry','01h'],0],['Unsigned borrow after SUB is indicated by:',['CF','DF','IF','TF'],0]],
bcd:[['Valid packed BCD for decimal 59 is:',['59h','3Bh','5Ah','95h'],0],['Which instruction adjusts AL after packed BCD addition?',['DAA','DAS','ROL','MOVSB'],0]],
multiply:[['Unsigned byte MUL places its product in:',['AX','AL only','BX','CX'],0],['After unsigned byte DIV, remainder is in:',['AH','AL','BX','DX'],0]],
extrema:[['To find an unsigned array minimum, start with:',['The first element','Always zero','Always one','The array length'],0],['Which instruction compares values on 8086?',['CMP','MOVSB','CLD','NOP'],0]],
sort:[['After ascending unsigned sorting, 0Ah,02h,FFh becomes:',['02h,0Ah,FFh','FFh,0Ah,02h','0Ah,FFh,02h','02h,FFh,0Ah'],0],['Bubble sort compares:',['Adjacent elements','Only addresses','Only the first item','Only segment registers'],0]],
transfer:[['MOVSB copies from:',['DS:SI to ES:DI','ES:DI to DS:SI','AX to BX','SS:SP to CS:IP'],0],['CLD makes string pointers:',['Increment','Decrement','Stay fixed','Reset'],0]],
count:[['Occurrences of 02h in [02h,03h,02h,02h] are:',['1','2','3','4'],2],['Increment the occurrence counter when:',['The comparison is equal','Every loop runs','Carry is always set','The pointer is zero'],0]],
rotate:[['8-bit ROL of 81h by one gives:',['03h','02h','C0h','40h'],0],['Which instruction rotates through carry?',['RCL','SHL','SHR','MOV'],0]],
};
export const questionBank = Object.fromEntries(courses.map(course=>[course.id,course.practicals.flatMap(p=>items[p.kind].map(([prompt,options,answer],i)=>({id:`${p.id}-q${i+1}`,topicId:p.id,prompt,options,answer})))]));
export function assessmentQuestions(courseId,kind,topicId){
 const all=questionBank[courseId] || [];
 return kind==='quiz' ? all.filter(q=>q.topicId===topicId) : all;
}
export function gradeAssessment(questions,answers){
 if(!questions.length || !answers || Array.isArray(answers) || typeof answers!=='object' || Object.keys(answers).length!==questions.length || questions.some(q=>!Number.isInteger(answers[q.id]) || answers[q.id]<0 || answers[q.id]>=q.options.length)){
  const error=new Error('Answer every question with a valid option.');error.statusCode=400;throw error;
 }
 const marks=questions.filter(q=>answers[q.id]===q.answer).length;
 return {marks,total:questions.length,percentage:Math.round(marks/questions.length*100)};
}
