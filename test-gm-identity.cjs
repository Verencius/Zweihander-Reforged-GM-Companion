const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const scripts=['schema.js','gm-identity.js','app.js','gm.js','gm-import.js','gm-antagonists.js'].map(name=>fs.readFileSync(name,'utf8')).join('\n');
function harness(initial=new Map()){
 const elements=new Map(),writes=[],store=initial;
 const el=id=>{if(!elements.has(id))elements.set(id,{innerHTML:'',value:'',textContent:'',hidden:false,removeAttribute(){},addEventListener(){},querySelector(){return null},insertAdjacentHTML(position,html){this.innerHTML=html+this.innerHTML;}});return elements.get(id);};
 const c={console,document:{getElementById:el,body:{classList:{toggle(){},contains(){return false;}}}},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>{writes.push(k);store.set(k,v);}},window:{addEventListener(){},confirm(){return true;}}};vm.createContext(c);
 return {c,el,writes,store,start(){vm.runInContext(scripts,c);return this;},run:code=>vm.runInContext(code,c)};
}
const h=harness().start(),{c,run,writes}=h;
const make=(id='permanent-a',revision=1,name='Example hero')=>({format:'zweihander-forge',version:1,database:{id:'zweihander-reforged',schemaVersion:7,catalogVersion:'2026.12.04.4'},characterId:id,revision,updatedAt:revision===0?null:'2026-12-07T10:20:30.000Z',values:{name,attribute_brawn:45},locked:false,campaign:null});
assert.equal(run('databaseMetadata().schemaVersion'),7);
assert.equal(c.gmBeginForgeImport(make()).added,1);
const localId=run('characters[0].id');assert.notEqual(localId,'permanent-a');assert.equal(run('characters[0].characterId'),'permanent-a');
run("gmCreate('campaign','GM campaign');characters[0].campaignId=gm.campaignId;current=characters[0];gmSetCharacterNotes(current.id,'GM secret');gmCreate('session','Session');gmToggle('session',current.id,true);gmCreate('scene','Scene');gmToggle('scene',current.id,true);gmSetScore(current.id,13);characters[0].locked=true;persist()");
const campaignId=run('characters[0].campaignId'),gmState=run('JSON.stringify(gm)');
writes.length=0;const same=c.gmBeginForgeImport(make());assert.equal(same.unchanged,1);assert.equal(writes.length,0);assert.equal(run('JSON.stringify(gm)'),gmState);
const newer=make('permanent-a',2,'Renamed hero');newer.campaign='Player campaign';
assert.equal(c.gmBeginForgeImport(newer).updated,1);
assert.equal(run('characters[0].id'),localId);assert.equal(run('characters[0].values.name'),'Renamed hero');assert.equal(run('characters[0].campaignId'),campaignId);assert.equal(run('characters[0].locked'),true);assert.equal(run('characters[0].revision'),2);assert.equal(run('JSON.stringify(gm)'),gmState);
assert.equal(run('gmOrder()[0].score'),13);
writes.length=0;assert.equal(c.gmBeginForgeImport(make()).older,1);assert.equal(writes.length,0);assert.equal(run('characters[0].values.name'),'Renamed hero');
// Object key order and normalized UTC precision do not create false conflicts.
const reordered={...newer,values:{attribute_brawn:45,name:'Renamed hero'},updatedAt:'2026-12-07T10:20:30Z'};
writes.length=0;assert.equal(c.gmBeginForgeImport(reordered).unchanged,1);assert.equal(writes.length,0);
const conflicting={...newer,values:{...newer.values,name:'Different sheet'}};
const beforeConflict=run('JSON.stringify(characters)');writes.length=0;assert.equal(c.gmBeginForgeImport(conflicting).pending,true);assert.equal(run('JSON.stringify(characters)'),beforeConflict);assert.equal(writes.length,0);
assert(c.gmForgeReviewLayout().includes('Use incoming sheet'));assert(c.gmForgeReviewLayout().includes('Keep local sheet'));
c.gmCancelForgeImport();assert.equal(run('JSON.stringify(characters)'),beforeConflict);
c.gmBeginForgeImport(conflicting);c.gmResolveForgeImport(0,'keep');assert.equal(c.gmCommitForgeImport().kept,1);assert.equal(run('JSON.stringify(characters)'),beforeConflict);
c.gmBeginForgeImport(conflicting);c.gmResolveForgeImport(0,'source');assert.equal(c.gmCommitForgeImport().updated,1);assert.equal(run('characters[0].values.name'),'Different sheet');assert.equal(run('characters[0].revision'),2);assert.equal(run('characters[0].id'),localId);
// GM-only edits never advance the retained source revision or timestamp.
const sourceMetadata=run('JSON.stringify([characters[0].characterId,characters[0].revision,characters[0].updatedAt,characters[0].forgeSource])');
run("gmSetCharacterNotes(current.id,'Another secret');gmToggleSessionLock();gmRenameCampaign('GM renamed campaign')");assert.equal(run('JSON.stringify([characters[0].characterId,characters[0].revision,characters[0].updatedAt,characters[0].forgeSource])'),sourceMetadata);
// Ambiguous existing identities are rejected, without choosing an arbitrary record.
run("characters.push({...characters[0],id:'duplicate-local'})");writes.length=0;assert.throws(()=>c.gmBeginForgeImport(make('permanent-a',3)),/Ambiguous/);assert.equal(writes.length,0);run('characters.pop()');
// Same names with different identities are distinct heroes.
assert.equal(c.gmBeginForgeImport(make('permanent-b',1,'Different sheet')).added,1);assert.equal(run('characters.length'),2);
// Explicitly link a new identity to an existing legacy row, preserving GM-owned state.
run("characters.push({id:'legacy-local',values:{name:'Legacy'},campaignId:gm.campaignId,locked:true});gm.characterNotes['legacy-local']='Keep legacy note';gmSession().active['legacy-local']=true;gmScene().enabled['legacy-local']=true;persist()");
assert.equal(c.gmBeginForgeImport(make('permanent-legacy',0,'Linked hero')).pending,true);
c.gmResolveForgeImport(0,'link','legacy-local');assert.equal(c.gmCommitForgeImport().updated,1);assert.equal(run("characters.find(c=>c.id==='legacy-local').characterId"),'permanent-legacy');assert.equal(run("gm.characterNotes['legacy-local']"),'Keep legacy note');assert.equal(run("gmSession().active['legacy-local']"),true);
// Legacy input is supported, never matched by name; linking remains explicit.
const legacy={format:'zweihander-forge',version:1,database:{id:'zweihander-reforged',schemaVersion:6},values:{name:'Different sheet',attribute_brawn:40},locked:false};
assert.equal(c.gmBeginForgeImport(legacy).added,1);assert.equal(run('characters.length'),4);
assert.equal(c.gmBeginForgeImport(legacy).pending,true);c.gmResolveForgeImport(0,'new');assert.equal(c.gmCommitForgeImport().added,1);assert.equal(run('characters.length'),5);
// Invalid source input and future schema versions are rejected before writes.
for(const changes of [{characterId:''},{characterId:' leading'},{characterId:'trailing '},{characterId:'a\u0000b'},{characterId:'x'.repeat(201)},{revision:-1},{revision:1.5},{revision:Number.MAX_SAFE_INTEGER+1},{updatedAt:'2026-02-30T00:00:00.000Z'},{updatedAt:'2026-12-07T00:00:00+01:00'},{updatedAt:undefined},{database:{id:'zweihander-reforged',schemaVersion:8}},{values:{name:'Bad',x:Infinity}}]){writes.length=0;const state=run('JSON.stringify(characters)');assert.throws(()=>c.gmBeginForgeImport({...make(),...changes}));assert.equal(writes.length,0);assert.equal(run('JSON.stringify(characters)'),state);}
assert.throws(()=>c.gmBeginForgeImport({values:{name:'Partial'},characterId:'partial'}));
// Full backups match permanent identity, not their exporting app's local ID.
const full={format:'zweihander-forge-backup',version:1,database:make().database,activeCharacterId:'forge-local',campaigns:[{id:'source-campaign',name:'Player campaign'}],characters:[{id:'forge-local',characterId:'permanent-a',revision:4,updatedAt:'2026-12-07T11:30:00.000Z',values:{name:'Backup renamed',attribute_brawn:50},locked:false,campaignId:'source-campaign'}],referenceLibrary:[],referenceLibraryNames:['Core'],referenceLibraryLocks:[],referenceLibraryMetadata:[]};
assert.equal(c.gmBeginForgeImport(full).updated,1);assert.equal(run("characters.find(c=>c.characterId==='permanent-a').id"),localId);assert.equal(run("characters.find(c=>c.characterId==='permanent-a').campaignId"),campaignId);assert.equal(run("gm.characterNotes[characters[0].id]"),'Another secret');
const duplicateBackup=JSON.parse(JSON.stringify(full));duplicateBackup.characters.push({...duplicateBackup.characters[0],id:'another-export-local'});writes.length=0;assert.throws(()=>c.gmBeginForgeImport(duplicateBackup),/duplicate/);assert.equal(writes.length,0);
// A malformed later record prevents an earlier valid record in the batch being written.
const malformed=JSON.parse(JSON.stringify(full));malformed.characters[0].revision=5;malformed.characters.push({id:'bad-local',characterId:'bad',revision:-1,updatedAt:null,values:{name:'Bad'}});writes.length=0;assert.throws(()=>c.gmBeginForgeImport(malformed));assert.equal(run('characters[0].revision'),4);assert.equal(writes.length,0);
// A stale review cannot overwrite edits made after the preview was shown.
const conflictFour={...make('permanent-a',4,'Stale review'),updatedAt:'2026-12-07T11:30:00.000Z',campaign:'Player campaign'};
c.gmBeginForgeImport(conflictFour);c.gmResolveForgeImport(0,'source');run("characters[0].campaignId=null");writes.length=0;assert.throws(()=>c.gmCommitForgeImport(),/changed while/);assert.equal(writes.length,0);c.gmCancelForgeImport();run(`characters[0].campaignId=${JSON.stringify(campaignId)}`);
// GM backup and fresh runtime reload retain source metadata and local IDs.
run('globalThis.identityBackup=gmBackup()');const expectedRecords=run('JSON.stringify(characters)');run('gmRestore(identityBackup)');assert.equal(run('JSON.stringify(characters)'),expectedRecords);
const reloaded=harness(h.store).start();assert.equal(reloaded.run('JSON.stringify(characters)'),expectedRecords);assert.equal(reloaded.run('gm.characterNotes[characters[0].id]'),'Another secret');
const exported=reloaded.c.createCharacterExport();assert.equal(exported.characterId,'permanent-a');assert.equal(exported.revision,4);assert.equal(exported.campaign,'Player campaign');assert.equal(exported.locked,false);
// Startup rejects invalid/future metadata before catalog or storage writes.
const futureStore=new Map(h.store);futureStore.set('zweihander-reforged-database-version',JSON.stringify({id:'zweihander-reforged',schemaVersion:8}));const future=harness(futureStore);assert.throws(()=>future.start());assert.equal(future.writes.length,0);
const badStore=new Map(h.store);const broken=JSON.parse(badStore.get('zweihander-forge-v1'));broken[0].revision=-1;badStore.set('zweihander-forge-v1',JSON.stringify(broken));const bad=harness(badStore);assert.throws(()=>bad.start());assert.equal(bad.writes.length,0);
console.log('Passed: schema 7 source identity validation, no-op/older/higher/conflicting revisions, inline review, stable GM IDs/state, legacy linking, full backups, atomic rejection, exports and reloads.');
// A mixed backup waits for conflict review before even its safe higher revision is applied.
const batch=JSON.parse(JSON.stringify(full));batch.characters[0].revision=5;batch.characters[0].values.name='Batch higher';batch.characters.push({id:'forge-b',characterId:'permanent-b',revision:1,updatedAt:'2026-12-07T10:20:30.000Z',values:{name:'Batch conflict'},locked:false,campaignId:null});
const beforeBatch=run('JSON.stringify(characters)');writes.length=0;assert.equal(c.gmBeginForgeImport(batch).pending,true);assert.equal(run('JSON.stringify(characters)'),beforeBatch);assert.equal(writes.length,0);
c.gmResolveForgeImport(1,'keep');const batchResult=c.gmCommitForgeImport();assert.equal(batchResult.updated,1);assert.equal(batchResult.kept,1);assert.equal(run('characters[0].revision'),5);assert.equal(run('characters[0].id'),localId);
// GM snapshot metadata validation also happens before any restore writes.
const invalidGm=c.gmBackup();invalidGm.forge.characters[0].updatedAt='invalid';writes.length=0;assert.throws(()=>c.gmRestore(invalidGm));assert.equal(writes.length,0);
const manifest=JSON.parse(fs.readFileSync('gm-version.json','utf8'));assert.equal(manifest.database.schemaVersion,7);assert.equal(manifest.sha256,require('node:crypto').createHash('sha256').update(fs.readFileSync('GM Companion.html')).digest('hex'));
console.log('Passed: mixed-backup review is atomic, invalid GM source metadata rejected, and schema/checksum build metadata verified.');
const warningHarness=harness().start();warningHarness.c.gmBeginForgeImport(make('warning-hero',4,'Warning hero'));warningHarness.writes.length=0;assert.equal(warningHarness.c.gmBeginForgeImport(make('warning-hero',2,'Older hero')).older,1);assert.equal(warningHarness.writes.length,0);assert(warningHarness.run('gmForgeImportWarnings[0]').includes('revision 2 is older than saved revision 4'));assert(warningHarness.el('editor').innerHTML.includes('Character import warning'));
warningHarness.c.gmBeginForgeImport({values:{name:'Legacy import',attribute_brawn:40}});assert(warningHarness.run('gmForgeImportWarnings[0]').includes('no version ID'));assert(warningHarness.run('gmForgeImportWarningLayout()').includes('role="alert"'));assert.equal(warningHarness.run("characters.find(c=>c.characterId==='warning-hero').revision"),4);
console.log('Passed: visible missing-version and older-revision warnings; newer saved character remains intact.');
