const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('schema.js','utf8')+'\n'+fs.readFileSync('app.js','utf8');
function load(saved=new Map()){
 const elements=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',value:'',listeners:{},removeAttribute(){},addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}});return elements.get(id);};
 const ctx={document:{getElementById:el},localStorage:{getItem:key=>saved.get(key)??null,setItem:(key,value)=>saved.set(key,value)},window:{addEventListener(){},confirm(){return true}}};vm.createContext(ctx);vm.runInContext(source,ctx);return {ctx,el,saved};
}
let app=load();vm.runInContext("tab='Library';render();",app.ctx);
function save(name,locked=false){app.ctx.newReferenceEntry('talent');app.ctx.editReferenceDraftField('name',name);app.ctx.editReferenceDraftField('talent_type','general');assert(app.ctx.saveReferenceEntry(locked));return vm.runInContext('referenceEntries.at(-1).id',app.ctx);}
const unlockedId=save('Editable Core talent'),lockedId=save('Individually locked talent',true);
app.ctx.fixture=unlockedId;vm.runInContext('referenceDraft=JSON.parse(JSON.stringify(referenceEntries.find(entry=>entry.id===fixture)));',app.ctx);
assert(app.ctx.toggleReferenceLibraryLock('Core'));assert(app.ctx.isReferenceLibraryLocked('core'));
assert.equal(app.ctx.newReferenceEntry('spell'),false,'Cannot add to a locked library');
assert.equal(app.ctx.editReferenceDraftField('name','Stale change'),false);assert.equal(app.ctx.saveReferenceEntry(),false);assert.equal(app.ctx.removeReferenceEntry(unlockedId),false);assert.equal(app.ctx.toggleReferenceLock(unlockedId),false);
let html=app.el('editor').innerHTML;assert(html.includes('>Unlock Library</button>'));assert(/data-reference-kind="spell"[^>]*disabled/.test(html));assert(/data-reference-action="edit"[^>]*disabled/.test(html));assert(/data-reference-draft-library disabled/.test(html));assert(/data-reference-field="name"[^>]*disabled/.test(html));
assert(app.ctx.applyReferenceEntry(unlockedId,'basic:talent_1'),'A library lock does not prevent copying to a character');
assert(app.ctx.createReferenceLibraryExport('Core').libraryLocks.includes('Core'));
app.ctx.createReferenceLibrary('Custom');const customId=save('Custom talent');
app.ctx.fixture=customId;vm.runInContext("referenceDraft=JSON.parse(JSON.stringify(referenceEntries.find(entry=>entry.id===fixture)));referenceDraft.library='Core';",app.ctx);assert.equal(app.ctx.saveReferenceEntry(),false,'Cannot move an entry into a locked library');
app.ctx.fixture=unlockedId;vm.runInContext("referenceDraft=JSON.parse(JSON.stringify(referenceEntries.find(entry=>entry.id===fixture)));referenceDraft.library='Custom';",app.ctx);assert.equal(app.ctx.saveReferenceEntry(),false,'Cannot move an entry out of a locked library');
assert.equal(vm.runInContext('referenceEntries.find(entry=>entry.id===fixture).library',app.ctx),'Core');
const backup=app.ctx.createLibraryBackup();assert(backup.referenceLibraryLocks.includes('Core'));assert.deepEqual(JSON.parse(app.saved.get('zweihander-forge-library-locks-v1')),['Core']);
app=load(app.saved);assert(app.ctx.isReferenceLibraryLocked('Core'),'Library lock survives reload');
const manager=app.el('editor');vm.runInContext("tab='Library';render();",app.ctx);
const toolbar=manager.innerHTML.match(/<form id="reference-library-create"[\s\S]*?<\/form>/)[0];
for(const text of ['Create Library','Unlock Library','Export Library'])assert(toolbar.includes(text),'One management row contains '+text);
const addRow=manager.innerHTML.match(/<div class="reference-toolbar reference-entry-actions">[\s\S]*?<\/div>/)[0];
for(const text of ['Add Spell','Add Ritual','Add Talent','Add Profession'])assert(addRow.includes(text),'Separate entry row contains '+text);
assert(app.ctx.toggleReferenceLibraryLock('Core'));assert.equal(app.ctx.isReferenceLibraryLocked('Core'),false);
assert.equal(vm.runInContext('referenceEntries.find(entry=>entry.id===fixture).locked',Object.assign(app.ctx,{fixture:unlockedId})),false,'Unlock Library keeps previously editable entries editable');
assert.equal(vm.runInContext('referenceEntries.find(entry=>entry.id===fixture).locked',Object.assign(app.ctx,{fixture:lockedId})),true,'Unlock Library does not remove individual locks');
assert.equal(app.ctx.removeReferenceEntry(lockedId),false);assert(app.ctx.toggleReferenceLock(lockedId));assert(app.ctx.removeReferenceEntry(lockedId));
assert.equal(app.ctx.toggleReferenceLibraryLock(null),false,'All libraries view cannot silently lock everything');assert.equal(app.ctx.toggleReferenceLibraryLock('Missing'),false);
const fresh=load();assert(fresh.ctx.restoreLibraryBackup(backup));assert(fresh.ctx.isReferenceLibraryLocked('Core'));assert.equal(fresh.ctx.removeReferenceEntry(unlockedId),false);
const oldBackup={...backup};delete oldBackup.referenceLibraryLocks;assert(fresh.ctx.restoreLibraryBackup(oldBackup));assert(fresh.ctx.isReferenceLibraryLocked('Core'),'Older backups do not remove an existing library lock');
assert.throws(()=>fresh.ctx.planBackupRestore({...backup,referenceLibraryLocks:'Core'}),/Invalid library locks/);
console.log('Passed: whole-library lock/unlock, create/edit/move/remove and stale-form guards, read-only reuse/export, preserved individual locks, persistence/backups and management and entry rows.');
