const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const files=['schema.js','general-talents.js','human-talents.js','awakened-talents.js','dhampyr-talents.js','dwarf-talents.js','elf-talents.js','fane-talents.js','firbolg-talents.js','gargoyle-talents.js','grendel-talents.js','midfolk-talents.js','selkie-talents.js','siabra-talents.js','tattertail-talents.js','ubasti-talents.js','vargr-talents.js','woodwose-talents.js','app.js'];
const source=files.map(file=>fs.readFileSync(file,'utf8')).join('\n');
function load(store=new Map()){
 const elements=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',value:'',removeAttribute(){},addEventListener(){}});return elements.get(id);};
 const ctx={document:{getElementById:el},localStorage:{getItem:key=>store.get(key)??null,setItem:(key,value)=>store.set(key,value)},window:{addEventListener(){}}};vm.createContext(ctx);vm.runInContext(source,ctx);return {ctx,store,el};
}
let app=load();
const entries=JSON.parse(app.store.get('zweihander-forge-reference-library-v1')),awakened=entries.filter(e=>e.values.ancestry==='Awakened');
assert.equal(entries.length,299);assert.equal(awakened.length,12);assert.equal(new Set(awakened.map(e=>e.id)).size,12);
assert.deepEqual(awakened.map(e=>e.values.name),['Body of Bronze','Clay Construct','Clockwork Innards','Iron Giant','Living Sculpture','Magical Machine','Marble Beauty','Quicksilver Innards','Reanimated Cadaver','Scarecrow','Steam-powered','Wooden Warrior']);
assert(awakened.every(e=>e.kind==='talent'&&e.library==='Core'&&e.locked&&e.values.talent_type==='ancestral'&&e.values.description.trim()));
assert.equal(awakened.find(e=>e.values.name==='Iron Giant').values.description,'Add 1D6 to all Damage, but creatures gain a Help Die to attack you.');
assert(awakened.find(e=>e.values.name==='Living Sculpture').values.description.includes('[WB] minutes'));
const clay=awakened.find(e=>e.values.name==='Clay Construct');assert(app.ctx.applyReferenceEntry(clay.id,'basic:ancestral_talent'));
assert.equal(vm.runInContext('current.values.profession_basic_ancestral_talent_desc',app.ctx),clay.values.description);
assert.equal(app.ctx.createLibraryBackup().referenceLibrary.filter(e=>e.values.ancestry==='Awakened').length,12);
assert.equal(app.ctx.createReferenceLibraryExport('Core').entries.filter(e=>e.values.ancestry==='Awakened').length,12);
vm.runInContext("tab='Library';referenceSearch='Awakened';render();",app.ctx);assert(app.el('editor').innerHTML.includes('Wooden Warrior'));assert(!app.el('editor').innerHTML.includes('Adventurous Spirit'));
app=load(app.store);assert.equal(vm.runInContext('referenceEntries.length',app.ctx),299);
vm.runInContext("referenceEntries.find(e=>e.values.name==='Clay Construct').locked=false;referenceEntries.find(e=>e.values.name==='Clay Construct').values.description='My revised effect';persist();",app.ctx);
app=load(app.store);assert.equal(vm.runInContext("referenceEntries.find(e=>e.values.name==='Clay Construct').locked",app.ctx),false);assert.equal(vm.runInContext("referenceEntries.find(e=>e.values.name==='Clay Construct').values.description",app.ctx),'My revised effect');
const other={...clay,id:'custom-clay',values:{...clay.values,ancestry:'Custom'}};
const merged=app.ctx.mergeBundledTalents([other],[clay],'ancestral');assert.equal(merged.entries.length,2,'Same-named talents from different ancestries stay separate');
const match=app.ctx.mergeBundledTalents([{...clay,id:'existing-clay',locked:false}],[clay],'ancestral');assert.equal(match.added,0);assert.equal(match.entries[0].id,'existing-clay');assert(match.entries[0].locked);
const bundle=fs.readFileSync('Character Forge.html','utf8');assert(bundle.includes('const BUNDLED_AWAKENED_TALENTS'));assert(!bundle.includes('src="awakened-talents.js"'));
const dhampyr=entries.filter(e=>e.values.ancestry==='Dhampyr');assert.equal(dhampyr.length,12);
assert.deepEqual(dhampyr.map(e=>e.values.name),['Aura of Fear','Bloodline Resilience','Ethereal Projection','Feast of Darkness','Inhuman Strength','Midnight Child','Otherworldly Voice','Penumbran Origin','Preternatural Reflexes','Twilight Vision','Vampiric Allure','Whispers of the Night']);
assert(dhampyr.every(e=>e.kind==='talent'&&e.library==='Core'&&e.locked&&e.values.talent_type==='ancestral'&&e.values.description.trim()));
assert.equal(dhampyr.find(e=>e.values.name==='Otherworldly Voice').values.description,'When you succeed at using Taunt in a fight scene or Toughness to intimidate a creature, they also suffer 1D10+[BB] Peril.');
const strength=dhampyr.find(e=>e.values.name==='Inhuman Strength');assert(app.ctx.applyReferenceEntry(strength.id,'intermediate:ancestral_talent'));
assert.equal(vm.runInContext('current.values.profession_intermediate_ancestral_talent_desc',app.ctx),strength.values.description);
assert.equal(app.ctx.createLibraryBackup().referenceLibrary.filter(e=>e.values.ancestry==='Dhampyr').length,12);
assert.equal(app.ctx.createReferenceLibraryExport('Core').entries.filter(e=>e.values.ancestry==='Dhampyr').length,12);
vm.runInContext("tab='Library';referenceSearch='Dhampyr';render();",app.ctx);assert(app.el('editor').innerHTML.includes('Whispers of the Night'));assert(!app.el('editor').innerHTML.includes('Wooden Warrior'));
vm.runInContext("referenceEntries.find(e=>e.values.name==='Aura of Fear').locked=false;referenceEntries.find(e=>e.values.name==='Aura of Fear').values.description='My Dhampyr revision';persist();",app.ctx);
app=load(app.store);assert.equal(vm.runInContext('referenceEntries.length',app.ctx),299);assert.equal(vm.runInContext("referenceEntries.find(e=>e.values.name==='Aura of Fear').values.description",app.ctx),'My Dhampyr revision');assert.equal(vm.runInContext("referenceEntries.find(e=>e.values.name==='Aura of Fear').locked",app.ctx),false);
assert(bundle.includes('const BUNDLED_DHAMPYR_TALENTS'));assert(!bundle.includes('src="dhampyr-talents.js"'));
for(const [ancestry,names] of [
 ['Fane',["Amphibious Ancestry", "Blend In", "Half-beast", "Cut & Run", "Hide of Scales", "Liquid Poise", "Monstrous Leap", "Nimble Undulation", "Razor-sharp Claws", "Serpentine Fangs", "Third Eye", "Tongue of Snakes"]],
 ['Firbolg',["Big Folk", "Broad-bellied", "Camaraderie", "Calloused Body", "Fomorian Curse", "Frightening Bellow", "Hunger Pangs", "Leathery Skin", "Mighty Thews", "Overwhelming Grip", "Rotgut Spray", "Vigorous Metabolism"]],
 ['Gargoyle',["Chimeric Facade", "Crumbling Grotesque", "Dark Flight", "Ethereal Innards", "Fend off Evil", "Fleshcage", "Horrific Claws", "Limestone Body", "Mind’s Eye", "Monstrous Body", "Rooftop Prowler", "Turn to Stone"]],
 ['Grendel',["Animal Magnetism", "Calming Disposition", "Half-Beast", "Lamb to the Slaughter", "Mender's Hands", "Musky Odor", "Nature's Wisdom", "One With Nature", "Rear Up", "Urban Ways", "War Bray", "Way of the Wild"]],
 ['Midfolk',["Bend Like a Reed", "Cat-like Reflexes", "Chaos is a Ladder", "Craven", "Deep Sleeper", "Farsight", "Fieldwarden", "Fleet-footed", "Humble Beginnings", "Low Blow", "Rational Mind", "Well-fed"]],
 ['Selkie',["Born from Salt", "Brineheart", "Child of the Foam", "Deepblood", "Empathic Bond", "Eyes of the Underdepths", "Friend to Animals", "Saltborne", "Seal Skin", "Silken Voice", "Song of the Sea", "Well-dipper"]],
 ['Siabra',["Mask of Apprehension", "Mask of Contempt", "Mask of Delight", "Mask of Fear", "Mask of Fury", "Mask of Guilt", "Mask of Intrigue", "Mask of Influence", "Mask of Revulsion", "Mask of Sabotage", "Mask of Shame", "Mask of Sorrow"]],
 ['Tattertail',["Cloak & Dagger", "Dynastic Scion", "Nose for Danger", "Prehensile Tail", "Servile Appearance", "Shadow Diplomacy", "Skitter Away", "Slim Wrists", "Slow Mutation", "Upper Crust", "Web of Intrigue", "Whiskersight"]],
 ['Ubasti',["Blue-blooded", "Cat Scratch Fever", "Feline Orientation", "Hunter & Prey", "Jinx", "Mind Power", "Nine Lives", "Saber-toothed", "Sight Beyond Sight", "Survival Instincts", "Thunder Cat", "Without Bounds"]],
 ['Vargr',["Apex Predator", "Bare Your Teeth", "Feral Intuition", "Howl to the Ancestors", "Leader of the Pack", "Lick Your Wounds", "Lone Wolf", "Moonlight Eyes", "Pack Hunter", "Shadow's Own", "Warg-blooded", "Wilder's Embrace"]],
 ['Woodwose',["Bloody Glee", "Cragborn Intuition", "Denizen of the Root", "Escape Artist", "Roll With It", "Rule of Three", "Sharp Practice", "Skeleton Key", "Squatling", "Tirade of Misery", "Tunnel Vision", "Underfoot"]],
 ['Dwarf',['Cavesight','Children of the Earth','Combat Prowess','Consume Alcohol','Dwarven Warfare','Grudgebearer','Ironclad','Runemarked Glory','Stentorian Voice','Stoneheaded','Strength of the Mountain','Unbent & Unbroken']],
 ['Elf',['Ageless Knowledge','Deadly Aim','Fey Treachery','Hand of the Veil','Immortal Blessing','Lament of the Ages','Meditative State','Mistwalker',"Nature's Own",'Nighteyes','Way of the Bow','Wyrdsight']]
]){
 const talents=entries.filter(e=>e.values.ancestry===ancestry);assert.deepEqual(talents.map(e=>e.values.name),names);
 assert(talents.every(e=>e.kind==='talent'&&e.library==='Core'&&e.locked&&e.values.talent_type==='ancestral'&&e.values.description.trim()));
 assert.equal(app.ctx.createLibraryBackup().referenceLibrary.filter(e=>e.values.ancestry===ancestry).length,12);
 assert.equal(app.ctx.createReferenceLibraryExport('Core').entries.filter(e=>e.values.ancestry===ancestry).length,12);
 app.ctx.searchAncestry=ancestry;vm.runInContext("tab='Library';referenceSearch=searchAncestry;render();",app.ctx);
 assert(app.el('editor').innerHTML.includes(names[0].replaceAll('&','&amp;')));assert(!app.el('editor').innerHTML.includes('Whispers of the Night'));
 assert(bundle.includes('const BUNDLED_'+ancestry.toUpperCase()+'_TALENTS'));assert(!bundle.includes('src="'+ancestry.toLowerCase()+'-talents.js"'));
}
const dwarf=entries.find(e=>e.values.name==='Grudgebearer');assert.equal(dwarf.values.description,'When you roll faces “5 to 6” on a Damage die with Melee weapons, roll another 1D6 and add it to the total.');
const elf=entries.find(e=>e.values.name==='Deadly Aim');assert(app.ctx.applyReferenceEntry(elf.id,'advanced:ancestral_talent'));assert.equal(vm.runInContext('current.values.profession_advanced_ancestral_talent_desc',app.ctx),elf.values.description);
vm.runInContext("referenceEntries.find(e=>e.values.name==='Cavesight').locked=false;referenceEntries.find(e=>e.values.name==='Nighteyes').values.description='My Elf revision';persist();",app.ctx);
app=load(app.store);assert.equal(vm.runInContext('referenceEntries.length',app.ctx),299);assert.equal(vm.runInContext("referenceEntries.find(e=>e.values.name==='Cavesight').locked",app.ctx),false);assert.equal(vm.runInContext("referenceEntries.find(e=>e.values.name==='Nighteyes').values.description",app.ctx),'My Elf revision');
const fresh=load();
for(const [ancestry,name,tier] of [['Fane','Liquid Poise','basic'],['Firbolg','Calloused Body','intermediate']]){
 const talent=entries.find(e=>e.values.ancestry===ancestry&&e.values.name===name);assert(fresh.ctx.applyReferenceEntry(talent.id,tier+':ancestral_talent'));
 fresh.ctx.fieldKey='profession_'+tier+'_ancestral_talent_desc';assert.equal(vm.runInContext('current.values[fieldKey]',fresh.ctx),talent.values.description);
}
assert.equal(entries.find(e=>e.values.name==='Third Eye').values.description,'You can see in the dark below ground, providing you can hear.');
assert.equal(entries.find(e=>e.values.name==='Fomorian Curse').values.description,'When you suffer an Injury, roll 1D6. If it lands on face “6”, ignore it but you gain 1 Corruption.');
vm.runInContext("referenceEntries.find(e=>e.values.name==='Liquid Poise').locked=false;referenceEntries.find(e=>e.values.name==='Calloused Body').values.description='My Firbolg revision';persist();",fresh.ctx);
const reloaded=load(fresh.store);assert.equal(vm.runInContext('referenceEntries.length',reloaded.ctx),299);assert.equal(vm.runInContext("referenceEntries.find(e=>e.values.name==='Liquid Poise').locked",reloaded.ctx),false);assert.equal(vm.runInContext("referenceEntries.find(e=>e.values.name==='Calloused Body').values.description",reloaded.ctx),'My Firbolg revision');
const halfBeasts=entries.filter(e=>e.values.name.toLowerCase()==='half-beast');assert.equal(halfBeasts.length,2);assert.notEqual(halfBeasts[0].values.description,halfBeasts[1].values.description);
const gargoyle=entries.find(e=>e.values.name==='Monstrous Body');assert(reloaded.ctx.applyReferenceEntry(gargoyle.id,'advanced:ancestral_talent'));assert.equal(vm.runInContext('current.values.profession_advanced_ancestral_talent_desc',reloaded.ctx),gargoyle.values.description);
const grendel=halfBeasts.find(e=>e.values.ancestry==='Grendel');assert.equal(grendel.values.description,'Permanently reduce Move Action cost by -1 Action Point (to a minimum of 1 AP).');
const grendelCharacter=load();assert(grendelCharacter.ctx.applyReferenceEntry(grendel.id,'basic:ancestral_talent'));assert.equal(vm.runInContext('current.values.profession_basic_ancestral_talent_desc',grendelCharacter.ctx),grendel.values.description);
vm.runInContext("referenceEntries.find(e=>e.values.name==='Mind’s Eye').locked=false;referenceEntries.find(e=>e.values.name==='War Bray').values.description='My Grendel revision';persist();",grendelCharacter.ctx);
const finalReload=load(grendelCharacter.store);assert.equal(vm.runInContext('referenceEntries.length',finalReload.ctx),299);assert.equal(vm.runInContext("referenceEntries.find(e=>e.values.name==='Mind’s Eye').locked",finalReload.ctx),false);assert.equal(vm.runInContext("referenceEntries.find(e=>e.values.name==='War Bray').values.description",finalReload.ctx),'My Grendel revision');
const coastalCharacter=load();
for(const [ancestry,name,tier] of [['Midfolk','Fieldwarden','basic'],['Selkie','Seal Skin','intermediate']]){
 const talent=entries.find(e=>e.values.ancestry===ancestry&&e.values.name===name);assert(coastalCharacter.ctx.applyReferenceEntry(talent.id,tier+':ancestral_talent'));
 coastalCharacter.ctx.descKey='profession_'+tier+'_ancestral_talent_desc';assert.equal(vm.runInContext('current.values[descKey]',coastalCharacter.ctx),talent.values.description);
}
assert.equal(entries.find(e=>e.values.name==='Bend Like a Reed').values.description,'Reference [BB] or [FB] to determine your Damage Thresholds. You are also immune to the Taunt fight action.');
assert(entries.find(e=>e.values.name==='Well-dipper').values.description.endsWith('with one splash for “yes” and two for “no.”'));
vm.runInContext("referenceEntries.find(e=>e.values.name==='Fieldwarden').locked=false;referenceEntries.find(e=>e.values.name==='Seal Skin').values.description='My Selkie revision';persist();",coastalCharacter.ctx);
const coastalReload=load(coastalCharacter.store);assert.equal(vm.runInContext('referenceEntries.length',coastalReload.ctx),299);assert.equal(vm.runInContext("referenceEntries.find(e=>e.values.name==='Fieldwarden').locked",coastalReload.ctx),false);assert.equal(vm.runInContext("referenceEntries.find(e=>e.values.name==='Seal Skin').values.description",coastalReload.ctx),'My Selkie revision');
const maskedCharacter=load();
for(const [ancestry,name,tier] of [['Siabra','Mask of Apprehension','basic'],['Tattertail','Cloak & Dagger','intermediate']]){
 const talent=entries.find(e=>e.values.ancestry===ancestry&&e.values.name===name);assert(maskedCharacter.ctx.applyReferenceEntry(talent.id,tier+':ancestral_talent'));
 maskedCharacter.ctx.descKey='profession_'+tier+'_ancestral_talent_desc';assert.equal(vm.runInContext('current.values[descKey]',maskedCharacter.ctx),talent.values.description);
}
assert.equal(entries.find(e=>e.values.name==='Mask of Influence').values.description,'After suffering Peril, all other survivors who can see you move one step up the Peril Condition Track. This is usable once per day.');
assert.equal(entries.find(e=>e.values.name==='Prehensile Tail').values.description,"You don't have to use Action Points to swap tools or weapons in a fight scene. You can carry 1 additional weapon or tool.");
vm.runInContext("referenceEntries.find(e=>e.values.name==='Mask of Apprehension').locked=false;referenceEntries.find(e=>e.values.name==='Cloak & Dagger').values.description='My Tattertail revision';persist();",maskedCharacter.ctx);
const maskedReload=load(maskedCharacter.store);assert.equal(vm.runInContext('referenceEntries.length',maskedReload.ctx),299);assert.equal(vm.runInContext("referenceEntries.find(e=>e.values.name==='Mask of Apprehension').locked",maskedReload.ctx),false);assert.equal(vm.runInContext("referenceEntries.find(e=>e.values.name==='Cloak & Dagger').values.description",maskedReload.ctx),'My Tattertail revision');
const wildCharacter=load();
for(const [ancestry,name,tier] of [['Ubasti','Blue-blooded','basic'],['Vargr','Warg-blooded','intermediate'],['Woodwose','Underfoot','advanced']]){
 const talent=entries.find(e=>e.values.ancestry===ancestry&&e.values.name===name);assert(wildCharacter.ctx.applyReferenceEntry(talent.id,tier+':ancestral_talent'));
 wildCharacter.ctx.descKey='profession_'+tier+'_ancestral_talent_desc';assert.equal(vm.runInContext('current.values[descKey]',wildCharacter.ctx),talent.values.description);
}
assert.equal(entries.find(e=>e.values.name==='Warg-blooded').values.description,'When you are Seriously Wounded, Grievously Wounded, or Dying!, add +3 to Damage Thresholds.');
assert.equal(entries.find(e=>e.values.name==='Sharp Practice').values.description,'You Flip To succeed on Guile Tests to tell lies. When you succeed, move one step up the Peril Condition Track.');
vm.runInContext("referenceEntries.find(e=>e.values.name==='Blue-blooded').locked=false;referenceEntries.find(e=>e.values.name==='Warg-blooded').values.description='My Vargr revision';referenceEntries=referenceEntries.filter(e=>e.values.name!=='Squatling');persist();",wildCharacter.ctx);
const wildReload=load(wildCharacter.store);assert.equal(vm.runInContext('referenceEntries.length',wildReload.ctx),298);assert.equal(vm.runInContext("referenceEntries.find(e=>e.values.name==='Blue-blooded').locked",wildReload.ctx),false);assert.equal(vm.runInContext("referenceEntries.find(e=>e.values.name==='Warg-blooded').values.description",wildReload.ctx),'My Vargr revision');assert.equal(vm.runInContext("referenceEntries.some(e=>e.values.name==='Squatling')",wildReload.ctx),false);
console.log('Passed: locked Core ancestral catalogs with 12 talents per supplied ancestry, ancestry separation/search, supplied effects, character imports, exports/backups, reload preservation and offline bundle.');
