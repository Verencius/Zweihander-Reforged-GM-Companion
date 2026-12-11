const {chromium}=require('playwright');const fs=require('node:fs');const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});try{
 const context=await browser.newContext(),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const hero={id:'saved-character',characterId:'source-character',revision:4,updatedAt:'2026-12-07T10:20:30.000Z',locked:false,campaignId:'campaign',values:{name:'Recovered survivor',character_notes:'Saved notes',attribute_agility:50}};
 await context.addInitScript(record=>{if(!localStorage.getItem('schema7-fixture')){localStorage.setItem('zweihander-reforged-database-version',JSON.stringify({id:'zweihander-reforged',schemaVersion:7,catalogVersion:'2026.12.04.4'}));localStorage.setItem('zweihander-forge-v1',JSON.stringify([record]));localStorage.setItem('zweihander-forge-campaigns-v1',JSON.stringify([{id:'campaign',name:'Saved campaign'}]));localStorage.setItem('schema7-fixture','loaded');}},hero);
 const url=process.env.FORGE_URL||'http://localhost:3000/forge-compatibility';
 if(!process.env.FORGE_URL)await page.route(url,route=>route.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync('Character Forge.html','utf8')}));
 await page.goto(url);
 assert.equal(await page.locator('#character-name').innerText(),'Recovered survivor');assert(!(await page.locator('#status').innerText()).includes('could not be opened'));
 await page.locator('[data-tab=Notes]').click();await page.locator('[data-key=character_notes]').fill('Edited in fixed Forge');
 const updated=await page.evaluate(()=>({record:characters[0],exported:createCharacterExport(),version:databaseMetadata().schemaVersion}));assert.equal(updated.version,7);assert.equal(updated.exported.characterId,'source-character');assert(updated.record.revision>4);assert.equal(updated.exported.values.character_notes,'Edited in fixed Forge');
 await page.reload();assert.equal(await page.locator('#character-name').innerText(),'Recovered survivor');assert.equal(await page.evaluate(()=>characters[0].revision),updated.record.revision);assert.equal(await page.evaluate(()=>characters[0].values.character_notes),'Edited in fixed Forge');
 assert.deepEqual(errors,[]);console.log('Passed: packaged Forge opens schema-7 data as standalone HTML, edits notes, retains permanent identity, increments revision and survives reload.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1)});
