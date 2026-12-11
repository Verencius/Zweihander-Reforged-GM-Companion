const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const nodes=new Map(),saved=[],events={},classes=new Set();let printCalls=0;
const el=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',value:'',style:{},listeners:{},addEventListener(type,handler){(this.listeners[type]??=[]).push(handler)},removeAttribute(){},remove(){nodes.delete(id)},querySelectorAll(){return []}});return nodes.get(id)};
const noteBody={style:{},scrollHeight:700,scrollWidth:250},notePage={clientWidth:288,clientHeight:288,querySelector(){return noteBody}};
el('print-root').querySelectorAll=selector=>selector==='.tracker-note-page'?[notePage]:[];
const ctx={document:{title:'Character Forge',body:{classList:{toggle(){},add(...c){c.forEach(x=>classes.add(x))},remove(...c){c.forEach(x=>classes.delete(x))}}},head:{appendChild(node){nodes.set(node.id,node)}},createElement(){return {remove(){nodes.delete(this.id)}}},getElementById:el,querySelectorAll(){return []}},localStorage:{getItem(){return null},setItem(key,value){saved.push({key,value})}},window:{addEventListener(type,handler){events[type]=handler},print(){printCalls++;events.beforeprint();assert.equal((el('print-root').innerHTML.match(/class="tracker-note-page"/g)||[]).length,2);events.afterprint()}},requestAnimationFrame(fn){fn()}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('schema.js','utf8')+'\n'+fs.readFileSync('app.js','utf8'),ctx);
assert(ctx.addConditionTracker());assert.equal(ctx.conditionTrackers().length,1);
assert(ctx.editConditionTracker(0,'duration',39));assert(ctx.editConditionTracker(0,'elapsed',10));assert.equal(ctx.conditionTrackers()[0].elapsed,10);
assert(ctx.editConditionTracker(0,'type','injury'));assert(ctx.editConditionTracker(0,'name','<b>Cut</b>'));assert(ctx.editConditionTracker(0,'description','Bandage daily\nRest.'));
let item=ctx.conditionTrackers()[0];assert.equal(item.duration,39);let boxes=ctx.trackerDayBoxes(item,0);assert.equal((boxes.match(/type="checkbox"/g)||[]).length,39);assert.equal((boxes.match(/ checked/g)||[]).length,10);
assert(ctx.editConditionTracker(0,'duration',4));assert.equal(ctx.conditionTrackers()[0].elapsed,4);assert(ctx.editConditionTracker(0,'elapsed',-5));assert.equal(ctx.conditionTrackers()[0].elapsed,0);assert(ctx.editConditionTracker(0,'duration',0));assert.equal(ctx.conditionTrackers()[0].duration,1);
assert(ctx.editConditionTracker(0,'duration',99));assert.equal(ctx.conditionTrackers()[0].duration,39);
const markup=ctx.trackerNoteMarkup(ctx.conditionTrackers()[0]);assert(markup.includes('&lt;b&gt;Cut&lt;/b&gt;'));assert(!markup.includes('<b>Cut</b>'));assert(markup.includes('Bandage daily\nRest.'));assert.equal((markup.match(/tracker-day-print /g)||[]).length,39);
const backup=ctx.createLibraryBackup();assert.equal(JSON.parse(backup.characters[0].values.condition_trackers).length,1);const restored=ctx.planBackupRestore(backup,[],[]);assert.equal(ctx.conditionTrackers(restored.characters[0].values)[0].name,'<b>Cut</b>');assert.equal(ctx.conditionTrackers(restored.characters[0].values)[0].duration,39);assert(saved.some(s=>s.value.includes('condition_trackers')));
assert(ctx.addConditionTracker());assert(ctx.editConditionTracker(1,'name','Second tracker'));vm.runInContext('current.locked=true',ctx);assert.equal(ctx.addConditionTracker(),false);assert.equal(ctx.editConditionTracker(0,'elapsed',3),false);assert.equal(ctx.removeConditionTracker(0),false);assert(ctx.trackersLayout().includes('disabled'));
assert(ctx.printConditionTrackers());assert.equal(printCalls,1);assert.equal(ctx.document.title,'Character Forge');assert(!classes.has('tracker-printing'));assert(!nodes.has('tracker-paper-size'));assert.equal(vm.runInContext('trackerPrintItem',ctx),null);assert.equal(el('print-root').innerHTML,'');assert(Number(noteBody.style.transform.slice(6,-1))<1);
ctx.preparePrint();assert(el('print-root').innerHTML.includes('class="print-page"'));assert(!el('print-root').innerHTML.includes('tracker-note-page'));events.afterprint();
vm.runInContext('current.locked=false',ctx);assert(ctx.removeConditionTracker(0));assert.equal(ctx.conditionTrackers().length,1);assert(ctx.removeConditionTracker(0));assert.equal(ctx.printConditionTrackers(),false);
assert.equal(ctx.conditionTrackers({condition_trackers:'invalid'}).length,0);assert.equal(ctx.conditionTrackers({condition_trackers:'{}'}).length,0);
const css=fs.readFileSync('style.css','utf8');assert(css.includes('width:76.2mm;height:76.2mm'));assert(css.includes('body.tracker-printing #print-root'));
console.log('Passed: condition trackers, 1–39 day limits, contiguous progress, persistence/backups, locks, escaped note text, print fitting and print cleanup.');

vm.runInContext("current.values.condition_trackers=JSON.stringify([{name:'Smog sickness',type:'affliction',duration:33,elapsed:3,description:'Rest daily'}]);overview();",ctx);const overview=el('overview').innerHTML;assert(overview.includes('Smog sickness (3 / 33)'));assert(overview.includes('Rest daily'));assert(!overview.includes('data-create-condition-tracker'));assert(overview.includes('Add from Library'));assert(ctx.printMarkup().includes('Smog sickness (3 / 33)'));

for(const count of [1,2,6,7,33,100]){const layout=ctx.trackerSheetLayout(count,718,1046);assert(layout.width*layout.scale<=718.001);assert(layout.height*layout.scale<=1046.001);assert(layout.scale<=1);assert(layout.columns>=1);}assert.equal(ctx.trackerSheetLayout(6,718,1046).scale,1);
console.log('Passed: all tracker notes fit one A4 sheet; six notes keep their 3-inch size.');

el('print-affliction-trackers').checked=false;assert(!ctx.printMarkup().includes('class="tracker-notes-sheet"'));
el('print-affliction-trackers').checked=true;const fullPrint=ctx.printMarkup();assert.equal((fullPrint.match(/class="tracker-notes-sheet"/g)||[]).length,1);assert.equal((fullPrint.match(/class="tracker-note-page"/g)||[]).length,1);
vm.runInContext("current.values.condition_trackers='[]';overview();",ctx);assert(!ctx.printMarkup().includes('class="tracker-notes-sheet"'));
console.log('Passed: optional tracker sheet appends to character export only when notes exist.');
