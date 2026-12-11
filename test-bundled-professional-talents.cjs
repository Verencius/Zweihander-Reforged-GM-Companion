const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const scripts=[...fs.readFileSync('index.html','utf8').matchAll(/<script src="([^"]+)"><\/script>/g)].map(match=>match[1]);
const source=scripts.map(file=>fs.readFileSync(file,'utf8')).join('\n');
const data={};vm.createContext(data);vm.runInContext(fs.readFileSync('professional-talents.js','utf8')+';globalThis.catalog=BUNDLED_PROFESSIONAL_TALENTS',data);const catalog=JSON.parse(JSON.stringify(data.catalog));
assert.equal(catalog.entries.length,52);assert.equal(new Set(catalog.entries.map(e=>e.id)).size,52);
assert(catalog.entries.every(e=>e.kind==='talent'&&e.library==='Core'&&e.locked&&e.values.talent_type==='professional'));
assert.deepEqual(catalog.skipped.map(item=>item.name),['Wrestling Style']);
assert(catalog.entries.every(e=>!/&amp;|&gt;|\[\d+\]/.test(e.values.name+' '+e.values.description)));
assert(catalog.entries.find(e=>e.values.name==='Town Gossip').values.description.includes('>10 silver'));assert(catalog.entries.find(e=>e.values.name==='Confidence Trick').values.description.includes('[FB]'));
function load(store=new Map()){
 const elements=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',value:'',removeAttribute(){},addEventListener(){}});return elements.get(id);};
 const ctx={document:{getElementById:el},localStorage:{getItem:key=>store.get(key)??null,setItem:(key,value)=>store.set(key,value)},window:{addEventListener(){}}};vm.createContext(ctx);vm.runInContext(source,ctx);return {ctx,store,el};
}
const entry=name=>catalog.entries.find(e=>e.values.name===name),copy=(name,id,values={},extra={})=>({...entry(name),id,locked:false,...extra,values:{...entry(name).values,...values}});
const existing=[
 copy('Method Acting','existing-method',{name:'METHOD ACTING'}),
 copy('Turn The Other Cheek','other-category',{talent_type:'general'}),
 copy('Field Of Study','variant-field',{name:'Field Of Study (Rural)'}),
 copy('By Hook Or By Crook','custom-hook',{description:'My different effect'},{library:'Custom'}),
 copy('Stand & Deliver','existing-stand',{name:'Stand and Deliver'}),
 {id:entry('See The Future').id,kind:'spell',library:'Custom',values:{name:'Keep my spell'}},
 {id:'piper-spell',kind:'spell',library:'Core',values:{name:'Pay The Piper'}}
];
const store=new Map([['zweihander-forge-reference-library-v1',JSON.stringify(existing)],['zweihander-forge-v1',JSON.stringify([{id:'survivor',values:{name:'Keep my character'}}])]]),characterBefore=store.get('zweihander-forge-v1');
let app=load(store),entries=JSON.parse(store.get('zweihander-forge-reference-library-v1')),report=JSON.parse(store.get('zweihander-forge-professional-import-report-v1'));
assert.equal(report.added.length,47);assert.deepEqual(report.existing,['Method Acting','Stand & Deliver']);assert.equal(report.skipped.length,4);
for(const name of ['Turn The Other Cheek','Field Of Study','By Hook Or By Crook'])assert(report.skipped.some(item=>item.name===name));
assert(report.skipped.find(item=>item.name==='Turn The Other Cheek').reason.includes('General'));assert(report.skipped.find(item=>item.name==='By Hook Or By Crook').reason.includes('Custom'));
for(const original of existing){const kept=entries.find(e=>e.id===original.id);assert.equal(kept.values.name,original.values.name);assert.equal(kept.values.description??'',original.values.description??'');assert.equal(kept.locked,original.locked===true);}
assert.equal(entries.filter(e=>e.values.name==='Field Of Study').length,0);assert.equal(entries.filter(e=>e.values.name==='By Hook Or By Crook').length,1);assert.equal(entries.find(e=>e.id==='custom-hook').values.description,'My different effect');
assert(entries.some(e=>e.values.name==='See The Future'&&e.id===entry('See The Future').id+'-2'));assert.equal(new Set(entries.map(e=>e.id)).size,entries.length);
assert.equal(store.get('zweihander-forge-v1'),characterBefore);assert(entries.some(e=>e.kind==='talent'&&e.values.name==='Pay The Piper'));
assert(!entries.some(e=>e.values.name==='Wrestling Style'));assert(entries.some(e=>e.values.name==='Salt Of The Earth'&&e.values.talent_type==='professional'));
vm.runInContext("tab='Library';render();",app.ctx);assert(!app.el('editor').innerHTML.includes('reference-import-report'));assert(!app.el('editor').innerHTML.includes('Skipped talents'));assert(!app.el('editor').innerHTML.includes('Professional Talents import:'));assert(!app.el('editor').innerHTML.includes('By Hook Or By Crook'));
const fair=entries.find(e=>e.values.name==='Fair Share');assert(app.ctx.applyReferenceEntry(fair.id,'basic:profession_talent'));assert.equal(vm.runInContext('current.values.profession_basic_profession_talent_desc',app.ctx),fair.values.description);assert.equal(app.ctx.applyReferenceEntry(fair.id,'intermediate:talent_1'),false);
assert(app.ctx.createLibraryBackup().referenceLibrary.some(e=>e.id===fair.id));assert(app.ctx.createReferenceLibraryExport('Core').entries.some(e=>e.id===fair.id));
const count=entries.length;app=load(store);assert.equal(vm.runInContext('referenceEntries.length',app.ctx),count);assert.equal(JSON.parse(store.get('zweihander-forge-professional-import-report-v1')).added.length,47);
vm.runInContext("referenceEntries.find(e=>e.values.name==='Fair Share').locked=false;referenceEntries.find(e=>e.values.name==='Fair Share').values.description='Later revision';referenceEntries=referenceEntries.filter(e=>e.values.name!=='First Blood');persist();",app.ctx);
app=load(store);assert.equal(vm.runInContext('referenceEntries.length',app.ctx),count-1);assert.equal(vm.runInContext("referenceEntries.find(e=>e.values.name==='Fair Share').locked",app.ctx),false);assert.equal(vm.runInContext("referenceEntries.find(e=>e.values.name==='Fair Share').values.description",app.ctx),'Later revision');
const fresh=load();assert.equal(vm.runInContext("referenceEntries.filter(entry=>entry.kind==='talent').length",fresh.ctx),357);const freshReport=JSON.parse(fresh.store.get('zweihander-forge-professional-import-report-v1'));assert.equal(freshReport.added.length,52);assert.equal(freshReport.skipped.length,1);
const bundle=fs.readFileSync('Character Forge.html','utf8');assert(bundle.includes('const BUNDLED_PROFESSIONAL_TALENTS'));assert(!bundle.includes('src="professional-talents.js"'));
console.log('Passed: 52 eligible Professional Talents, variant/category exclusions, name-only deduplication across libraries, conflict reports, preserved custom entries/locks/characters, one-time import, reuse, backups and offline bundle.');
