const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const bundle=fs.readFileSync('gm-bestiary-art.js','utf8'),installer=fs.readFileSync('gm-artwork.js','utf8');
const catalog=JSON.parse(fs.readFileSync('assets/bestiary-art/catalog.json','utf8'));
async function harness({codex,packs=[],loading=false,error=''}={}){
 const c={gm:{codex:codex||catalog.map(e=>({...e,kind:'creature'})),installedCodexPacks:[...packs]},gmStorageLoading:loading,gmLoadError:error,gmStorageReady:Promise.resolve(),saves:0,renders:0,gmValidate(v){assert(v.codex.every(e=>!e.portrait||e.portrait.startsWith('data:image/')));},gmSave(){c.saves++},render(){c.renders++}};
 vm.createContext(c);vm.runInContext(bundle+'\n'+installer,c);await new Promise(setImmediate);return c;
}
(async()=>{
 const c=await harness();assert.equal(c.gm.codex.length,78);assert(c.gm.codex.every(e=>e.portrait.startsWith('data:image/jpeg;base64,')));assert.equal(c.saves,1);assert.equal(c.renders,1);assert.equal(c.gmInstallBestiaryArtwork(),false);
 const before=JSON.stringify(c.gm.codex.map(({portrait,...entry})=>entry));assert.equal(before,JSON.stringify(catalog.map(e=>({...e,kind:'creature'}))));
 c.gm.codex[0].portrait='';assert.equal(c.gmInstallBestiaryArtwork(),false);assert.equal(c.gm.codex[0].portrait,'','A deliberately removed image stays removed');
 const custom='data:image/png;base64,dXNlci1pbWFnZQ==';
 const mixed=await harness({codex:[{...catalog[0],kind:'creature',portrait:custom},{...catalog[1],kind:'creature'},{id:'custom',kind:'creature',name:'Custom'},{id:catalog[2].id,kind:'trait'}]});
 assert.equal(mixed.gm.codex[0].portrait,custom);assert(mixed.gm.codex[1].portrait);assert(!mixed.gm.codex[2].portrait);assert(!mixed.gm.codex[3].portrait);assert.equal(mixed.gm.codex.length,4,'Removed library entries are not restored');
 const waiting=await harness({loading:true});assert.equal(waiting.saves,0);waiting.gmStorageLoading=false;assert(waiting.gmInstallBestiaryArtwork());
 const bad=await harness({error:'Invalid saved data'});assert.equal(bad.saves,0);
 const ids=vm.runInContext('Object.keys(GM_BESTIARY_ART)',c);assert.deepEqual(Array.from(ids).sort(),catalog.map(e=>e.id).sort());
 const old=JSON.parse(fs.readFileSync('assets/bestiary-art/previous-mob-portraits.json','utf8'));
 const mobs=JSON.parse(fs.readFileSync('Bestiary Core.json','utf8')).entries.filter(e=>e.kind==='creature'&&/\bmob\b/i.test(e.risk||''));
 assert.deepEqual(Object.keys(old).sort(),mobs.map(e=>e.id).sort());assert.equal(mobs.length,5);
 const newArt=vm.runInContext('({...GM_BESTIARY_ART})',c);
 for(const mob of mobs)assert.notEqual(newArt[mob.id],old[mob.id],'Mob artwork must be revised');
 const prior=catalog.map(e=>({...e,kind:'creature',portrait:old[e.id]||newArt[e.id]}));
 const upgraded=await harness({codex:prior,packs:['bestiary-combat-art-v1']});
 assert(upgraded.gm.codex.every(e=>e.portrait===newArt[e.id]));assert.equal(upgraded.saves,1);assert.equal(upgraded.gmInstallBestiaryArtwork(),false);
 const protectedMobs=await harness({packs:['bestiary-combat-art-v1'],codex:[{...mobs[0],portrait:custom},{...mobs[1],portrait:''},{...mobs[2],portrait:old[mobs[2].id]}]});
 assert.equal(protectedMobs.gm.codex[0].portrait,custom);assert.equal(protectedMobs.gm.codex[1].portrait,'');assert.equal(protectedMobs.gm.codex[2].portrait,newArt[mobs[2].id]);
 assert(fs.readFileSync('gm-index.html','utf8').includes('gm-bestiary-art.js'));assert(fs.readFileSync('gm-index.html','utf8').includes('gm-artwork.js'));
 console.log('Passed: 78 portraits, five Mob-tagged upgrades, exact prior-image matching, custom images/removals preserved, one-time installation, durable-storage readiness, unchanged stats and entry counts.');
})().catch(error=>{console.error(error);process.exitCode=1;});
