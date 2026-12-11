const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const elements=new Map(),saved=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',value:'',listeners:{},removeAttribute(){},addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}});return elements.get(id);};
const ctx={document:{getElementById:el},localStorage:{getItem(){return null},setItem:(key,value)=>saved.set(key,value)},window:{addEventListener(){}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('schema.js','utf8')+'\n'+fs.readFileSync('app.js','utf8'),ctx);
const base=()=>({attribute_combat:35,attribute_brawn:40,attribute_agility:40,attribute_perception:40,attribute_intelligence:40,attribute_willpower:40,attribute_fellowship:40,profession_basic_profession_talent:'Hitter Type (Lead-Off)',profession_basic_toggle_8:true,weapon_name_1:'Basebrawl Mace',weapon_active_1:true,weapon_skill_1:'M',weapon_damage_1:'1D6+[CB] Damage',weapon_name_2:'Bow',weapon_skill_2:'R',weapon_name_3:'Pistol',weapon_skill_3:'S',weapon_active_2:true,weapon_active_3:true,weapon_name_4:'Sword',weapon_skill_4:'M',weapon_active_4:true,hitter_lead_off_hits:2,peril_condition_track:'minus10'});
for(const tier of ['basic','intermediate','advanced']){
 const v={...base(),profession_basic_toggle_8:false,['profession_'+tier+'_profession_talent']:'Hitter Type( Lead‑Off )',['profession_'+tier+'_toggle_8']:true},before=JSON.stringify(v),c=ctx.calculate(v);
 assert.equal(c.hitterLeadOffEligible,true);assert.equal(c.hitterLeadOffBonus,6);
 for(const [name,skill] of Object.entries(c.skills))assert.equal(skill.total,skill.attribute==='Combat'?35:40,name);
 assert.equal(c.weapons[0].success,41);assert.equal(c.weapons[0].current,31);for(const weapon of c.weapons.slice(1,4)){assert.equal(weapon.success,35);assert.equal(weapon.current,25);assert.equal(weapon.leadOffBonus,0);}
 assert.equal(c.attributes.Combat.score,35);assert.equal(c.attributes.Combat.bonus,3);assert.equal(c.weapons[0].damageBonus,0);
 assert.equal(JSON.stringify(v),before);
}
assert.equal(ctx.calculate({...base(),profession_basic_toggle_8:false}).hitterLeadOffBonus,0);
for(const [field,toggle] of [['ancestral_talent',9],['talent_1',16]])assert.equal(ctx.calculate({...base(),profession_basic_toggle_8:false,['profession_basic_'+field]:'Hitter Type (Lead-Off)',['profession_basic_toggle_'+toggle]:true}).hitterLeadOffPurchased,false);
for(const patch of [{weapon_active_1:false},{weapon_name_1:'Mace'},{weapon_name_1:'Basebrawl Mace replica'}]){
 const c=ctx.calculate({...base(),...patch});assert.equal(c.hitterLeadOffEligible,false);assert.equal(c.hitterLeadOffBonus,0);assert.equal(c.hitterLeadOffHits,2,'Retain saved hits while the qualifying mace is inactive');assert.equal(c.weapons[0].success,35);
}
assert.equal(ctx.calculate({...base(),weapon_name_1:'  BASEBRAWL   MACE '}).hitterLeadOffEligible,true);
assert.equal(ctx.calculate({...base(),hitter_lead_off_hits:-4}).hitterLeadOffBonus,0);assert.equal(ctx.calculate({...base(),hitter_lead_off_hits:2.9}).hitterLeadOffBonus,6);
const substituted={...base(),attribute_fellowship:39,profession_intermediate_profession_talent:'Betwixt Two Worlds, Stand & Deliver',profession_intermediate_toggle_8:true};
assert.equal(ctx.calculate({...substituted,hitter_lead_off_hits:0}).weapons[0].attackSkill,'Occultism');assert.equal(ctx.calculate(substituted).weapons[0].attackSkill,'Melee','Compare the boosted weapon skill with substitution alternatives');

for(const code of ['M','R','S','B']){const c=ctx.calculate({...base(),weapon_skill_1:code});assert.equal(c.weapons[0].success,41);assert.equal(c.weapons[0].current,31);for(const weapon of c.weapons.slice(1,4))assert.equal(weapon.success,35);}
assert.equal(ctx.calculate({...substituted,attribute_willpower:50}).weapons[0].success,50,'Higher substituted Occultism receives no mace combat-skill bonus');
const blankCounter=ctx.calculate({...base(),hitter_lead_off_hits:''});assert.equal(blankCounter.hitterLeadOffHits,0);assert(ctx.hitterLeadOffControl(blankCounter).includes('value="0"'));
const higherSlot=ctx.calculate({...base(),weapon_active_1:false,weapon_name_9:'Basebrawl Mace',weapon_active_9:true,weapon_skill_9:'R'});assert(higherSlot.hitterLeadOffEligible);assert.equal(higherSlot.weapons[0].success,35);assert.equal(higherSlot.weapons[8].success,41);
ctx.fixture=base();vm.runInContext('current.values={...current.values,...fixture};overview();',ctx);
let html=el('overview').innerHTML;const header=html.match(/<h3>Weapons[\s\S]*?<\/h3>/)[0];assert(header.indexOf('hitter-lead-off-control')<header.indexOf('MAX:'));assert(header.includes('data-end-lead-off-fight'));assert(header.includes('Reset</button>'));assert.equal((html.match(/data-key="hitter_lead_off_hits"/g)||[]).length,1);
assert(/data-key="hitter_lead_off_hits"/.test(html));
const edit=value=>{for(const fn of el('overview').listeners.change)fn({target:{dataset:{key:'hitter_lead_off_hits'},type:'number',value}});};
edit('3');assert.equal(JSON.parse(saved.get('zweihander-forge-v1'))[0].values.hitter_lead_off_hits,3);assert.equal(ctx.createLibraryBackup().characters[0].values.hitter_lead_off_hits,3);
el('print-current-state').checked=true;assert(ctx.printMarkup().includes('44%'));assert(ctx.printMarkup().includes('Hitter Type (Lead-Off): 3 hits'));
el('print-current-state').checked=false;assert(!ctx.printMarkup().includes('Hitter Type (Lead-Off): 3 hits'));assert(!ctx.printMarkup().includes('44%'));
vm.runInContext('current.values.weapon_active_1=false;overview();',ctx);assert(!el('overview').innerHTML.includes('data-key="hitter_lead_off_hits"'));edit('8');assert.equal(vm.runInContext('current.values.hitter_lead_off_hits',ctx),3,'Disabled counter edits are guarded');
assert.equal(ctx.endLeadOffFight(),false,'A stale reset action cannot alter the hidden tracker');vm.runInContext('current.values.weapon_active_1=true;overview();',ctx);assert.equal(ctx.endLeadOffFight(),true);assert.equal(vm.runInContext('calculate(current.values).hitterLeadOffBonus',ctx),0);
vm.runInContext('current.values.weapon_active_1=true;current.locked=true;overview();',ctx);assert.equal(ctx.endLeadOffFight(),false);edit('4');assert.equal(vm.runInContext('current.values.hitter_lead_off_hits',ctx),0);
assert(el('overview').innerHTML.includes('value="0"'));assert(ctx.helpLayout().includes('Hitter Type (Lead-Off)'));assert(ctx.talentGuide().includes('Hitter Type (Lead-Off)'));
console.log('Passed: Lead-Off professional/equipped-name gating, mace-only selected Combat skill with other weapons/general skills unchanged, header placement and zero value, counter guard and reset, substitutions, persistence, locks and clean/current-state print.');
