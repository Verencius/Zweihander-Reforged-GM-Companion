const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const elements=new Map(),saved=new Map();
const el=id=>{if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',value:'',listeners:{},removeAttribute(){},addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}});return elements.get(id);};
const ctx={document:{getElementById:el},localStorage:{getItem(){return null},setItem:(key,value)=>saved.set(key,value)},window:{addEventListener(){}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('schema.js','utf8')+'\n'+fs.readFileSync('app.js','utf8'),ctx);
const base=()=>({attribute_combat:35,attribute_willpower:60,attribute_fellowship:70,profession_basic_profession_talent:'Betwixt Two Worlds',profession_basic_toggle_8:true,profession_basic_skill_1:'Occultism',profession_basic_toggle_1:true,profession_basic_skill_2:'Occultism',profession_basic_toggle_2:true,profession_basic_skill_3:'Melee',profession_basic_toggle_3:true,weapon_name_1:'Sword',weapon_skill_1:'M',weapon_damage_1:'1D6+[CB] Damage',weapon_qualities_1:'Hardened',weapon_active_1:true,weapon_name_2:'Bow',weapon_skill_2:'R',weapon_damage_2:'1D6+[CB] Damage',weapon_name_3:'Pistol',weapon_skill_3:'S',weapon_damage_3:'2D6+[CB] Damage',peril_condition_track:'minus10'});
let v=base(),c=ctx.calculate(v);
assert.equal(c.weapons[0].attackSkill,'Occultism','Higher Occultism is used automatically');
assert.equal(c.weapons[0].qualities,'Hardened, Elemental','Equipped weapons gain Elemental without substitution');
assert.equal(c.weapons[1].qualities,'','Unequipped weapons gain no quality');
for(const tier of ['basic','intermediate','advanced']){
 v={...base(),profession_basic_toggle_8:false,['profession_'+tier+'_profession_talent']:'BETWIXT TWO WORLDS',['profession_'+tier+'_toggle_8']:true,weapon_occultism_1:true,weapon_occultism_2:true,weapon_occultism_3:true};
 const before=JSON.stringify(v);c=ctx.calculate(v);
 for(let i=0;i<3;i++){assert.equal(c.weapons[i].attackSkill,'Occultism');assert.equal(c.weapons[i].success,80);assert.equal(c.weapons[i].current,70);}
 assert.deepEqual(Array.from(c.weapons.slice(0,3),w=>w.skillCode),['M','R','S']);
 assert.equal(JSON.stringify(v),before,'Saved formulas and qualities stay unchanged');
 v['profession_'+tier+'_toggle_8']=false;c=ctx.calculate(v);
 assert.equal(c.weapons[0].attackSkill,'Melee');assert.equal(c.weapons[0].qualities,'Hardened');
}
for(const [field,toggle] of [['ancestral_talent',9],['talent_1',16]]){
 c=ctx.calculate({...base(),profession_basic_toggle_8:false,['profession_basic_'+field]:'Betwixt Two Worlds',['profession_basic_toggle_'+toggle]:true,weapon_occultism_1:true});
 assert.equal(c.weapons[0].useOccultism,false);assert.equal(c.weapons[0].attackSkill,'Melee');assert.equal(c.weapons[0].qualities,'Hardened');
}
c=ctx.calculate({...base(),weapon_occultism_1:true,attribute_willpower:5});
assert.equal(c.weapons[0].success,45,'Lower Occultism does not replace the normal skill, including old saved choices');
assert.equal(c.weapons[0].attackSkill,'Melee');
c=ctx.calculate({...base(),attribute_willpower:25});assert.equal(c.weapons[0].attackSkill,'Melee','Equal totals keep the normal skill');
for(const [slot,skill] of [[1,'Melee'],[2,'Ranged'],[3,'Blackpowder']]){
 const v={...base(),attribute_willpower:15};
 assert.equal(ctx.calculate(v).weapons[slot-1].attackSkill,skill,'No substitution at equal or lower totals');
 v.attribute_willpower=16;assert.equal(ctx.calculate(v).weapons[slot-1].attackSkill,slot===1?'Melee':'Occultism');
}
c=ctx.calculate({...base(),weapon_occultism_1:true,profession_basic_ancestral_talent:'Mighty Thews, Forged in Battle',profession_basic_toggle_9:true});
assert.equal(c.weapons[0].damageBonus,2,'Melee damage traits and related Melee ranks are retained');assert.equal(c.weapons[0].success,80,'Melee attack bonuses do not alter Occultism');
c=ctx.calculate({...base(),weapon_occultism_1:true,profession_basic_ancestral_talent:'Clay Construct',profession_basic_toggle_9:true});assert.equal(c.weapons[0].current,80);
c=ctx.calculate({...base(),weapon_qualities_1:'Weak, ELEMENTAL'});assert.equal(c.weapons[0].qualities,'Weak, ELEMENTAL');assert.equal(c.weapons[0].elementalAdded,false,'Existing quality is not duplicated');
v={...base(),profession_intermediate_profession_talent:'Stand & Deliver',profession_intermediate_toggle_8:true,weapon_occultism_1:true};
assert.equal(ctx.calculate(v).weapons[0].attackSkill,'Occultism','Occultism wins when higher than Persuasion');
assert.equal(ctx.calculate({...v,attribute_fellowship:90}).weapons[0].attackSkill,'Persuasion','Keep a higher Stand & Deliver total');
assert.equal(ctx.calculate({...v,attribute_fellowship:80}).weapons[0].attackSkill,'Persuasion','Equal Occultism does not replace Persuasion');
assert.equal(ctx.calculate({...v,weapon_occultism_1:false}).weapons[0].attackSkill,'Occultism','Old unchecked options cannot disable the automatic benefit');
ctx.fixture=base();vm.runInContext("current.values={...current.values,...fixture};tab='Equipment';render();",ctx);
assert(!el('editor').innerHTML.includes('weapon_occultism_'),'Equipment has no Occultism option');
const edit=(key,type,value)=>{for(const fn of el('editor').listeners.input)fn({target:{dataset:{key},type,value,checked:value}});};
edit('attribute_willpower','number',61);
assert(el('overview').innerHTML.includes('Occultism success (Betwixt Two Worlds)'));
assert.equal(JSON.parse(saved.get('zweihander-forge-v1'))[0].values.attribute_willpower,61);
assert.equal(ctx.createLibraryBackup().characters[0].values.attribute_willpower,61);
assert.equal(ctx.createLibraryBackup().characters[0].values.weapon_qualities_1,'Hardened');
edit('weapon_active_1','checkbox',false);assert.equal(el('weapon-elemental-1').innerHTML,'');
edit('weapon_active_1','checkbox',true);assert(el('weapon-elemental-1').innerHTML.includes('+ Elemental'));
let printed=ctx.printMarkup();assert(printed.includes('Hardened, Elemental'));assert(printed.includes('Occultism success (Betwixt Two Worlds)'));assert(!printed.includes('weapon-occultism-option'));
edit('profession_basic_toggle_8','checkbox',false);printed=ctx.printMarkup();assert(!printed.includes('Hardened, Elemental'));assert(!printed.includes('Occultism success (Betwixt Two Worlds)'));
edit('profession_basic_toggle_8','checkbox',true);assert.equal(vm.runInContext('calculate(current.values).weapons[0].attackSkill',ctx),'Occultism','Re-purchasing restores automatic substitution');
vm.runInContext("current.locked=true;render();",ctx);assert(/data-key="weapon_skill_1"[^>]*disabled/.test(el('editor').innerHTML));
edit('weapon_skill_1','radio','R');assert.equal(vm.runInContext('current.values.weapon_skill_1',ctx),'M');
assert(ctx.helpLayout().includes('Betwixt Two Worlds'));assert(ctx.talentGuide().includes('Betwixt Two Worlds'));
console.log('Passed: Betwixt Two Worlds professional gating, automatic higher Occultism with ties and lower totals preserved, Peril, damage/Stand & Deliver coexistence, equipped Elemental without duplicates, live updates, persistence/backups, locks and print.');
