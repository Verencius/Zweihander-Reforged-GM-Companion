const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const elements=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',value:'',removeAttribute(){},addEventListener(){}});return elements.get(id);};
const ctx={document:{getElementById:el},localStorage:{getItem(){return null}},window:{addEventListener(){}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('schema.js','utf8')+'\n'+fs.readFileSync('app.js','utf8'),ctx);
const base=()=>Object.fromEntries(['combat','brawn','agility','perception','intelligence','willpower','fellowship'].map(a=>['attribute_'+a,35]));
const trait=name=>({...base(),profession_basic_toggle_9:true,profession_basic_ancestral_talent:name});
const calc=v=>ctx.calculate(v);
for(const stage of ['alive','lightly','moderately','seriously','grievously','dying'])for(const armor of [false,true]){
 const v={...trait('Seal Skin'),damage_condition_track:stage,...(armor?{armor_name:'Plate',armor_dth:4,armor_qualities:'Heavy'}:{})};
 assert.equal(calc(v).damage.total,armor?8:4);
 assert.equal(calc({...v,profession_basic_toggle_9:false}).damage.total,armor?7:3);
}
let v={...trait('Seal Skin, Upper Crust'),attribute_fellowship:55};assert.equal(calc(v).damage.total,6);
v={...trait('Seal Skin'),profession_intermediate_toggle_9:true,profession_intermediate_ancestral_talent:'Seal Skin'};assert.equal(calc(v).damage.total,4);
ctx.fixture=trait('Seal Skin');vm.runInContext('current.values={...current.values,...fixture};overview();',ctx);
const damagePanel=vm.runInContext('overviewParts.damage',ctx);for(const step of [4,10,16,22])assert(damagePanel.includes('<td>'+step+'</td>'));
for(const [stage,raw,effective] of [['fine',0,0],['imperiled',0,0],['minus5',-5,0],['minus10',-10,0],['minus15',-15,-15],['exhausted',-20,-20]]){
 v={...trait('Clay Construct'),peril_condition_track:stage,weapon_name_1:'Sword',weapon_skill_1:'M'};
 const c=calc(v);assert.equal(c.perilTrackPenalty,raw);assert.equal(c.perilPenalty,effective);
 for(const skill of Object.values(c.skills))assert.equal(skill.current,skill.total+effective);
 assert.equal(c.weapons[0].current,c.weapons[0].success+effective);
 assert.equal(calc({...v,profession_basic_toggle_9:false}).perilPenalty,raw);
 assert.equal(v.peril_condition_track,stage,'Clay Construct keeps the saved stage');
}
v={...trait('Clay Construct, Steam-powered'),peril_condition_track:'minus10',peril_stress:'frightened'};
assert.equal(calc(v).initiative.total,8,'Steam-powered still grants its beneficial bonus from the selected stage');assert.equal(calc(v).stressPenalty,-4,'Horror remains separate');
v=trait('Saltborne');assert.equal(calc(v).peril.total,9);assert.equal(calc(v).peril.saltborneUsed,true);
assert.equal(calc({...v,profession_basic_toggle_9:false}).peril.total,6);
v={...v,weapon_active_1:true,weapon_qualities_1:'Hardened',peril_situational:2,willpower_bonus_custom:2};assert.equal(calc(v).peril.total,14,'Equipment, situational and attribute bonuses remain');
v=trait('Saltborne, Broad-bellied');assert.equal(calc(v).peril.total,9,'Saltborne replaces one +2 talent bonus');
v={...trait('Saltborne'),profession_basic_toggle_8:true,profession_basic_profession_talent:'Salt of the Earth'};
assert.equal(calc(v).peril.total,9,'Two +3 talents do not stack');assert.equal(calc(v).damage.total,4,'Other talents retain their Damage Threshold effect');
v=trait('Saltborne, Broad-bellied, Servant of the Steward');assert.equal(calc(v).peril.total,10,'Use the larger combined alternative');assert.equal(calc(v).peril.saltborneUsed,false);
v.starving=true;assert.equal(calc(v).peril.total,9,'Compare again when a conditional talent stops applying');
v={...trait('Saltborne, Broad-bellied, Servant of the Steward, Ironclad'),armor_name:'Leather',profession_basic_toggle_8:true,profession_basic_profession_talent:'Salt of the Earth'};
assert.equal(calc(v).peril.total,15,'Saltborne does not add on top of +9 from other eligible talents');
const withoutSaltborne={...v,profession_basic_ancestral_talent:'Broad-bellied, Servant of the Steward, Ironclad'};assert.equal(calc(withoutSaltborne).peril.total,15,'Existing talent stacking remains unchanged');
ctx.fixture={...trait('Clay Construct, Seal Skin, Saltborne'),peril_condition_track:'minus10',weapon_name_1:'Sword'};
vm.runInContext('current.values={...baseForTest,...fixture};overview();',Object.assign(ctx,{baseForTest:base()}));
assert(!el('overview').innerHTML.includes('class="current-skill"'));
el('print-current-state').checked=true;assert(!ctx.printMarkup().includes('class="current-skill"'));
for(const name of ['Seal Skin','Clay Construct','Saltborne'])assert(ctx.helpLayout().includes(name));
console.log('Passed: Seal Skin at every threshold, Clay Construct stage boundaries and weapon success, Saltborne alternatives/conditions and preserved non-talent modifiers.');
