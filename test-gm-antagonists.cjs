const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const scripts=['schema.js','gm-identity.js','app.js','gm.js','gm-import.js','gm-antagonists.js'].map(n=>fs.readFileSync(n,'utf8')).join('\n');
function makeHarness(store=new Map()){
 const elements=new Map(),writes=[];
 const el=id=>{if(!elements.has(id))elements.set(id,{innerHTML:'',value:'',textContent:'',listeners:{},removeAttribute(){},addEventListener(kind,fn){(this.listeners[kind]??=[]).push(fn);},querySelector(){return null},insertAdjacentHTML(position,html){this.innerHTML=html+this.innerHTML;}});return elements.get(id);};
 const c={console,document:{getElementById:el,body:{classList:{toggle(){},contains(){return false}}}},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>{store.set(k,v);writes.push(k)}},window:{confirm(){return true},addEventListener(){}}};vm.createContext(c);vm.runInContext(scripts,c);return {c,el,writes,store,run:code=>vm.runInContext(code,c)};
}
const h=makeHarness(),{c,run,writes}=h;
const png='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl6AAAAAElFTkSuQmCC';
assert(run("gmCreate('campaign','Adversaries')"));
run("gmDraft={id:'',kind:'creature',name:'Wolf',description:'Hunter',stats:'DT 8',traits:'Quick',initiative:8,locked:false};gmSaveEntry({name:'Wolf',description:'Hunter',stats:'DT 8',traits:'Quick',initiative:8})");
const entryId=run('gm.codex[0].id');assert.equal(run('gm.codex[0].revision'),1);
run('gmDraft={...gm.codex[0]};gmSaveEntry({...gm.codex[0]})');assert.equal(run('gm.codex[0].revision'),1);
run("gmDraft={...gm.codex[0]};gmSaveEntry({...gm.codex[0],stats:'DT 10'})");assert.equal(run('gm.codex[0].revision'),2);
assert(c.gmAddAntagonist('The Hunter','Stalks the heroes',c.gmLibraryCreatureStats(entryId)));
const id=run('gmCampaignDetails().antagonists[0].id');assert.equal(run('gmCampaignDetails().antagonists[0].antagonistId'),id);assert.equal(run('gmCampaignDetails().antagonists[0].revision'),1);
assert.equal(run('gmCampaignDetails().antagonists[0].stats'),'DT 10\nPeril thresholds: 3 / 9 / 15 / 21');assert.equal(run('gmCampaignDetails().antagonists[0].statsSource.revision'),2);
const when=run('gmCampaignDetails().antagonists[0].updatedAt');writes.length=0;assert(c.gmUpdateAntagonist(id,{name:'The Hunter'}));assert.equal(writes.length,0);assert.equal(run('gmCampaignDetails().antagonists[0].updatedAt'),when);
assert(c.gmUpdateAntagonist(id,{name:'The <Stalker>',portrait:png,portraitFilename:'stalker.png'}));assert.equal(run('gmCampaignDetails().antagonists[0].revision'),2);assert.equal(run('gmCampaignDetails().antagonists[0].antagonistId'),id);
assert(c.gmAntagonistsCard().includes('The &lt;Stalker&gt;'));assert(!c.gmAntagonistsCard().includes('The <Stalker>'));assert(c.gmAntagonistsCard().includes(png));
run("gmDraft={...gm.codex[0]};gmSaveEntry({...gm.codex[0],stats:'DT 20',initiative:12})");assert.equal(run('gm.codex[0].revision'),3);assert.equal(run('gmCampaignDetails().antagonists[0].stats'),'DT 10\nPeril thresholds: 3 / 9 / 15 / 21');
assert(c.gmAssignAntagonistStats(id,entryId));assert.equal(run('gmCampaignDetails().antagonists[0].revision'),3);assert.equal(run('gmCampaignDetails().antagonists[0].statsSource.revision'),3);assert.equal(run('gmCampaignDetails().antagonists[0].stats'),'DT 20\nPeril thresholds: 3 / 9 / 15 / 21');
assert(c.gmEditAntagonist(id));run("gmAntagonistDraft.description='Changed motive'");assert(c.gmSaveAntagonistDraft());assert.equal(run('gmCampaignDetails().antagonists[0].revision'),4);
assert(c.gmEditAntagonist(id));assert(c.gmSaveAntagonistDraft());assert.equal(run('gmCampaignDetails().antagonists[0].revision'),4);assert(!run('gmAntagonistDraft?.id'));
run("gmCreate('session','Hunt');gmCreate('scene','Ambush')");assert(c.gmAddAntagonistToSession(id));assert(c.gmAddAntagonistToSession(id));
assert.notEqual(run('gmSession().creatures[0].id'),run('gmSession().creatures[1].id'));assert.equal(run('gmSession().creatures[0].antagonistId'),id);assert.equal(run('gmSession().creatures[0].antagonistRevision'),4);assert.equal(run('gmSession().creatures[0].portrait'),png);
const sessionCopy=run('JSON.stringify(gmSession().creatures)');assert(c.gmUpdateAntagonist(id,{stats:'DT 30',initiative:20}));assert.equal(run('JSON.stringify(gmSession().creatures)'),sessionCopy);
run('gmToggleSessionLock()');assert.equal(c.gmAddAntagonistToSession(id),false);run('gmToggleSessionLock()');
const saved=run('gmBackup()');assert(c.gmRestore(saved));const reloaded=makeHarness(h.store);assert.equal(reloaded.run('gmCampaignDetails().antagonists[0].antagonistId'),id);assert.equal(reloaded.run('gmCampaignDetails().antagonists[0].revision'),5);assert.equal(reloaded.run('gmCampaignDetails().antagonists[0].portrait'),png);
// Legacy records gain metadata without changing their IDs.
const legacy=JSON.parse(run('JSON.stringify(gmEmpty())'));legacy.campaignDetails={old:{description:'',antagonists:[{id:'legacy-ant',name:'Old foe',description:'Old motive'}]}};
const migrated=c.gmValidate(legacy).campaignDetails.old.antagonists[0];assert.equal(migrated.antagonistId,'legacy-ant');assert.equal(migrated.revision,0);assert.equal(migrated.updatedAt,null);
for(const changes of [{revision:-1},{revision:null},{revision:Number.MAX_SAFE_INTEGER+1},{antagonistId:' bad '},{updatedAt:'bad'},{portrait:'https://example.com/image.png'},{statsSource:{entryId:'e',revision:-1,name:'bad'}}]){const bad=JSON.parse(JSON.stringify(legacy));Object.assign(bad.campaignDetails.old.antagonists[0],changes);assert.throws(()=>c.gmValidate(bad));}
const duplicate=JSON.parse(JSON.stringify(legacy));duplicate.campaignDetails.another={description:'',antagonists:[{id:'other-local',antagonistId:'legacy-ant',name:'Duplicate',description:''}]};assert.throws(()=>c.gmValidate(duplicate),/Duplicate antagonist/);
const beforeInvalid=run('JSON.stringify(gm)');assert.throws(()=>c.gmUpdateAntagonist(id,{initiative:Infinity}));assert.equal(run('JSON.stringify(gm)'),beforeInvalid);assert.throws(()=>c.gmAssignAntagonistStats(id,'missing'));
// Removing a library template does not discard copied stats or provenance.
run('gm.codex=[]');assert.equal(run('gmCampaignDetails().antagonists[0].stats'),'DT 30');assert.equal(run('gmCampaignDetails().antagonists[0].statsSource.entryId'),entryId);
// Minor NPCs and archives retain identity, details and historical session copies.
assert.equal(migrated.npcType,'major');assert.equal(migrated.archived,false);
assert(c.gmAddAntagonist('Marta','Keeps the ledger',{npcType:'minor',profession:'Clerk',faction:'The Guild',place:'Market square'}));
const minorId=run('gmCampaignDetails().antagonists.at(-1).id');assert(c.gmEditAntagonist(minorId));
assert(c.gmAntagonistEditorMarkup().includes('Short description'));assert(!c.gmAntagonistEditorMarkup().includes('Stat block from GM Codex'));
run("gmAntagonistDraft.place='Guildhall'");assert(c.gmSaveAntagonistDraft());assert(c.gmAddAntagonistToSession(minorId));assert(!c.gmSessionRosterLayout().includes('data-gm-id="'+run('gmSession().creatures.at(-1).id')+'"'));
const historyBeforeArchive=run('JSON.stringify(gmSession().creatures)'),revisionBeforeArchive=run('gmCampaignDetails().antagonists.at(-1).revision');
assert(c.gmArchiveAntagonist(minorId));assert.equal(run('gmCampaignDetails().antagonists.at(-1).revision'),revisionBeforeArchive+1);assert.equal(c.gmAddAntagonistToSession(minorId),false);
const lockedArchive=run('JSON.stringify(gm)');
assert.equal(c.gmEditAntagonist(minorId),false);
assert.equal(c.gmUpdateAntagonist(minorId,{name:'Changed'}),false);
assert.equal(c.gmUpdateAntagonist(minorId,{archived:false,name:'Changed'}),false);
assert.equal(c.gmToggleNpcFavorite(minorId),false);
assert.equal(c.gmRemoveAntagonist(minorId),false);
assert.equal(run('JSON.stringify(gm)'),lockedArchive);
run("gmNpcSearch='CLERK'");assert(c.gmNpcMatchesSearch(run('gmCampaignDetails().antagonists.at(-1)')));
run("gmNpcSearch='Guildhall'");assert(c.gmNpcMatchesSearch(run('gmCampaignDetails().antagonists.at(-1)')));
run("gmNpcSearch='unknown npc'");assert(!c.gmNpcMatchesSearch(run('gmCampaignDetails().antagonists.at(-1)')));
run("gmNpcSearch=''");
assert(!c.gmActiveAntagonists().some(a=>a.id===minorId));assert(!c.gmChaseSources('Marta').some(a=>a.key==='npc:'+minorId));assert(!c.gmSessionTagChoices().some(a=>a.key==='npc:'+minorId));assert.equal(run('JSON.stringify(gmSession().creatures)'),historyBeforeArchive);
const archivedCopy=c.gmValidate(JSON.parse(run('JSON.stringify(gm)'))).campaignDetails[run('gm.campaignId')].antagonists.find(a=>a.id===minorId);assert.equal(archivedCopy.archived,true);assert.equal(archivedCopy.profession,'Clerk');assert.equal(archivedCopy.place,'Guildhall');assert.equal(archivedCopy.faction,'The Guild');assert.equal(archivedCopy.npcType,'minor');
assert(c.gmArchiveAntagonist(minorId,false));assert(c.gmActiveAntagonists().some(a=>a.id===minorId));assert(c.gmChaseSources('Marta').some(a=>a.key==='npc:'+minorId));
for(const changes of [{npcType:'other'},{archived:'yes'},{archived:null},{profession:42},{faction:'x'.repeat(101)},{place:'x'.repeat(201)},{description:'x'.repeat(1001)}])assert.throws(()=>c.gmUpdateAntagonist(minorId,changes));
assert(c.gmRemoveAntagonist(minorId));console.log('Passed: minor NPC fields/limits, legacy defaults, archive/restore filtering, revision tracking, backup roundtrip and session copy preservation.');
// Social details/favorites preserve mechanics, source metadata and an in-progress edit.
const oldSkills=c.gmNormalizeAntagonist({...migrated,favorableSkill:undefined,favorableSkills:['Insight','Persuasion']});assert.equal(oldSkills.favorableSkill,'Insight');assert.equal(Object.hasOwn(oldSkills,'favorableSkills'),false);assert.equal(migrated.favorite,false);assert.equal(migrated.disposition,'Indifferent');assert.equal(migrated.favorableSkill,'');assert.equal(migrated.socialClass,'');
assert(c.gmUpdateAntagonist(id,{favorableSkill:'Persuasion',unfavorableSkill:'Guile',quirk:'Always checks the exits.',disposition:'Friendly',socialClass:'Aristocrat'}));
assert(c.gmEditAntagonist(id));run("gmAntagonistDraft.description='Unfinished description'");assert(c.gmToggleNpcFavorite(id));assert.equal(run('gmAntagonistDraft.description'),'Unfinished description');assert(c.gmSaveAntagonistDraft());assert.equal(run('gmCampaignDetails().antagonists[0].favorite'),true);
assert(c.gmSetNpcStatus('favorites'));assert(c.gmAntagonistsCard().includes('The &lt;Stalker&gt;'));assert(!c.gmNpcStatReference(run('gmCampaignDetails().antagonists[0]')).includes('Version'));assert.equal(run('gmCampaignDetails().antagonists[0].statsSource.revision'),3);
const socialCopy=c.gmValidate(JSON.parse(run('JSON.stringify(gm)'))).campaignDetails[run('gm.campaignId')].antagonists[0];assert.equal(socialCopy.socialClass,'Aristocrat');assert.equal(socialCopy.favorite,true);assert(!c.gmAntagonistEditorMarkup().includes('name="initiative"'));assert.equal(socialCopy.disposition,'Friendly');assert.equal(socialCopy.quirk,'Always checks the exits.');assert.equal(socialCopy.favorableSkill,'Persuasion');assert.equal(socialCopy.unfavorableSkill,'Guile');
for(const changes of [{favorite:'yes'},{socialClass:'Noble'},{socialClass:null},{disposition:'Neutral'},{favorableSkill:'Unknown'},{favorableSkill:['Insight']},{unfavorableSkill:'Persuasion'},{quirk:'x'.repeat(1001)}])assert.throws(()=>c.gmUpdateAntagonist(id,changes));
assert(c.gmArchiveAntagonist(id));assert(!c.gmAntagonistsCard().includes('The &lt;Stalker&gt;'));assert(c.gmSetNpcStatus('archive'));assert(c.gmAntagonistsCard().includes('The &lt;Stalker&gt;'));assert(c.gmArchiveAntagonist(id,false));assert(c.gmSetNpcStatus('favorites'));assert(c.gmAntagonistsCard().includes('The &lt;Stalker&gt;'));assert(c.gmToggleNpcFavorite(id));assert(!c.gmAntagonistsCard().includes('The &lt;Stalker&gt;'));assert(c.gmSetNpcStatus('active'));
console.log('Passed: social fields/validation, hidden source versions, favorite/status/archive filtering, edit preservation and backup roundtrip.');
(async()=>{
 c.tokenImage=async()=>png;
 run("tab='Antagonists';render()");const target={id:'gm-antagonist-portrait',files:[{name:'uploaded.png'}],disabled:false,value:'file'};
 await h.el('editor').listeners.change.at(-1)({target});assert.equal(run('gmAntagonistDraft.portrait'),png);assert.equal(run('gmAntagonistDraft.portraitFilename'),'uploaded.png');
 run("gmAntagonistDraft.name='Portrait foe';gmAntagonistDraft.description='With uploaded portrait'");assert(c.gmSaveAntagonistDraft());assert.equal(run('gmCampaignDetails().antagonists.at(-1).portrait'),png);
 // An image finishing after campaign navigation cannot modify another draft.
 let finish;c.tokenImage=()=>new Promise(resolve=>{finish=resolve});const pending=h.el('editor').listeners.change.at(-1)({target:{id:'gm-antagonist-portrait',files:[{name:'late.png'}],disabled:false,value:'file'}});
 run("gmCreate('campaign','Other campaign');tab='Antagonists';render()");finish(png);await pending;assert.equal(run('gmAntagonistDraft.portrait'),'');
 console.log('Passed: antagonist stable IDs/revisions, no-op saves, copied library stats and source versions, portraits/async race guards, session copy isolation, locks, legacy migration, validation and backup/reload.');
})().catch(error=>{console.error(error);process.exitCode=1;});
