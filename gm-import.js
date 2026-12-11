/* Identity-aware player-sheet imports; GM-owned records and local IDs stay put. */
let gmForgeReview=null,gmForgeImportWarnings=[];
function gmStable(value){if(Array.isArray(value))return '['+value.map(gmStable).join(',')+']';if(gmPlainObject(value))return '{'+Object.keys(value).sort().map(key=>JSON.stringify(key)+':'+gmStable(value[key])).join(',')+'}';return JSON.stringify(value);}
function gmNormalizeForgeCharacter(record,campaign=null){
 const identity=gmSourceIdentity(record),values=gmSourceValues(record.values);
 if(record.locked!==undefined&&typeof record.locked!=='boolean')throw Error('Invalid source character lock.');
 if(!(campaign===null||typeof campaign==='string'&&campaign.trim()&&campaign.length<=100))throw Error('Invalid source campaign.');
 return {identity,source:{values,locked:record.locked===true,campaign}};
}
function gmRetainedSource(character){return character.forgeSource?gmSourceSnapshot(character.forgeSource):{values:character.values,locked:!!character.locked,campaign:campaigns.find(c=>c.id===character.campaignId)?.name||null};}
function gmClassifyForgeRecord(incoming){
 const matches=incoming.identity?characters.filter(c=>c.characterId===incoming.identity.characterId):[];
 if(matches.length>1)throw Error('Ambiguous duplicate character identity: '+incoming.identity.characterId+'. Resolve the duplicate roster identities before importing.');
 if(!matches.length)return {kind:characters.some(c=>!c.characterId)?'link-choice':'new',incoming};
 const target=matches[0];gmSourceIdentity(target);
 if(incoming.identity.revision<target.revision)return {kind:'older',targetId:target.id,incoming};
 if(incoming.identity.revision>target.revision)return {kind:'update',targetId:target.id,incoming};
 const identical=gmStable(gmRetainedSource(target))===gmStable(incoming.source)&&gmSourceTimestamp(target.updatedAt)===incoming.identity.updatedAt;
 return {kind:identical?'same':'conflict',targetId:target.id,incoming};
}
function gmPrepareForgeImport(document){
 const data=migrateDatabaseDocument(document);let records,libraryPlan=null;
 if(data.format==='zweihander-forge-backup'){
  gmValidateSourceRecords(data.characters);planBackupRestore(data); // Validate the entire backup before constructing a plan.
  const campaignMap=new Map(data.campaigns.map(c=>[c.id,c.name.trim()]));
  records=data.characters.map(c=>gmNormalizeForgeCharacter(c,c.campaignId?campaignMap.get(c.campaignId):null));
  libraryPlan=planBackupRestore({...data,characters:[],campaigns:[],activeCharacterId:null});
 }else{
  if(data.format!==undefined&&(data.format!=='zweihander-forge'||data.version!==1))throw Error('Choose a Character Forge character export or full backup.');
  const raw=data.values??data.variables??Object.fromEntries(Object.entries(data).filter(([key])=>!['database','characterId','revision','updatedAt','format','version','locked','campaign'].includes(key)));
  records=[gmNormalizeForgeCharacter({...data,values:raw},data.campaign??null)];
 }
 const seen=new Set();for(const record of records)if(record.identity){if(seen.has(record.identity.characterId))throw Error('Ambiguous duplicate character identity in the import.');seen.add(record.identity.characterId);}
 const actions=records.map(gmClassifyForgeRecord);
 return {actions,libraryPlan,basis:gmStable({characters,campaigns,referenceEntries,referenceLibraries,referenceLibraryLocks,referenceLibraryMetadata}),decisions:{}};
}
function gmForgeNeedsReview(plan){return plan.actions.some((action,index)=>['conflict','link-choice'].includes(action.kind)&&!plan.decisions[index]);}
function gmBeginForgeImport(data){
 const plan=gmPrepareForgeImport(data);
 gmForgeImportWarnings=plan.actions.flatMap(action=>{const name=action.incoming.source.values.name||'Unnamed survivor';if(!action.incoming.identity)return [name+': this character has no version ID (permanent character ID and revision). Its age cannot be checked and importing it may create a duplicate. Export a current version from Character Forge for reliable updates.'];if(action.kind==='older'){const saved=characters.find(c=>c.id===action.targetId);return [name+': incoming revision '+action.incoming.identity.revision+' is older than saved revision '+saved.revision+'. The older character was skipped; the saved version is retained.'];}return [];});
 if(gmForgeNeedsReview(plan)){gmForgeReview=plan;tab='Heroes';render();$('status').textContent='Review the character import below. No imported data has been written.';return {pending:true};}
 return gmCommitForgeImport(plan);
}
function gmResolveForgeImport(index,mode,targetId=''){
 const plan=gmForgeReview,action=plan?.actions[index];if(!action||!['conflict','link-choice'].includes(action.kind))throw Error('No character import is awaiting review.');
 if(action.kind==='conflict'&&!['keep','source'].includes(mode)||action.kind==='link-choice'&&!['new','link','keep'].includes(mode))throw Error('Invalid import review choice.');
 if(mode==='link'&&!characters.some(c=>c.id===targetId&&!c.characterId))throw Error('Choose an existing legacy character without an identity.');
 if(mode==='link'&&Object.values(plan.decisions).some(d=>d.mode==='link'&&d.targetId===targetId))throw Error('That legacy character is already linked to another incoming record in this import.');
 plan.decisions[index]={mode,targetId};render();return true;
}
function gmCommitForgeImport(plan=gmForgeReview){
 assertStoredDatabaseVersion();
 if(!plan||gmForgeNeedsReview(plan))throw Error('Review every conflicting or unlinked character first.');
 if(plan.basis!==gmStable({characters,campaigns,referenceEntries,referenceLibraries,referenceLibraryLocks,referenceLibraryMetadata}))throw Error('The roster or Player Codex changed while this import was being reviewed. Cancel and import the file again.');
 const nextCharacters=characters.map(c=>({...c})),nextCampaigns=campaigns.map(c=>({...c}));
 const result={added:0,updated:0,unchanged:0,older:0,kept:0,pending:false};let selectedId=null;
 for(let index=0;index<plan.actions.length;index++){
  const action=plan.actions[index],decision=plan.decisions[index],{incoming}=action;
  if(action.kind==='same'){result.unchanged++;continue;}if(action.kind==='older'){result.older++;continue;}if(decision?.mode==='keep'){result.kept++;continue;}
  const targetId=decision?.mode==='link'?decision.targetId:action.targetId;
  if(targetId){const target=nextCharacters.find(c=>c.id===targetId);if(!target)throw Error('The selected roster character no longer exists.');Object.assign(target,{values:JSON.parse(JSON.stringify(incoming.source.values)),forgeSource:JSON.parse(JSON.stringify(incoming.source))},incoming.identity||{});result.updated++;selectedId??=target.id;}
  else{
   const next={id:gmId(),values:JSON.parse(JSON.stringify(incoming.source.values)),locked:incoming.source.locked,campaignId:null,forgeSource:JSON.parse(JSON.stringify(incoming.source)),...incoming.identity};nextCharacters.push(next);result.added++;selectedId??=next.id;
  }
 }
 const libraryChanged=plan.libraryPlan&&gmStable({campaigns:nextCampaigns,entries:plan.libraryPlan.referenceEntries,names:plan.libraryPlan.referenceLibraries,locks:plan.libraryPlan.referenceLibraryLocks,metadata:plan.libraryPlan.referenceLibraryMetadata})!==gmStable({campaigns,entries:referenceEntries,names:referenceLibraries,locks:referenceLibraryLocks,metadata:referenceLibraryMetadata});
 gmForgeReview=null;
 if(result.added||result.updated||libraryChanged){characters=nextCharacters;campaigns=nextCampaigns;if(plan.libraryPlan){referenceEntries=plan.libraryPlan.referenceEntries;referenceLibraries=plan.libraryPlan.referenceLibraries;referenceLibraryLocks=plan.libraryPlan.referenceLibraryLocks;referenceLibraryMetadata=plan.libraryPlan.referenceLibraryMetadata;}if(selectedId)current=characters.find(c=>c.id===selectedId);persist();tab='Heroes';render();}
 else render();
 $('status').textContent=!storage?'Forge import applied in memory. Browser autosave is unavailable; export a GM backup now.':`Forge import: ${result.added} added, ${result.updated} updated, ${result.unchanged} unchanged, ${result.older} older skipped, ${result.kept} kept locally.`;
 return result;
}
function gmCancelForgeImport(){gmForgeReview=null;render();return true;}
function gmForgeSourcePreview(identity,source){const values={...source.values},portrait=portraitSource(values.portrait);if(Object.hasOwn(values,'portrait'))values.portrait=portrait?'[Portrait shown above]':'[No supported portrait]';return (portrait?`<img class="gm-import-source-portrait" src="${esc(portrait)}" alt="Source character portrait" width="96" height="96">`:'')+`<pre>${esc(JSON.stringify({identity,source:{values,locked:source.locked}},null,2))}</pre>`;}
function gmForgeDecisionLabel(decision){if(decision.mode==='link'){const target=characters.find(c=>c.id===decision.targetId);return 'Link to '+(target?.values.name||'Unnamed survivor')+' ('+decision.targetId+')';}return ({keep:'Keep local / skip',source:'Use incoming sheet',new:'Add new hero'})[decision.mode];}
function gmForgeReviewLayout(){const plan=gmForgeReview;if(!plan)return '';return `<section class="card gm-forge-import-review" aria-label="Review Forge import"><h3>Review Forge import</h3><p>No imported records will be written until this review is applied. GM notes, campaign assignments and session/scene history stay attached to existing local records.</p>${plan.actions.map((action,index)=>{
 if(!['conflict','link-choice'].includes(action.kind))return '';const source=action.incoming,target=characters.find(c=>c.id===action.targetId),decision=plan.decisions[index];
 return `<article class="gm-import-choice"><h4>${esc(source.source.values.name||'Unnamed survivor')}</h4>${source.identity?`<p class="muted">Source identity: ${esc(source.identity.characterId)} · Revision ${source.identity.revision}</p>`:''}${action.kind==='conflict'?`<p>Revision ${source.identity.revision} has different content from the saved source at the same revision.</p><div class="gm-columns"><details><summary>Saved source</summary>${gmForgeSourcePreview(gmSourceIdentity(target),gmRetainedSource(target))}</details><details><summary>Incoming source</summary>${gmForgeSourcePreview(source.identity,source.source)}</details></div><div class="actions"><button data-gm-import-choice="keep" data-import-index="${index}">Keep local sheet</button><button data-gm-import-choice="source" data-import-index="${index}">Use incoming sheet</button></div>`:`<p>${source.identity?'No existing roster character has this permanent identity.':'This is a legacy export without a permanent identity.'} Add a new hero, or explicitly link it to an existing legacy hero. Names are never used to match automatically.</p><details><summary>Incoming sheet</summary>${gmForgeSourcePreview(source.identity,source.source)}</details><label>Existing legacy hero<select id="gm-import-link-${index}"><option value="">Choose a legacy hero</option>${characters.filter(c=>!c.characterId).map(c=>`<option value="${esc(c.id)}">${esc(c.values.name||'Unnamed survivor')} · ${esc(c.id)}</option>`).join('')}</select></label><div class="actions"><button data-gm-import-choice="new" data-import-index="${index}">Add new hero</button><button data-gm-import-choice="link" data-import-index="${index}">Link and update selected hero</button><button data-gm-import-choice="keep" data-import-index="${index}">Skip this hero</button></div>`}<p class="muted">${decision?'Selected: '+esc(gmForgeDecisionLabel(decision)):'Choose how to handle this character.'}</p></article>`;
 }).join('')}<div class="actions"><button data-gm-import-apply ${gmForgeNeedsReview(plan)?'disabled':''}>Apply reviewed import</button><button data-gm-import-cancel>Cancel import</button></div></section>`;}
