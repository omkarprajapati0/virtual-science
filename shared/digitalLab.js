export const gate=(name,a,b)=>({AND:a&b,OR:a|b,NOT:1-a,XOR:a^b,XNOR:1-(a^b),NAND:1-(a&b),NOR:1-(a|b)})[name];
export function digitalOutput(kind,{a=0,b=0,c=0,word=0,other=0,select=0,q=0,mode='left',serial=0,ref=5,channels=8}={}){
 switch(kind){
 case 'gates':case 'universal':case 'basic-universal':case 'exclusive':return Object.fromEntries((kind==='universal'?['NAND','NOR']:kind==='exclusive'?['XOR','XNOR']:['AND','OR','NOT','XOR','XNOR']).map(n=>[n,gate(n,a,b)]));
 case 'demorgan':return {'NOT(A AND B)':1-(a&b),'NOT A OR NOT B':(1-a)|(1-b),'NOT(A OR B)':1-(a|b),'NOT A AND NOT B':(1-a)&(1-b)};
 case 'sop-pos':return {'SOP: A′B + AB′':((1-a)&b)|(a&(1-b)),'POS: (A+B)(A′+B′)':(a|b)&((1-a)|(1-b))};
 case 'adder':return {'Half sum':a^b,'Half carry':a&b,'Full sum':a^b^c,'Full carry':(a+b+c)>1?1:0};
 case 'subtractor':return {'Half difference':a^b,'Half borrow':a<b?1:0,'Full difference':(a-b-c+4)%2,'Full borrow':a-b-c<0?1:0};
 case 'decoder':return {'Decimal digit':word<=9?word:'Invalid BCD','Segments a–g (1 = lit)':word<=9?['1111110','0110000','1101101','1111001','0110011','1011011','1011111','1110000','1111111','1111011'][word]:'Undefined'};
 case 'comparator':return {'A > B':+(word>other),'A = B':+(word===other),'A < B':+(word<other)};
 case 'mux':case 'mux-demux':return {'Selected input':`D${select}`,'MUX output':(word>>select)&1,...(kind==='mux-demux'?{'DEMUX outputs':Array.from({length:channels},(_,i)=>i===select?a:0).join(' ')}:{})};
 case 'demux':return {'Selected output':`Y${select}`,[`Y0 … Y${channels-1}`]:Array.from({length:channels},(_,i)=>i===select?a:0).join(' ')};
 case 'rs':return {Q:a&&b?'Forbidden (S=R=1)':a?1:b?0:q};
 case 'jk':return {'Q after clock':a&&b?1-q:a?1:b?0:q};
 case 'dt-flip':return {'D: Q after clock':a,'T: Q after clock':a?1-q:q};
 case 'latch':return {Q:b?a:q};
 case 'shift-register':return {'Next register':(mode==='load'?word:mode==='hold'?q:mode==='left'?((q<<1)|serial)&15:(q>>1)|(serial<<3)).toString(2).padStart(4,'0')};
 case 'ripple':case 'decade':return {'Next count':(q+1)%(kind==='ripple'?16:10)};
 case 'dac':return {'Input code':word.toString(2).padStart(4,'0'),'Output voltage':`${(-ref*word/16).toFixed(4)} V`,'Step size':`${(ref/16).toFixed(4)} V`};
 default:return {};
 }
}
export function processorOutput(kind,{a=18,b=3,width=8,array=[10,2,255,2],mode='ADD',carry=0,segment=4096,offset=32}={}){
 const max=2**width,mask=max-1;
 const hex=n=>`${n.toString(16).toUpperCase().padStart(width/4,'0')}h`;
 if(kind==='registers')return {'DS':hex(segment),'Offset':hex(offset),'Physical address':`${(((segment<<4)+offset)&0xfffff).toString(16).toUpperCase().padStart(5,'0')}h`};
 if(kind==='hex-arithmetic'){
 const raw=mode==='SUB'?a-b:a+b,result=raw&mask;
 const sign=1<<(width-1),overflow=mode==='SUB'?((a^b)&(a^result)&sign)!==0:((~(a^b))&(a^result)&sign)!==0;
 return {Result:hex(result),CF:+(raw<0||raw>=max),ZF:+(result===0),SF:+!!(result&sign),OF:+overflow};
 }
 if(kind==='bcd'){
 const decimal=n=>{if((n&15)>9||((n>>4)&15)>9)throw new Error('Each packed BCD nibble must be 0–9.');return (n>>4)*10+(n&15);};
 const x=decimal(a),y=decimal(b),raw=mode==='SUB'?x-y:mode==='MUL'?x*y:x+y;
 const result=((raw%100)+100)%100;
 return {'Decimal result':raw,'Low two digits (packed BCD)':`${Math.floor(result/10)}${result%10}h`,'Carry / borrow beyond two digits':+(raw<0||raw>99)};
 }
 if(kind==='multiply'){
 if(mode==='DIV'){if(!b)throw new Error('Division by zero is not defined.');const quotient=Math.floor(a/b);if(quotient>255)throw new Error('Divide error: quotient does not fit in AL.');return {'AL quotient':hex(quotient),'AH remainder':hex(a%b)};}
 return {'AX product':`${(a*b).toString(16).toUpperCase().padStart(4,'0')}h`};
 }
 if(kind==='extrema')return {Minimum:hex(Math.min(...array)),Maximum:hex(Math.max(...array))};
 if(kind==='sort')return {Sorted:[...array].sort((x,y)=>mode==='descending'?y-x:x-y).map(hex).join(' ')};
 if(kind==='transfer')return {'Source (DS:SI)':array.map(hex).join(' '),'Destination (ES:DI)':[...array].map(hex).join(' '),'Bytes copied':array.length,'CX after REP':0};
 if(kind==='count')return {Target:hex(b),Occurrences:array.filter(n=>n===b).length,'Elements inspected':array.length};
 if(kind==='rotate'){
 let result,cf;
 if(['SHL','ROL','RCL'].includes(mode)){cf=(a>>(width-1))&1;result=((a<<1)|(mode==='ROL'?cf:mode==='RCL'?carry:0))&mask;}
 else{cf=a&1;result=(a>>1)|((mode==='ROR'?cf:mode==='RCR'?carry:0)<<(width-1));}
 return {Result:hex(result),Binary:result.toString(2).padStart(width,'0'),CF:cf};
 }
 return {};
}
