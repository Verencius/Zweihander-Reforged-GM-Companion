const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const elements=new Map(),saved=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',value:'',listeners:{},removeAttribute(){},addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}});return elements.get(id);};
const ctx={document:{getElementById:el},localStorage:{getItem(){return null},setItem:(key,value)=>saved.set(key,value)},window:{addEventListener(){}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('schema.js','utf8')+'\n'+fs.readFileSync('app.js','utf8'),ctx);
function save(kind,values){ctx.newReferenceEntry(kind);ctx.fixture=values;vm.runInContext('Object.assign(referenceDraft.values,fixture);',ctx);assert(ctx.saveReferenceEntry());return vm.runInContext('referenceEntries.at(-1).id',ctx);}
const professional=save('talent',{name:'Hitter Type (Lead-Off)',talent_type:'professional',description:'The Library professional effect'});
const ancestral=save('talent',{name:'Big Folk',talent_type:'ancestral',description:'An ancestral effect'});
const general=save('talent',{name:'Hard To Kill',talent_type:'general',description:'A general effect'});
vm.runInContext("tab='Library';",ctx);ctx.newReferenceEntry('profession');
let html=el('editor').innerHTML;
assert(/<select[^>]*data-reference-field="profession_talent"/.test(html),'Professional Talent is a Library dropdown');
assert(html.includes('Hitter Type (Lead-Off)'));for(const key of ['profession_talent_desc','ancestral_talent','ancestral_talent_desc'])assert(!html.includes('data-reference-field="'+key+'"'),'Removed profession-template input: '+key);
assert.equal(ctx.referenceEditorFields('profession').find(field=>field.key==='attribute').label,'Attribute');
for(let slot=1;slot<=3;slot++){assert(new RegExp('<select[^>]*data-reference-field="talent_'+slot+'"').test(html));assert(!html.includes('data-reference-field="talent_'+slot+'_desc"'));const options=ctx.referenceEditorFields('profession').find(field=>field.key==='talent_'+slot).options;assert(options.some(option=>option.value===general));assert(!options.some(option=>option.value===ancestral),'Only General Talents appear');}
vm.runInContext("Object.assign(referenceDraft.values,{name:'Mace Adept',skill_1:'Melee',attribute:'Combat +5%',bonus_1:'Brawn',profession_talent:'Hitter Type (Lead-Off)',profession_talent_desc:'Old description',ancestral_talent:'Legacy template ancestral',ancestral_talent_desc:'Legacy description'});",ctx);
vm.runInContext("for(let slot=1;slot<=3;slot++){referenceDraft.values['talent_'+slot]='Hard To Kill';referenceDraft.values['talent_'+slot+'_desc']='Old General description';}",ctx);
assert(ctx.saveReferenceEntry());const profession=vm.runInContext('referenceEntries.at(-1).id',ctx);
assert.equal(vm.runInContext('referenceEntries.at(-1).values.profession_talent_desc',ctx),'The Library professional effect');
for(let slot=1;slot<=3;slot++)assert.equal(vm.runInContext('referenceEntries.at(-1).values.talent_'+slot+'_desc',ctx),'A general effect');
const backup=ctx.createLibraryBackup();assert.equal(backup.referenceLibrary.at(-1).values.ancestral_talent,'Legacy template ancestral','Older stored fields remain backup compatible');
assert.equal(ctx.validateReferenceEntries(backup.referenceLibrary).length,4);
vm.runInContext("current.values.profession_basic_ancestral_talent='Player choice';current.values.profession_basic_ancestral_talent_desc='Keep this';current.values.profession_basic_toggle_9=true;tab='Advancement';render();",ctx);
assert(el('editor').innerHTML.includes('aria-label="Add Professional Talent from Library"'));assert(el('editor').innerHTML.includes('aria-label="Clear Skill Rank 1"'));
assert(ctx.openAdvanceLibrary('basic','profession'));assert(el('editor').innerHTML.includes('id="advance-library-basic-profession"'));
assert(ctx.addAdvanceFromLibrary('basic','profession',profession));assert.equal(vm.runInContext('current.values.profession_basic_name',ctx),'Mace Adept');
assert.equal(vm.runInContext('current.values.profession_basic_ancestral_talent',ctx),'Player choice');assert.equal(vm.runInContext('current.values.profession_basic_ancestral_talent_desc',ctx),'Keep this');assert.equal(vm.runInContext('current.values.profession_basic_toggle_9',ctx),true);
assert.equal(vm.runInContext('current.values.profession_basic_profession_talent_desc',ctx),'The Library professional effect');assert.equal(vm.runInContext('current.values.profession_basic_toggle_8',ctx),false);
for(let slot=1;slot<=3;slot++){assert.equal(vm.runInContext('current.values.profession_basic_talent_'+slot+'_desc',ctx),'A general effect');assert.equal(vm.runInContext('current.values.profession_basic_toggle_'+(15+slot),ctx),false);}
assert.equal(ctx.addAdvanceFromLibrary('basic','profession',profession),false,'A populated profession tier is protected');
assert.deepEqual(Array.from(ctx.advanceLibraryEntries('profession_talent'),entry=>entry.id),[professional]);assert.deepEqual(Array.from(ctx.advanceLibraryEntries('ancestral_talent'),entry=>entry.id),[ancestral]);
assert.equal(ctx.addAdvanceFromLibrary('basic','profession_talent',ancestral),false,'Talent type is checked');
for(const [row,id,value,toggle] of [['profession_talent',professional,'Hitter Type (Lead-Off)',8],['ancestral_talent',ancestral,'Big Folk',9],['talent_1',general,'Hard To Kill',16],['skill_1',profession,'Melee',1],['attribute',profession,'Combat +5%',7],['bonus_1',profession,'Brawn',10]]){
 vm.runInContext('current.values.profession_basic_toggle_'+toggle+'=true;',ctx);
 assert(ctx.addAdvanceFromLibrary('basic',row,id));assert.equal(vm.runInContext('current.values.profession_basic_'+row,ctx),value);assert.equal(vm.runInContext('current.values.profession_basic_toggle_'+toggle,ctx),false,'Imported row is unpurchased');
 assert(ctx.clearAdvanceRow('basic',row));assert.equal(vm.runInContext('current.values.profession_basic_'+row,ctx),row.includes('talent')?'':'None');assert.equal(vm.runInContext('current.values.profession_basic_toggle_'+toggle,ctx),false);
 if(row.includes('talent'))assert.equal(vm.runInContext('current.values.profession_basic_'+row+'_desc',ctx),'');
}
ctx.toggleReferenceLock(general);assert(ctx.addAdvanceFromLibrary('basic','talent_2',general),'Locked reference entries can still be imported');
vm.runInContext('current.locked=true;render();',ctx);assert.equal(ctx.openAdvanceLibrary('basic','talent_1'),false);assert.equal(ctx.addAdvanceFromLibrary('basic','talent_1',general),false);assert.equal(ctx.clearAdvanceRow('basic','profession'),false);
assert(/data-advance-library="open"[^>]*disabled/.test(el('editor').innerHTML));assert(/data-advance-library="clear"[^>]*disabled/.test(el('editor').innerHTML));
vm.runInContext('current.locked=false;',ctx);assert.equal(ctx.clearAdvanceRow('invalid','profession'),false);assert.equal(ctx.clearAdvanceRow('basic','invalid'),false);
assert(ctx.clearAdvanceRow('basic','profession'));assert.equal(vm.runInContext('current.values.profession_basic_name',ctx),'');assert.equal(vm.runInContext('current.values.profession_basic_ancestral_talent',ctx),'');
assert.equal(JSON.parse(saved.get('zweihander-forge-v1'))[0].values.profession_basic_name,'');assert(!ctx.printMarkup().includes('data-advance-library'));
console.log('Passed: Advancement row Library imports/clears, type/lock/purchase guards, profession talent dropdown/descriptions, ancestral choice preservation and backward-compatible templates.');
