const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const elements=new Map(),saved=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',value:'',listeners:{},removeAttribute(){},addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}});return elements.get(id);};
const ctx={document:{getElementById:el},localStorage:{getItem(){return null},setItem:(key,value)=>saved.set(key,value)},window:{addEventListener(){}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('schema.js','utf8')+'\n'+fs.readFileSync('app.js','utf8'),ctx);
const base=()=>({attribute_combat:35,attribute_brawn:35,attribute_willpower:35,profession_basic_talent_1:'Two-weapon Fighting',profession_basic_toggle_16:true,weapon_name_1:'Sword',weapon_skill_1:'M',weapon_damage_1:'1D6+[CB] Damage',weapon_damage_type_1:'D',weapon_active_1:true,weapon_name_2:'Sap',weapon_skill_2:'M',weapon_damage_2:'1D6+[CB] Damage',weapon_damage_type_2:'P',weapon_active_2:true,weapon_name_3:'Pistol',weapon_skill_3:'S',weapon_damage_3:'2D6+[CB] Damage'});
let v=base(),c=ctx.calculate(v);
assert.equal(c.twoWeaponFightingActive,true);assert.equal(c.weapons[0].damageBonus,2);assert.equal(c.weapons[1].damageBonus,2);assert.equal(c.weapons[2].damageBonus,0);
assert.equal(c.weapons[0].damageFormula,'1D6+[CB] + 2 Damage');assert.equal(c.weapons[1].damageFormula,'1D6+[CB] + 2 Peril');
const baseline=ctx.calculate({...v,profession_basic_toggle_16:false});assert.equal(c.damage.total,baseline.damage.total);assert.equal(c.peril.total,baseline.peril.total);
for(const changes of [{weapon_active_1:false},{weapon_active_1:false,weapon_active_2:false},{weapon_active_3:true},{weapon_qualities_1:'Reach'},{weapon_qualities_2:'Defensive, REACH (2)'},{profession_basic_toggle_16:false}]){
 const result=ctx.calculate({...v,...changes});assert.equal(result.twoWeaponFightingActive,false);assert.equal(result.weapons[0].damageBonus,0);assert.equal(result.weapons[1].damageBonus,0);
}
for(const tier of ['basic','intermediate','advanced'])for(let slot=1;slot<=3;slot++)assert.equal(ctx.calculate({...v,profession_basic_toggle_16:false,['profession_'+tier+'_talent_'+slot]:'Two‑weapon Fighting',['profession_'+tier+'_toggle_'+(15+slot)]:true}).twoWeaponFightingActive,true);
assert.equal(ctx.calculate({...v,profession_basic_toggle_16:false,profession_basic_toggle_8:true,profession_basic_profession_talent:'Two-weapon Fighting'}).twoWeaponFightingActive,false);
// These ancestral traits let Reach Melee weapons count as one-handed without losing their Brawn bonus.
for(const trait of ['Mountain Among Men','Inhuman Strength','Big Folk','Monstrous Body'])for(const tier of ['basic','intermediate','advanced']){
 const fixture={...base(),['profession_'+tier+'_ancestral_talent']:trait,['profession_'+tier+'_toggle_9']:true,weapon_qualities_1:'Reach',weapon_qualities_2:'Defensive, REACH (2)'};
 const result=ctx.calculate(fixture);
 assert.equal(result.twoWeaponFightingActive,true,trait+' allows two Reach Melee weapons');
 assert.equal(result.attributes.Brawn.bonus,4,trait+' keeps its existing +1 Brawn Bonus');
 assert.equal(result.weapons[0].damageBonus,2);assert.equal(result.weapons[1].damageBonus,2);
 assert.equal(result.weapons[1].damageFormula,'1D6+[CB] + 2 Peril');
 assert.equal(ctx.calculate({...fixture,['profession_'+tier+'_toggle_9']:false}).twoWeaponFightingActive,false);
 assert.equal(ctx.calculate({...fixture,profession_basic_toggle_16:false}).twoWeaponFightingActive,false,'Still requires Two-weapon Fighting');
 assert.equal(ctx.calculate({...fixture,weapon_active_2:false}).twoWeaponFightingActive,false);
 assert.equal(ctx.calculate({...fixture,weapon_active_3:true}).twoWeaponFightingActive,false,'Still requires exactly two equipped weapons');
 for(const type of ['R','S'])assert.equal(ctx.calculate({...fixture,weapon_skill_2:type}).twoWeaponFightingActive,false,'Reach exemption only covers Melee weapons');
 assert.equal(ctx.calculate({...fixture,weapon_skill_2:'R',weapon_qualities_2:'Weak'}).twoWeaponFightingActive,true,'A non-Reach weapon can be paired with exempt Melee');
}
for(const [field,toggle] of [['profession_talent',8],['talent_2',17]])assert.equal(ctx.calculate({...base(),['profession_basic_'+field]:'Mountain Among Men',['profession_basic_toggle_'+toggle]:true,weapon_qualities_1:'Reach'}).twoWeaponFightingActive,false,'Exemption requires an ancestral talent');
const substituted={...base(),profession_basic_ancestral_talent:'Big Folk',profession_basic_toggle_9:true,profession_basic_profession_talent:'Stand & Deliver, Betwixt Two Worlds',profession_basic_toggle_8:true,attribute_fellowship:60,attribute_willpower:70,weapon_qualities_1:'Reach'};
assert.equal(ctx.calculate(substituted).weapons[0].attackSkill,'Occultism');assert.equal(ctx.calculate(substituted).twoWeaponFightingActive,true,'Exemption follows Melee type after attack substitution');
assert.equal(ctx.calculate({...substituted,profession_basic_profession_talent:'Stand & Deliver'}).twoWeaponFightingActive,true);
assert.equal(ctx.calculate({...v,weapon_damage_type_1:undefined}).weapons[0].damageType,'D');
assert.equal(ctx.calculate({...v,weapon_damage_type_2:undefined,weapon_damage_2:'1D6+[CB] Peril'}).weapons[1].damageType,'P');
assert.equal(ctx.calculate({...v,weapon_damage_type_2:'D',weapon_damage_2:'1D6+[CB] Peril'}).weapons[1].damageFormula,'1D6+[CB] + 2 Damage');
v={...v,weapon_damage_type_1:'P',profession_basic_ancestral_talent:'Mighty Thews, Forged in Battle, Iron Giant',profession_basic_toggle_9:true,profession_basic_skill_1:'Melee',profession_basic_toggle_1:true,profession_basic_skill_2:'Melee',profession_basic_toggle_2:true,profession_basic_profession_talent:'Battle Frenzy',profession_basic_toggle_8:true,damage_condition_track:'seriously',damage_temporary:3};
c=ctx.calculate(v);assert.equal(c.weapons[0].damageBonus,8);assert.equal(c.weapons[0].damageDice,2);assert.equal(c.weapons[0].damageFormula,'1D6+[CB] + 2D6 + 8 Peril','Other bonuses apply to P as requested');
assert.equal(c.weapons[0].success,60,'Attack probability stays tied to M / R / S');
ctx.fixture=base();vm.runInContext("current.values={...current.values,...fixture};tab='Equipment';render();",ctx);
assert.equal((el('editor').innerHTML.match(/class="weapon-skill-picker weapon-damage-type-picker"/g)||[]).length,6);
assert(el('editor').innerHTML.includes('aria-label="Damage" checked'));assert(el('editor').innerHTML.includes('aria-label="Peril" checked'));
const edit=(key,value,type='radio',checked)=>{for(const fn of el('editor').listeners.input)fn({target:{dataset:{key},value,type,checked}});};
edit('weapon_damage_type_1','P');assert(el('overview').innerHTML.includes(' + 2 Peril'));
assert.equal(JSON.parse(saved.get('zweihander-forge-v1'))[0].values.weapon_damage_type_1,'P');
assert.equal(ctx.createLibraryBackup().characters[0].values.weapon_damage_1,'1D6+[CB] Damage');
assert(!el('overview').innerHTML.includes('weapon-damage-type-picker'),'Overview remains read-only');
assert(ctx.printMarkup().includes('1D6+[CB] + 2 Peril'));
edit('weapon_active_2','', 'checkbox',false);assert(!el('overview').innerHTML.includes(' + 2 Peril'));
edit('weapon_active_2','', 'checkbox',true);assert(el('overview').innerHTML.includes(' + 2 Peril'));
edit('weapon_qualities_2','Reach','text');assert(!el('overview').innerHTML.includes(' + 2 Peril'));
edit('profession_basic_ancestral_talent','Monstrous Body','text');
edit('profession_basic_toggle_9','', 'checkbox',true);assert(el('overview').innerHTML.includes(' + 2 Peril'));assert(ctx.printMarkup().includes('1D6+[CB] + 2 Peril'));
assert.equal(ctx.createLibraryBackup().characters[0].values.weapon_qualities_2,'Reach','Exemption does not remove the entered Reach quality');
edit('profession_basic_toggle_9','', 'checkbox',false);assert(!el('overview').innerHTML.includes(' + 2 Peril'));
vm.runInContext('current.locked=true;render();',ctx);assert(/data-key="weapon_damage_type_1"[^>]*disabled/.test(el('editor').innerHTML));
edit('weapon_damage_type_1','D');assert.equal(vm.runInContext('current.values.weapon_damage_type_1',ctx),'P');
assert(ctx.helpLayout().includes('Two-weapon Fighting'));assert(ctx.talentGuide().includes('Two-weapon Fighting'));
console.log('Passed: D/P selection, Two-weapon Fighting purchase/equipment/Reach gating, four ancestral Melee exemptions with existing Brawn bonuses, substitutions, +2 output routing, live updates, persistence, print and locks.');
