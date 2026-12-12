/* Install bundled Bestiary portraits once, preserving custom images and removals. */
const GM_BESTIARY_ART_PACK='bestiary-combat-art-v1';
const GM_BESTIARY_MOB_ART_PACK='bestiary-combat-mobs-v1';
function gmInstallBestiaryArtwork(){
 if(gmLoadError||gmStorageLoading)return false;
 const installed=gm.installedCodexPacks||[],initial=!installed.includes(GM_BESTIARY_ART_PACK),mobs=!installed.includes(GM_BESTIARY_MOB_ART_PACK);
 if(!initial&&!mobs)return false;
 const next=gm.codex.map(entry=>{
  if(entry.kind!=='creature'||!GM_BESTIARY_ART[entry.id])return entry;
  const missing=initial&&!entry.portrait;
  const previousMob=mobs&&Object.hasOwn(GM_BESTIARY_ART_PREVIOUS_MOBS,entry.id)&&entry.portrait===GM_BESTIARY_ART_PREVIOUS_MOBS[entry.id];
  return missing||previousMob?{...entry,portrait:GM_BESTIARY_ART[entry.id]}:entry;
 });
 const candidate={...gm,codex:next,installedCodexPacks:[...installed,...(initial?[GM_BESTIARY_ART_PACK]:[]),...(mobs?[GM_BESTIARY_MOB_ART_PACK]:[])]};
 gmValidate(candidate);
 gm.codex=next;gm.installedCodexPacks=candidate.installedCodexPacks;gmSave();
 return true;
}
Promise.resolve(gmStorageReady).then(()=>{if(gmInstallBestiaryArtwork())render();});