function gmDismissForgeImportWarnings(){gmForgeImportWarnings=[];render();return true;}
const gmRenderBeforeForgeImports=render;
function gmForgeImportWarningLayout(){return gmForgeImportWarnings.length?`<section class="card gm-import-warning" role="alert"><div class="gm-import-warning-heading"><h3>Character import warning</h3><button type="button" data-gm-import-dismiss>Dismiss warning</button></div><ul>${gmForgeImportWarnings.map(w=>`<li>${esc(w)}</li>`).join('')}</ul></section>`:'';}
render=function(){gmRenderBeforeForgeImports();if(gmForgeImportWarnings.length)$('editor').insertAdjacentHTML('afterbegin',gmForgeImportWarningLayout());if(gmForgeReview)$('editor').insertAdjacentHTML('afterbegin',gmForgeReviewLayout());};
const gmOriginalCharacterExport=createCharacterExport;
createCharacterExport=function(){const result=gmOriginalCharacterExport(),identity=gmSourceIdentity(current);if(identity){Object.assign(result,identity);if(current.forgeSource){result.values=JSON.parse(JSON.stringify(current.forgeSource.values));result.locked=current.forgeSource.locked;result.campaign=current.forgeSource.campaign;}}return result;};
restoreLibraryBackup=function(data){return gmBeginForgeImport(data);};
for(const id of ['file','backup-file'])$(id).onchange=async event=>{try{const file=event.target.files?.[0];if(!file)return;if(file.size>(id==='file'?2e6:50*1024*1024))throw Error('Choose a smaller JSON file.');gmBeginForgeImport(JSON.parse(await file.text()));}catch(error){$('status').textContent='Forge import failed: '+error.message;}finally{event.target.value='';}};
$('editor').addEventListener('click',event=>{const target=event.target;if(target.closest('[data-gm-import-dismiss]')){gmDismissForgeImportWarnings();return;}if(target.closest('[data-gm-import-cancel]')){gmCancelForgeImport();return;}const choice=target.closest('[data-gm-import-choice]');try{if(choice){const index=Number(choice.dataset.importIndex);gmResolveForgeImport(index,choice.dataset.gmImportChoice,$('gm-import-link-'+index)?.value||'');}if(target.closest('[data-gm-import-apply]'))gmCommitForgeImport();}catch(error){$('status').textContent='Import review: '+error.message;}});
helpLayout=gmHelpLayout;
render();
