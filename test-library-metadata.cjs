const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('schema.js','utf8')+'\n'+fs.readFileSync('app.js','utf8'),metadataKey='zweihander-forge-library-metadata-v1';
function load(saved=new Map()){
 const elements=new Map(),writes=[],el=id=>{if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',value:'',listeners:{},removeAttribute(){},addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}});return elements.get(id);};
 const ctx={document:{getElementById:el},localStorage:{getItem:key=>saved.get(key)??null,setItem:(key,value)=>{writes.push(key);saved.set(key,value);}},window:{addEventListener(){},confirm(){return true;}}};
 vm.createContext(ctx);vm.runInContext(source,ctx);return {ctx,el,saved,writes,records:()=>JSON.parse(saved.get(metadataKey))};
}
const legacy=new Map([['zweihander-forge-library-names-v1','["Core","Old Homebrew"]']]);
let app=load(legacy),core=app.records().find(r=>r.name==='Core');
assert.equal(core.author,'Zweihander Reforged');assert.equal(core.version,vm.runInContext('DATABASE.catalogVersion',app.ctx));assert.equal(core.updatedAt,'2026-12-04');
assert.deepEqual(app.records().find(r=>r.name==='Old Homebrew'),{name:'Old Homebrew',author:'',version:'',updatedAt:''});
assert(app.ctx.loadedLibrariesLayout().includes('Not recorded'));assert(app.ctx.loadedLibrariesLayout().includes('Old Homebrew'));
assert.equal(app.ctx.saveLibraryMetadata('Core','Someone else','99'),false);
app.ctx.createReferenceLibrary('My <Library>');
let record=app.records().find(r=>r.name==='My <Library>');assert(Number.isFinite(Date.parse(record.updatedAt)));
assert(app.ctx.saveLibraryMetadata('My <Library>','Author & <name>','2.3-beta'));record=app.records().find(r=>r.name==='My <Library>');
assert.equal(record.author,'Author & <name>');assert.equal(record.version,'2.3-beta');
let html=app.ctx.loadedLibrariesLayout();assert(html.includes('My &lt;Library&gt;'));assert(html.includes('Author &amp; &lt;name&gt;'));assert(!html.includes('Author & <name>'));assert(html.includes('datetime="'+record.updatedAt+'"'));
// Metadata controls use the delegated UI handlers, including stale-form lock guards.
vm.runInContext("tab='Library';render();",app.ctx);
const edit={dataset:{libraryMetadataEdit:'My <Library>'}};
for(const handler of app.el('editor').listeners.click)handler({target:{closest:selector=>selector==='[data-library-metadata-edit]'?edit:null}});
assert(app.el('editor').innerHTML.includes('reference-library-metadata-form'));assert(app.el('editor').innerHTML.includes('Author &amp; &lt;name&gt;'));
app.el('library-metadata-author').value='Revised author';app.el('library-metadata-version').value='3';
for(const handler of app.el('editor').listeners.submit)handler({target:{id:'reference-library-metadata-form'},preventDefault(){}});
assert.equal(app.records().find(r=>r.name==='My <Library>').author,'Revised author');
assert(app.ctx.toggleReferenceLibraryLock('My <Library>'));const lockedMetadata=JSON.stringify(app.records());
assert.equal(app.ctx.saveLibraryMetadata('My <Library>','Blocked','4'),false);assert.equal(JSON.stringify(app.records()),lockedMetadata);
assert(app.ctx.toggleReferenceLibraryLock('My <Library>'));
vm.runInContext("referenceLibraryMetadata.find(r=>r.name==='My <Library>').updatedAt='2000-01-01';",app.ctx);
app.ctx.newReferenceEntry('ritual');app.ctx.editReferenceDraftField('name','Shared ritual');app.ctx.editReferenceDraftField('conditions','Only at dusk');assert(app.ctx.saveReferenceEntry());
record=app.records().find(r=>r.name==='My <Library>');assert.notEqual(record.updatedAt,'2000-01-01');assert.equal(record.version,'3','Content edits preserve the author-defined version');
const beforeCharacterSave=record.updatedAt;app.ctx.persist();assert.equal(app.records().find(r=>r.name==='My <Library>').updatedAt,beforeCharacterSave,'Unrelated character saves do not change library timestamps');
const exported=app.ctx.createReferenceLibraryExport('My <Library>');assert.equal(exported.libraryMetadata.length,1);assert.equal(exported.libraryMetadata[0].author,'Revised author');assert.equal(exported.entries[0].values.conditions,'Only at dusk');
const backup=app.ctx.createLibraryBackup();assert.equal(backup.referenceLibraryMetadata.length,3);
app=load(legacy);assert.equal(app.records().find(r=>r.name==='My <Library>').version,'3');assert.equal(app.records().find(r=>r.name==='My <Library>').updatedAt,beforeCharacterSave);
const fresh=load();assert(fresh.ctx.restoreLibraryBackup(backup));assert.equal(fresh.records().find(r=>r.name==='My <Library>').author,'Revised author');assert.equal(fresh.records().find(r=>r.name==='My <Library>').updatedAt,beforeCharacterSave);
assert.equal(fresh.records().find(r=>r.name==='Core').author,'Zweihander Reforged');
fresh.ctx.saveLibraryMetadata('My <Library>','Keep local','local');assert.equal(fresh.ctx.planBackupRestore(backup).referenceLibraryMetadata.find(r=>r.name==='My <Library>').author,'Keep local','Restore preserves existing populated metadata');
const oldBackup={...backup};delete oldBackup.referenceLibraryMetadata;assert.doesNotThrow(()=>fresh.ctx.planBackupRestore(oldBackup));
for(const invalid of [{name:'Bad',author:123},{name:'Bad',version:{}},{name:'Bad',updatedAt:'yesterday'},{name:'Bad',updatedAt:'2026-12-03T00:00:00Z',author:'x'.repeat(201)}]){
 fresh.writes.length=0;assert.throws(()=>fresh.ctx.planBackupRestore({...backup,referenceLibraryMetadata:[invalid]}),/library/i);assert.equal(fresh.writes.length,0);
}
assert.throws(()=>fresh.ctx.validateLibraryMetadata([{name:'Same'},{name:'same'}]),/Duplicate/);
const schema=JSON.parse(fs.readFileSync('database-schema.json','utf8'));assert(schema.properties.libraryMetadata);assert(schema.$defs.libraryMetadata.properties.author);
console.log('Passed: loaded Library details, Core author/catalog version, legacy unknown values, custom metadata UI, timestamps, escaping, locks, reloads, scoped exports, backup metadata merging and validation.');
