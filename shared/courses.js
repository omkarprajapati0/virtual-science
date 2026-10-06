// Practical numbering and mandatory flags follow the supplied MSBTE K-scheme manuals.
const dt = [
['Basic and exclusive logic gates','gates',true,1,'Test AND, OR, NOT, XOR and XNOR truth tables. AND requires both inputs; XOR requires unequal inputs.','7408, 7432, 7404, 7486 and 74266 logic ICs'],
['Universal logic gates','universal',true,8,'NAND and NOR are universal gates: either can implement any Boolean function.','7400 NAND and 7402 NOR'],
['Basic gates using universal gates','basic-universal',true,14,'Tie NAND inputs together for NOT. Cascade a NAND with inversion for AND. Use inverted inputs into NAND for OR.','7400 and 7402'],
['Exclusive gates using universal gates','exclusive',false,22,'Build XOR from four NAND gates. Invert its output to obtain XNOR.','7400 NAND gates'],
["De Morgan’s theorems",'demorgan',true,29,'NOT(A AND B) = NOT A OR NOT B; NOT(A OR B) = NOT A AND NOT B. Compare both sides for all four input pairs.','7404, 7408 and 7432'],
['Half and full adder','adder',true,35,'Half adder: S=A XOR B, C=A AND B. Full adder adds carry-in: S=A XOR B XOR Cin; Cout=AB + Cin(A XOR B).','7486, 7408 and 7432'],
['Half and full subtractor','subtractor',false,42,'Half subtractor: D=A XOR B; borrow=NOT A AND B. A full subtractor also subtracts borrow-in.','7486, 7408, 7404 and 7432'],
['BCD to seven-segment decoder','decoder',false,49,'A BCD decoder maps decimal codes 0000 through 1001 to segments a–g. Inputs 10–15 are outside valid BCD.','7447 and common-anode seven-segment display'],
['Magnitude comparator','comparator',false,58,'Compare two four-bit unsigned words. Exactly one of A>B, A=B or A<B is true.','7485 comparator'],
['4:1 and 8:1 multiplexer','mux',true,64,'Select one data input using a binary selector. A 4:1 MUX needs two select bits; an 8:1 needs three.','74153 / 74151'],
['1:4 and 1:8 demultiplexer','demux',false,71,'Route one input to a selected output. This exercise displays positive logic; check the IC datasheet for active-low pins.','74139 / 74138'],
['RS flip-flop','rs',false,77,'For a NOR RS latch: S=1 sets Q, R=1 resets Q, 00 holds. S=R=1 is forbidden.','7402 cross-coupled NOR gates'],
['Master-slave JK flip-flop','jk',false,83,'JK=00 holds, 01 resets, 10 sets and 11 toggles on a clock event. Master-slave operation prevents repeated toggles within one cycle.','7476 JK flip-flop'],
['D and T flip-flops','dt-flip',false,89,'On a clock event D copies its input to Q. A T flip-flop toggles when T=1 and holds when T=0.','7474 / JK configured as T'],
['Four-bit universal shift register','shift-register',false,96,'A universal register holds, shifts left, shifts right, or parallel-loads four bits. Observe state changes on clock events.','74194 universal shift register'],
['Ripple counter','ripple',false,105,'Four cascaded toggle stages count 0–15. Real ripple counters have propagation delays; this model shows settled states.','JK flip-flops / ripple counter IC'],
['Decade counter','decade',true,112,'A decade counter has ten states, 0000 to 1001, and then returns to 0000.','7490 decade counter'],
['R-2R digital-to-analog converter','dac',true,119,'For an ideal four-bit ladder with unity-gain inverting output, Vout = -Vref × code/16. The maximum magnitude is 15/16 of Vref.','R and 2R resistors, 741 op-amp and multimeter'],
];
const dtm = [
['Logic gates and IC identification','gates',true,1,dt[0][4],dt[0][5]],
['Expressions using universal gates','basic-universal',false,9,dt[2][4],dt[2][5]],
["De Morgan’s theorems",'demorgan',false,16,dt[4][4],dt[4][5]],
['SOP and POS expressions','sop-pos',true,23,'Sum-of-products ORs product terms; product-of-sums ANDs sum terms. For XOR: SOP=A′B+AB′; POS=(A+B)(A′+B′).','Logic gates / digital trainer'],
['Multiplexer and demultiplexer','mux-demux',true,31,dt[9][4]+' '+dt[10][4],'74LS153 and 74139'],
['Transparent latch','latch',false,39,'A transparent D latch follows D while enable is high and retains the previous Q while enable is low.','74373 latch'],
['8086 registers, flags and memory','registers',true,46,'AX, BX, CX and DX are general-purpose registers. CS, DS, SS and ES identify segments. Physical address = segment × 16 + offset, within a 20-bit address space.','8086 assembler and debugger'],
['Hexadecimal addition and subtraction','hex-arithmetic',true,54,'ADD and SUB operate on binary values. CF records unsigned carry/borrow; ZF indicates a zero result. Register width determines wrapping.','8086 assembler and debugger'],
['BCD arithmetic','bcd',false,62,'Packed BCD stores one decimal digit per nibble. DAA follows addition and DAS follows subtraction; multiplication needs a suitable decimal adjustment/conversion algorithm.','8086 assembler and debugger'],
['Multiplication and division','multiply',true,71,'For unsigned byte MUL, AL × operand produces AX. Byte DIV divides AX by the operand: quotient in AL and remainder in AH. Zero divisors and oversized quotients are errors.','8086 assembler and debugger'],
['Smallest and largest hexadecimal values','extrema',false,80,'Scan the array, compare each unsigned value with the current minimum/maximum and update when needed.','8086 CMP and conditional jumps'],
['Sort an array','sort',true,88,'Compare adjacent unsigned elements, exchange out-of-order values, and repeat passes until the array is sorted.','8086 CMP, jumps and loops'],
['Transfer a block of data','transfer',false,96,'REP MOVSB copies CX bytes from DS:SI to ES:DI. CLD advances pointers; STD decrements them. Direction matters for overlapping blocks.','8086 string instructions'],
['Count occurrences in a block','count',false,104,'Compare each element with a target and increment a counter only when equal. Stop after the array length.','8086 CMP, conditional jumps and LOOP'],
['Shift and rotate instructions','rotate',true,112,'SHL and SHR shift a zero into the vacated position; ROL and ROR wrap the outgoing bit. RCL and RCR rotate through carry.','8086 shift and rotate instructions'],
];
export const courses = [
 {id:'dt',code:'313303',short:'DT',title:'Digital Techniques',color:'#397660',description:'From logic gates to digital systems.',source:'313303 - DIGITAL TECHNIQUES.pdf',practicals:dt},
 {id:'dtm',code:'313305',short:'DTM',title:'Digital Techniques & Microprocessors',color:'#6460a8',description:'Build digital logic. Explore the 8086.',source:'313305 - DIGITAL TECHNIQUES AND MICROPROCESSORS.pdf',practicals:dtm},
].map(course=>({...course,practicals:course.practicals.map(([title,kind,mandatory,page,theory,equipment],i)=>({id:`${course.id}-${i+1}`,number:i+1,title,kind,mandatory,page:course.id==='dtm'?[1,9,15,22,29,40,46,56,64,72,81,89,97,105,113][i]:page,theory,equipment,steps:['Read the objective and predict the expected output.','Set the inputs in the interactive exercise. Run or clock the model where indicated.','Try boundary values and record at least three observations.','Compare your observations with the theory and complete the topic quiz.']}))}));
export const findCourse = id => courses.find(c=>c.id===id);
export const findPractical = id => courses.flatMap(c=>c.practicals).find(p=>p.id===id);
