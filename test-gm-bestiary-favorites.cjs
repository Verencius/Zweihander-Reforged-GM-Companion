const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
function harness(storage=new Map()){
 const nodes=new Map(),el=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',value:'',textContent:'',hidden:true,removeAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return []},insertAdjacentHTML(){}});return nodes.get(id);};
 const c={console,document:{getElementById:el,body:{classList:{toggle(){},contains(){return false;}}}},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},window:{addEventListener(){},confirm(){return true;}}};
 vm.createContext(c);vm.runInContext(['schema.js','gm-identity.js','app.js','gm.js','gm-files.js','gm-folder.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n'),c);
 return {c,storage,run:code=>vm.runInContext(code,c)};
}
const h=harness(),{c,run}=h;
run("gm.codex=[{id:'beast-one',kind:'creature',name:'Iron Wolf',description:'An armored hunter',stats:'',traits:'',initiative:0,locked:true,library:'Bestiary Core',revision:4},{id:'beast-two',kind:'creature',name:'Bog Giant',description:'A swamp dweller',stats:'',traits:'',initiative:0,locked:false,library:'Custom',revision:1},{id:'trait',kind:'trait',name:'Ambush',description:'',stats:'',traits:'',initiative:0,locked:false,library:'Custom'}];gm.codexLibraries=[{name:'Bestiary Core',author:'Core',locked:true},{name:'Custom',author:'Tester',locked:false}]");
const original=run('JSON.stringify(gm.codex)'),library=JSON.stringify(c.gmCreateLibraryExport());
const onlyCore=harness();onlyCore.run("gm.codex=[{id:'core',kind:'creature',name:'Core beast',description:'',stats:'',traits:'',initiative:0,locked:true,library:'Bestiary Core'}]");assert.equal(onlyCore.c.gmHasPortableData(),false);assert(onlyCore.c.gmToggleBestiaryFavorite('core'));assert(onlyCore.c.gmRefreshBackupWarning(),'Core favorites alone need a portable save');
assert(c.gmToggleBestiaryFavorite('beast-one'),'Locked creatures can be favorited');
assert.equal(c.gmToggleBestiaryFavorite('trait'),false);assert.equal(c.gmToggleBestiaryFavorite('missing'),false);
assert.equal(run('JSON.stringify(gm.codex)'),original);assert.equal(JSON.stringify(c.gmCreateLibraryExport()),library);
assert(harness(h.storage).c.gmBestiaryFavorites().has('beast-one'),'Favorites survive browser reload');
run("gmBestiaryView='favorites'");let html=c.gmBestiaryLayout();assert(html.includes('<summary>Iron Wolf'));assert(!html.includes('<summary>Bog Giant'));assert(html.includes('Remove Iron Wolf from favorites'));
run("gmBestiarySearch='swamp'");assert(!c.gmBestiaryLayout().includes('<summary>Iron Wolf'));assert(c.gmBestiaryLayout().includes('No matching favorite creatures'));
assert(c.gmToggleBestiaryFavorite('beast-two'));assert(c.gmBestiaryLayout().includes('<summary>Bog Giant'));
const backup=c.gmBackup(),receiver=harness();assert(receiver.c.gmRestore(backup));assert(receiver.c.gmBestiaryFavorites().has('beast-one'));assert(receiver.c.gmBestiaryFavorites().has('beast-two'));
const split=c.gmFolderSplit(backup),joined=c.gmFolderJoin(split.shared,split.records);assert.deepEqual(joined.gm.bestiaryFavorites,backup.gm.bestiaryFavorites);
assert(c.gmToggleBestiaryFavorite('beast-one'));assert(!c.gmBestiaryFavorites().has('beast-one'));assert(!c.gmBestiaryFavorites().has('trait'));
for(const bad of ['beast-one',['beast-one','beast-one'],[false]])assert.throws(()=>c.gmValidate({...run('gm'),bestiaryFavorites:bad}),/favorites/);
assert(c.gmLoadedLibrariesLayout().includes('aria-label="Remove library Custom"'));assert(c.gmCodexLibraryManagerLayout().includes('data-gm-action="gm-library-remove"'));
assert(c.gmRequestCodexLibraryRemoval('Custom'));assert(c.gmCodexLibraryManagerLayout().includes('Remove library and entries'));assert(c.gmCodexLibraryManagerLayout().includes('<dialog id="gm-library-removal-dialog"'));assert(c.gmCodexLibraryManagerLayout().includes('autofocus'));c.gmCancelCodexLibraryRemoval();assert(c.gmBestiaryFavorites().has('beast-two'),'Cancel keeps favorites and entries');
assert(c.gmRequestCodexLibraryRemoval('Custom'));assert(c.gmRemoveCodexLibrary());assert(!c.gmBestiaryFavorites().has('beast-two'));assert(!c.gmCodexLibraryNames().includes('Custom'));assert(run("gm.codex.some(e=>e.id==='beast-one')"));
console.log('Passed: locked-creature favorites, filtered search, unchanged entries/exports, reload/backup/folder persistence, malformed favorites and library removal/cancellation.');
