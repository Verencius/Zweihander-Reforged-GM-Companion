const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const schema=fs.readFileSync('schema.js','utf8'),general=fs.readFileSync('general-talents.js','utf8'),human=fs.readFileSync('human-talents.js','utf8'),source=fs.readFileSync('app.js','utf8');
const catalogContext={};vm.createContext(catalogContext);vm.runInContext(human+';globalThis.catalog=BUNDLED_HUMAN_TALENTS;',catalogContext);
const catalog=JSON.parse(JSON.stringify(catalogContext.catalog));
assert.equal(catalog.entries.length,50);assert.equal(new Set(catalog.entries.map(e=>e.id)).size,50);
assert(catalog.entries.every(e=>e.kind==='talent'&&e.library==='Core'&&e.locked&&e.values.talent_type==='ancestral'&&e.values.ancestry==='Human'&&e.values.description.trim()));
function load(store=new Map()){
 const elements=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',value:'',removeAttribute(){},addEventListener(){}});return elements.get(id);};
 const ctx={document:{getElementById:el},localStorage:{getItem:key=>store.get(key)??null,setItem:(key,value)=>store.set(key,value)},window:{addEventListener(){}}};vm.createContext(ctx);vm.runInContext(schema+'\n'+general+'\n'+human+'\n'+source,ctx);return {ctx,el,store};
}
const matching={...catalog.entries[0],id:'existing-adventurous',locked:false,values:{...catalog.entries[0].values}};delete matching.values.ancestry;
const custom={...catalog.entries[1],id:'custom-spellcraft',library:'Homebrew',locked:false,values:{...catalog.entries[1].values,description:'My custom effect'}};
const store=new Map([['zweihander-forge-reference-library-v1',JSON.stringify([matching,custom])],['zweihander-forge-v1',JSON.stringify([{id:'survivor',locked:false,values:{name:'Existing survivor'}}])]]),characterBefore=store.get('zweihander-forge-v1');
let app=load(store),entries=JSON.parse(store.get('zweihander-forge-reference-library-v1'));
assert.equal(entries.length,120);assert.equal(entries.find(e=>e.id===matching.id).values.ancestry,'Human');assert.equal(entries.find(e=>e.id===matching.id).locked,true);
assert.equal(entries.find(e=>e.id===custom.id).locked,false);assert.equal(entries.find(e=>e.id===custom.id).values.description,'My custom effect');assert.equal(store.get('zweihander-forge-v1'),characterBefore);
const forged=entries.find(e=>e.values.name==='Forged in Battle');assert(app.ctx.applyReferenceEntry(forged.id,'basic:ancestral_talent'));
assert.equal(vm.runInContext('current.values.profession_basic_ancestral_talent',app.ctx),'Forged in Battle');assert.equal(vm.runInContext('current.values.profession_basic_ancestral_talent_desc',app.ctx),forged.values.description);
assert.equal(app.ctx.createLibraryBackup().referenceLibrary.filter(e=>e.values.ancestry==='Human'&&e.library==='Core').length,50);
assert.equal(app.ctx.createReferenceLibraryExport('Core').entries.filter(e=>e.values.ancestry==='Human').length,50);
vm.runInContext("tab='Library';referenceSearch='Human';render();",app.ctx);assert(app.el('editor').innerHTML.includes('Winter King'));assert(app.el('editor').innerHTML.includes('Ancestry (optional)'));
app=load(store);assert.equal(vm.runInContext('referenceEntries.length',app.ctx),120);
vm.runInContext("referenceEntries.find(e=>e.id==='existing-adventurous').locked=false;referenceEntries.find(e=>e.id==='existing-adventurous').values.description='Later revision';referenceEntries=referenceEntries.filter(e=>e.values.name!=='Danger Sense');persist();",app.ctx);
app=load(store);assert.equal(vm.runInContext('referenceEntries.length',app.ctx),119);assert.equal(vm.runInContext("referenceEntries.find(e=>e.id==='existing-adventurous').values.description",app.ctx),'Later revision');assert.equal(vm.runInContext("referenceEntries.find(e=>e.id==='existing-adventurous').locked",app.ctx),false);
const collision=app.ctx.mergeBundledTalents([{id:catalog.entries[0].id,kind:'spell',values:{name:'Keep my spell'}}],catalog.entries,'ancestral');assert.equal(collision.added,50);assert.equal(new Set(collision.entries.map(e=>e.id)).size,51);
const fresh=load();assert.equal(vm.runInContext('referenceEntries.length',fresh.ctx),119);
console.log('Passed: 50 supplied Human Ancestral Talents, Core locks and ancestry, compatible imports, exact-match reuse, custom data preservation, exports/backups and one-time startup import.');
