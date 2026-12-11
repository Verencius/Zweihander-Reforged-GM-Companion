const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
  const context=await browser.newContext(),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.PREVIEW_URL||'http://localhost:3000/');
  await page.evaluate(async()=>{await gmStorageReady;tab='Bestiary';render();});
  assert.equal(await page.locator('.gm-beast-card').count(),78);
  assert.equal(await page.locator('.gm-beast-content').count(),0,'Collapsed creatures must not build full stats or images');
  const closedNodes=await page.locator('#editor *').count();
  await page.locator('.gm-beast-card summary').first().click();
  await page.locator('.gm-beast-content').waitFor();
  assert.equal(await page.locator('.gm-beast-content').count(),1);
  assert.equal(await page.locator('.gm-beast-attribute-summary th').count(),7);
  assert((await page.locator('.gm-beast-intro img').getAttribute('src')).startsWith('blob:'));
  await page.waitForFunction(()=>{const img=document.querySelector('.gm-beast-intro img');return img.complete&&img.naturalWidth===256&&img.naturalHeight===256;});
  await page.locator('.gm-beast-card summary').nth(1).click();
  await page.waitForFunction(()=>document.querySelectorAll('.gm-beast-content').length===2);
  const urls=await page.locator('.gm-beast-intro img').evaluateAll(imgs=>imgs.map(i=>i.src));
  assert.equal(urls[0],urls[1],'Repeated placeholders must share one URL');
  for(const i of [0,1])await page.locator('.gm-beast-card summary').nth(i).click();
  await page.waitForFunction(()=>!document.querySelector('.gm-beast-content')&&gmImageUrls.size===0);
  await page.evaluate(()=>{tab='GM Codex';render();});
  assert.equal(await page.locator('[data-gm-lazy-content]').count(),0);
  await page.locator('.gm-codex-row summary').first().click();
  await page.locator('[data-gm-lazy-content]').waitFor();
  assert((await page.locator('[data-gm-lazy-content]').innerText()).trim());
  await page.evaluate(()=>{tab='Library';render();});
  assert.equal(await page.locator('.reference-entry [data-gm-lazy-content]').count(),0);
  assert.equal(await page.locator('.reference-entry [data-reference-action=use]').count(),0);
  await page.locator('.reference-entry summary').first().click();
  await page.locator('.reference-entry dl').waitFor();
  assert((await page.locator('.reference-entry dl').innerText()).trim());
  // Every repeated portrait in NPCs, source records and snapshots is packed once.
  const storage=await page.evaluate(async()=>{
   gmCreate('campaign','Performance');characters=[{id:'runner',campaignId:gm.campaignId,values:{name:'Runner',attribute_agility:50}}];persist();gmCreate('session','Run');gmToggle('session','runner',true);
   gm.codex.find(e=>e.id==='bestiary-core-creature-air-sylph').portrait=GM_PORTRAIT_PLACEHOLDER;
   tab='Trackers';gmBeginChaseSetup();gmChaseDraftAdd('hero:runner','escapee');gmChaseDraftAdd('creature:bestiary-core-creature-air-sylph','pursuer');gmCreatePursuit(()=>0);
   const chase=gmScene();gmSwitchChaseToCombat();gmSave();
   const packed=JSON.parse(localStorage.getItem(GM_KEY)),restored=gmUnpackStorage(packed),backup=gmBackup();
   if(packed.portraits.length!==1)throw Error('Repeated portrait not deduplicated');
   if(JSON.stringify(backup).includes('__gmPortrait'))throw Error('Storage references leaked into portable backup');
   if(restored.trackers.find(t=>t.id===chase.id).pursuit.people[1].portrait!==GM_PORTRAIT_PLACEHOLDER)throw Error('Chase portrait lost');
   if(gmValidate(backup.gm).trackers.length!==gm.trackers.length)throw Error('Portable backup no longer validates');
   const plain=JSON.stringify({...gm,storageSavedAt:packed.storageSavedAt}).length,compact=JSON.stringify(packed).length;
   // The durable queue retains at most an in-flight write and the latest replacement.
   gmDurableMode=true;let writes=0;const transaction=gmDurableDb.transaction.bind(gmDurableDb);
   gmDurableDb.transaction=(...args)=>{if(args[1]==='readwrite')writes++;return transaction(...args);};
   for(let i=0;i<50;i++){gm.characterNotes.perf='Update '+i;gmSave();}
   await gmDurableQueue;
   if(writes!==1||gmDurablePending||gmStorageIssue)throw Error('Burst did not coalesce to one successful save');
   return {plain,compact,writes,chaseId:chase.id,legacy:backup.gm};
  });
  await page.reload();
  await page.evaluate(async id=>{await gmStorageReady;tab='Trackers';if(gmLoadError)throw Error(gmLoadError);if(gm.characterNotes.perf!=='Update 49')throw Error('Latest coalesced update lost');const c=gm.trackers.find(t=>t.id===id);if(c.pursuit.people[1].portrait!==GM_PORTRAIT_PLACEHOLDER)throw Error('Portrait lost after reload');if(gmScene().trackerKind!=='combat')throw Error('Combat selection lost');},storage.chaseId);
  const legacyContext=await browser.newContext();
  await legacyContext.addInitScript(data=>localStorage.setItem('zweihander-gm-companion-v1',JSON.stringify(data)),storage.legacy);
  const legacyPage=await legacyContext.newPage();await legacyPage.goto(process.env.PREVIEW_URL||'http://localhost:3000/');
  await legacyPage.evaluate(async()=>{await gmStorageReady;if(gmLoadError||!gm.trackers.some(t=>t.pursuit))throw Error('Legacy plain snapshot failed to load');gmSave();if(JSON.parse(localStorage.getItem(GM_KEY)).format!=='zweihander-gm-storage')throw Error('Legacy snapshot failed to migrate on save');});
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({closedBestiaryNodes:closedNodes,portraitFixtureBytesBefore:storage.plain,portraitFixtureBytesAfter:storage.compact,burstWrites:storage.writes}));
  console.log('Passed: lazy Bestiary/GM/Player Codex; shared/released image URLs; portrait deduplication; portable backups; coalesced saves and reload; legacy storage migration.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
