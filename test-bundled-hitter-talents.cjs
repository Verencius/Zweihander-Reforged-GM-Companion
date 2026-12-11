const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=['schema.js','hitter-talents.js','app.js'].map(file=>fs.readFileSync(file,'utf8')).join('\n');
function load(store=new Map()){
 const elements=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',value:'',removeAttribute(){},addEventListener(){}});return elements.get(id);};
 const ctx={document:{getElementById:el},localStorage:{getItem:key=>store.get(key)??null,setItem:(key,value)=>store.set(key,value)},window:{addEventListener(){}}};vm.createContext(ctx);vm.runInContext(source,ctx);return {ctx,store,el};
}
let app=load();const entries=JSON.parse(app.store.get('zweihander-forge-reference-library-v1'));
assert.equal(entries.length,6);assert.equal(new Set(entries.map(e=>e.id)).size,6);
assert.deepEqual(entries.map(e=>e.values.name),['Hitter Type (Choke-up)','Hitter Type (Contact)','Hitter Type (Lead-off)','Hitter Type (Power)','Hitter Type (Pull)','Hitter Type (Switch)']);
assert(entries.every(e=>e.kind==='talent'&&e.library==='Core'&&e.locked&&e.values.talent_type==='professional'&&e.values.description.trim()));
assert.equal(entries[0].values.description,'Add the Punishing and Reach Qualities to a basebrawl mace.');assert(entries[3].values.description.includes('you “hit” the ammo back'));
const lead=entries[2];assert(app.ctx.applyReferenceEntry(lead.id,'basic:profession_talent'));assert.equal(app.ctx.applyReferenceEntry(entries[0].id,'intermediate:ancestral_talent'),false);
assert.equal(vm.runInContext('current.values.profession_basic_profession_talent_desc',app.ctx),lead.values.description);
vm.runInContext("current.values.profession_basic_toggle_8=true;current.values.weapon_name_1='Basebrawl Mace';current.values.weapon_active_1=true;current.values.hitter_lead_off_hits=2;",app.ctx);
assert.equal(vm.runInContext('calculate(current.values).hitterLeadOffEligible',app.ctx),true);assert.equal(vm.runInContext('calculate(current.values).hitterLeadOffBonus',app.ctx),6);
assert.equal(app.ctx.createLibraryBackup().referenceLibrary.length,6);assert.equal(app.ctx.createReferenceLibraryExport('Core').entries.length,6);
vm.runInContext("tab='Library';referenceSearch='Hitter Type';render();",app.ctx);assert(app.el('editor').innerHTML.includes('Hitter Type (Switch)'));
app=load(app.store);assert.equal(vm.runInContext('referenceEntries.length',app.ctx),6);
vm.runInContext("referenceEntries[0].locked=false;referenceEntries[0].values.description='My revision';referenceEntries=referenceEntries.filter(e=>e.values.name!=='Hitter Type (Pull)');persist();",app.ctx);
app=load(app.store);assert.equal(vm.runInContext('referenceEntries.length',app.ctx),5);assert.equal(vm.runInContext('referenceEntries[0].locked',app.ctx),false);assert.equal(vm.runInContext('referenceEntries[0].values.description',app.ctx),'My revision');
const existing=[{...lead,id:'existing-lead',locked:false,values:{...lead.values,name:'Hitter Type (Lead-Off)'}},{...lead,id:'custom-lead',library:'Homebrew',locked:false,values:{...lead.values,description:'My custom effect'}},{...lead,id:'general-lead',locked:false,values:{...lead.values,talent_type:'general'}}];
const upgraded=load(new Map([['zweihander-forge-reference-library-v1',JSON.stringify(existing)]]));
assert.equal(vm.runInContext('referenceEntries.length',upgraded.ctx),8);assert.equal(vm.runInContext("referenceEntries.find(e=>e.id==='existing-lead').locked",upgraded.ctx),true);assert.equal(vm.runInContext("referenceEntries.find(e=>e.id==='custom-lead').locked",upgraded.ctx),false);assert.equal(vm.runInContext("referenceEntries.find(e=>e.id==='general-lead').locked",upgraded.ctx),false);
const bundle=fs.readFileSync('Character Forge.html','utf8');assert(bundle.includes('const BUNDLED_HITTER_TALENTS'));assert(!bundle.includes('src="hitter-talents.js"'));
console.log('Passed: six locked Core Hitter Type Professional Talents, supplied effects, professional imports and existing Lead-off calculation, duplicate reuse, custom data preservation, reloads, exports/backups and offline bundle.');
