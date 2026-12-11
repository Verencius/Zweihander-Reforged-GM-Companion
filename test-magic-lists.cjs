const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('schema.js','utf8')+'\n'+fs.readFileSync('app.js','utf8');
function load(saved=new Map()){
 const elements=new Map(),writes=[],el=id=>{if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',value:'',listeners:{},removeAttribute(){},addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}});return elements.get(id);};
 const ctx={document:{getElementById:el},localStorage:{getItem:key=>saved.get(key)??null,setItem:(key,value)=>{writes.push(key);saved.set(key,value);}},window:{addEventListener(){},confirm(){return true;}}};
 vm.createContext(ctx);vm.runInContext(source,ctx);return {ctx,el,saved,writes};
}
let app=load();vm.runInContext("tab='Magic';",app.ctx);
for(const kind of ['spell','ritual']){
 const config=app.ctx.magicConfig(kind);
 for(let i=1;i<=35;i++){assert(app.ctx.changeMagic(vm.runInContext('current.values',app.ctx),kind,'add'));vm.runInContext(`current.values['${config.prefix}name_${i}']='${kind} '+${i};current.values['${config.prefix}effect_${i}']='Full text '+${i};`,app.ctx);}
 assert.equal(app.ctx.magicCount(vm.runInContext('current.values',app.ctx),kind),35);
 assert.equal(app.ctx.magicRecords(kind).at(-1).fields[0].key,config.prefix+'name_35');
 const fields=app.ctx.referenceFields(kind),values=Object.fromEntries(fields.map(field=>[field.key,field.key==='name'?'Library '+kind:field.type==='select'?'':'Saved '+field.key]));
 app.ctx.libraryFixture={id:'library-'+kind,kind,library:'Core',locked:true,values};vm.runInContext('referenceEntries.push(libraryFixture);',app.ctx);
 assert(app.ctx.addMagicFromLibrary(kind,'library-'+kind));assert.equal(vm.runInContext(`current.values['${config.prefix}name_36']`,app.ctx),'Library '+kind);
 assert(app.ctx.toggleMagicListLock(kind));const locked=JSON.stringify(vm.runInContext('current.values',app.ctx));
 assert.equal(app.ctx.changeMagic(vm.runInContext('current.values',app.ctx),kind,'add'),false);assert.equal(app.ctx.changeMagic(vm.runInContext('current.values',app.ctx),kind,'remove',1),false);
 assert.equal(app.ctx.openMagicLibrary(kind),false);assert.equal(app.ctx.addMagicFromLibrary(kind,'library-'+kind),false);assert.equal(app.ctx.applyReferenceEntry('library-'+kind,'37'),false);
 app.writes.length=0;const remove={dataset:{magicAction:'remove',magicKind:kind,magicIndex:'1'}};
 for(const handler of app.el('editor').listeners.click)handler({target:{closest:selector=>selector==='[data-magic-action]'?remove:null}});
 assert.equal(app.writes.length,0,'A stale remove action on a locked list does not save');
 for(const handler of app.el('editor').listeners.input)handler({target:{dataset:{key:config.prefix+'effect_1'},type:'text',value:'Blocked edit'}});
 assert.equal(JSON.stringify(vm.runInContext('current.values',app.ctx)),locked);
 assert.equal(app.ctx.createCharacterExport().values[config.lock],true);assert.equal(app.ctx.createLibraryBackup().characters[0].values[config.lock],true);
 assert(app.ctx.toggleMagicListLock(kind));assert(app.ctx.changeMagic(vm.runInContext('current.values',app.ctx),kind,'remove',1));
 assert.equal(vm.runInContext(`current.values['${config.prefix}name_35']`,app.ctx),'Library '+kind);assert.equal(vm.runInContext(`current.values['${config.prefix}effect_35']`,app.ctx),'Saved effect');
 assert.equal(vm.runInContext(`current.values['${config.prefix}name_36']`,app.ctx),undefined);
}
vm.runInContext('render();',app.ctx);const html=app.el('editor').innerHTML;assert(html.includes('id="magic-name-spell-1">spell 2</span>'));assert(html.includes('magic-summary-field'));assert(html.includes('35 spells'));assert(!html.includes('/ 20'));assert(!html.includes('/ 10'));
assert(app.ctx.magicReadOnly().includes('spell 35'));assert(app.ctx.magicReadOnly().includes('ritual 35'));assert(app.ctx.printMarkup().includes('Full text 35'));
const pages=app.ctx.printMarkup().split('<section class="print-page">').slice(1);assert.equal(pages.length,20,'Seventy entries continue onto eighteen magic sheets');for(const page of pages.slice(2))assert((page.match(/class="magic-readonly-record"/g)||[]).length<=4);
assert(app.ctx.toggleMagicListLock('spell'));assert.equal(app.ctx.openMagicLibrary('ritual'),true,'Spell and ritual locks are independent');
vm.runInContext('current.locked=true;',app.ctx);assert.equal(app.ctx.toggleMagicListLock('spell'),false);vm.runInContext('current.locked=false;',app.ctx);
app.ctx.persist();app=load(app.saved);assert(app.ctx.magicListLocked(vm.runInContext('current.values',app.ctx),'spell'));assert.equal(app.ctx.magicCount(vm.runInContext('current.values',app.ctx),'ritual'),35);
// Copy the actual recorded spell text, without inventing descriptions or altering the source.
const character={id:'original',locked:true,values:{name:'Asche',spells_count:3}};
for(const [i,name] of ['Addle-Coved','Imposter','Shadow Slip'].entries())for(const field of app.ctx.referenceFields('spell'))character.values['magic_'+field.key+'_'+(i+1)]=field.key==='name'?name:field.type==='select'?'':'Original '+field.key+' & <text>\nSecond line';
const original=JSON.stringify([character]),saved=new Map([['zweihander-forge-v1',original]]);app=load(saved);
let entries=JSON.parse(saved.get('zweihander-forge-reference-library-v1'));assert.equal(entries.length,3);assert.equal(saved.get('zweihander-forge-v1'),original,'Source character is preserved, including lock state');
for(const entry of entries){assert.equal(entry.library,'Core');assert.equal(entry.values.effect,'Original effect & <text>\nSecond line');assert.equal(entry.values.crit_fail,'Original crit_fail & <text>\nSecond line');}
assert(JSON.parse(saved.get('zweihander-forge-library-names-v1')).includes('Core'));
app=load(saved);assert.equal(JSON.parse(saved.get('zweihander-forge-reference-library-v1')).length,3,'Reload does not duplicate migrated spells');
assert(app.ctx.removeReferenceEntry(entries[0].id));app=load(saved);assert.equal(JSON.parse(saved.get('zweihander-forge-reference-library-v1')).length,2,'Later deliberate Library removal is respected');
const existing={id:'existing',kind:'spell',library:'Core',locked:true,values:entries[0].values};
const reuse=new Map([['zweihander-forge-v1',original],['zweihander-forge-reference-library-v1',JSON.stringify([existing])]]);app=load(reuse);entries=JSON.parse(reuse.get('zweihander-forge-reference-library-v1'));assert.equal(entries.length,3);assert(entries.some(entry=>entry.id==='existing'&&entry.locked));
for(const total of [0,1,4,5,8,9]){
 const values={name:'Print fixture'},spellCount=Math.min(3,total),ritualCount=total-spellCount;
 for(let i=1;i<=spellCount;i++)values['magic_name_'+i]='Print spell '+i;
 for(let i=1;i<=ritualCount;i++)values['ritual_name_'+i]='Print ritual '+i;
 app.ctx.printFixture=values;vm.runInContext('current.values=printFixture;overview();',app.ctx);
 for(const advancement of [false,true]){app.el('print-advancement').checked=advancement;const printed=app.ctx.printMarkup().split('<section class="print-page">').slice(1),magicPages=printed.slice(advancement?3:2);assert.equal(magicPages.length,Math.ceil(total/4));assert.equal(magicPages.reduce((count,page)=>count+(page.match(/class="magic-readonly-record"/g)||[]).length,0),total);for(const [i,page] of magicPages.entries())assert.equal((page.match(/class="magic-readonly-record"/g)||[]).length,Math.min(4,total-i*4));}
}
const priority={name:'Spells first'};
for(let i=1;i<=5;i++){priority['magic_name_'+i]='Priority spell '+i;priority['ritual_name_'+i]='Following ritual '+i;}
app.ctx.printFixture=priority;vm.runInContext('current.values=printFixture;overview();',app.ctx);
const names=sheet=>Array.from(sheet.matchAll(/<article class="magic-readonly-record"><h4>([^<]+)<\/h4>/g),match=>match[1]);
const prioritySheets=app.ctx.magicPrintSheets();assert.equal(prioritySheets.length,3);
for(const sheet of prioritySheets){assert.equal((sheet.match(/class="magic-readonly-grid magic-print-grid"/g)||[]).length,1,'Each printed page uses one combined grid');assert(!sheet.includes('sheet-panel'),'No outer panel border in printed magic');assert(!/<h3>(Magic|Spells|Rituals)/.test(sheet),'No outer heading in printed magic');}
assert.deepEqual(names(prioritySheets[0]),['Priority spell 1','Priority spell 2','Priority spell 3','Priority spell 4']);
assert.deepEqual(names(prioritySheets[1]),['Priority spell 5','Following ritual 1 (Ritual)','Following ritual 2 (Ritual)','Following ritual 3 (Ritual)']);
assert.deepEqual(names(prioritySheets[2]),['Following ritual 4 (Ritual)','Following ritual 5 (Ritual)']);
assert(prioritySheets[1].includes('<dl class="magic-ritual-details">'));assert(!app.ctx.magicReadOnly().includes('Following ritual 1 (Ritual)'),'Ritual suffix is print-only');
vm.runInContext("current.values.ritual_material_1='Black candles & smelling salts';current.values.ritual_conditions_1='Corpses must be nearby';",app.ctx);
const ritualPrint=app.ctx.magicPrintSheets().join('');assert(ritualPrint.includes('<dt>Materials</dt><dd>Black candles &amp; smelling salts</dd>'));assert(ritualPrint.includes('<dt>Conditions</dt><dd>Corpses must be nearby</dd>'));
for(const advancement of [false,true]){app.el('print-advancement').checked=advancement;const printed=app.ctx.printMarkup().split('<section class="print-page">').slice(advancement?4:3);assert.deepEqual(printed.flatMap(names),Array.from(prioritySheets).flatMap(names));}
console.log('Passed: compact magic name lists, unlimited additions, four-entry print pagination, all spells before rituals across pages, full-text removal shifts, persisted list locks, saved-spell Library migration and duplicate/removal preservation.');
