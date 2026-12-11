const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const el=()=>({innerHTML:'',textContent:'',value:'',removeAttribute(){},addEventListener(){}}),ctx={document:{getElementById:el},localStorage:{getItem(){return null}},window:{addEventListener(){}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('schema.js','utf8')+'\n'+fs.readFileSync('app.js','utf8'),ctx);
const plan=heights=>JSON.parse(JSON.stringify(ctx.planMagicPrintLayout(heights,900)));
assert.deepEqual(plan([]),[]);
assert.equal(plan([100,100,100,100]).length,1);assert.equal(plan([100,100,100,100,100]).length,2);
let pages=plan([600,100,100]);assert.equal(pages.length,1);assert.equal(pages[0][0].rowSpan,2);assert.equal(pages[0][0].column,1);assert.equal(pages[0][1].column,2);assert.equal(pages[0][2].column,2);
pages=plan([600,650,100]);assert.equal(pages.length,2);assert.equal(pages[0].length,2);assert(pages[0].every(entry=>entry.rowSpan===2));
pages=plan([100,100,650,100]);assert.equal(pages.length,2);assert.deepEqual(pages.map(page=>page.map(entry=>entry.index)),[[0,1],[2,3]],'Entries continue in source order when a full column is unavailable');
assert.equal(plan([447])[0][0].rowSpan,1);assert.equal(plan([448])[0][0].rowSpan,2);
assert.equal(plan([1200])[0][0].rowSpan,2,'Even an oversized entry gets the maximum column space before fit scaling');
const heights=[100,600,200,650,120,80,900,450,100,200,300];pages=plan(heights);
assert.deepEqual(pages.flatMap(page=>page.map(entry=>entry.index)),heights.map((_,i)=>i),'No duplication, loss or reordering');
for(const page of pages){assert(page.length<=4);const occupied=new Set();for(const entry of page)for(let row=entry.row;row<entry.row+entry.rowSpan;row++){const cell=entry.column+':'+row;assert(!occupied.has(cell),'Reservations must not overlap');occupied.add(cell);assert(row<=2);}assert(occupied.size<=4);}
assert.deepEqual(plan(heights),pages,'Repeated fitting is deterministic');
// Exercise the DOM rebuild across repeated print preparations, using measured card heights.
const root={pages:[],querySelectorAll(selector){assert.equal(selector,'.print-page');return this.pages;}};
function makePage(cards=null,markup=''){
 const grid=cards?{cards:[],style:{},append(record){if(record.parent)record.parent.cards.splice(record.parent.cards.indexOf(record),1);this.cards.push(record);record.parent=this;}}:null;
 if(grid)for(const record of cards)grid.append(record);
 const body={style:{}},viewport={clientWidth:600,clientHeight:912};
 return {grid,markup,querySelector(selector){return selector==='.magic-print-grid'?grid:selector==='.print-body'?body:selector==='.print-viewport'?viewport:null;},querySelectorAll(selector){assert.equal(selector,'.magic-readonly-record');return grid.cards;},before(page){root.pages.splice(root.pages.indexOf(this),0,page);},remove(){root.pages.splice(root.pages.indexOf(this),1);}};
}
const cards=[100,100,650,80,100,80].map((height,index)=>({index,style:{},getBoundingClientRect(){assert.equal(this.parent.style.alignItems,'start','Natural height must be measured without slot stretching');assert.equal(this.parent.style.height,'auto');return {height};}}));
root.pages=[makePage(),makePage(),makePage(cards.slice(0,4)),makePage(cards.slice(4))];
ctx.document.getElementById=id=>id==='print-root'?root:el();ctx.document.createElement=tag=>{assert.equal(tag,'template');return {content:{},set innerHTML(markup){this.content.firstElementChild=makePage([],markup);}};};
for(let repeat=0;repeat<3;repeat++){
 ctx.paginateMagicPrintPages();assert.equal(root.pages.length,5);
 const magicPages=root.pages.slice(2);assert.deepEqual(magicPages.flatMap(page=>page.grid.cards.map(card=>card.index)),[0,1,2,3,4,5]);assert.deepEqual(magicPages.map(page=>page.grid.cards.length),[2,3,1]);
 assert.equal(cards[2].style.gridRow,'1 / span 2');assert.equal(cards[2].style.gridColumn,'1');assert(magicPages.every(page=>page.grid.style.height==='900px'));
 assert(magicPages.every(page=>page.grid.style.alignItems==='stretch'),'Entries fill their allocated slots after measurement');assert(magicPages.every(page=>page.grid.style.gridTemplateRows==='repeat(2,minmax(0,1fr))'));
 const ids=magicPages.flatMap(page=>Array.from(page.markup.matchAll(/id="(forge-[^"]+)"/g),match=>match[1]));assert.equal(ids.length,new Set(ids).size,'Rebuilt page ornaments retain unique IDs');
}
console.log('Passed: measured print-height planning, full-column reservations, four-entry maximum, overflow pages, half-page boundary, stable order and non-overlapping repeat layout.');
