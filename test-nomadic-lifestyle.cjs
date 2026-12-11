const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const elements=new Map(),el=id=>{if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',value:'',removeAttribute(){},addEventListener(){}});return elements.get(id);};
const ctx={document:{getElementById:el},localStorage:{getItem(){return null},setItem(){}},window:{addEventListener(){}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('schema.js','utf8')+'\n'+fs.readFileSync('app.js','utf8'),ctx);
const base=()=>({attribute_combat:35,attribute_fellowship:60,weapon_name_1:'Sword',weapon_skill_1:'M',weapon_damage_1:'1D6+[CB] Damage',weapon_name_2:'Bow',weapon_skill_2:'R',weapon_damage_2:'1D6+[CB] Damage',weapon_name_3:'Pistol',weapon_skill_3:'S',weapon_damage_3:'2D6+[CB] Damage'});
for(const [region,index] of [['Northerner',1],['Midlander',2],['Southerner',0]])for(const tier of ['basic','intermediate','advanced'])for(const mode of ['D','P']){
 const name='Nomadic Lifestyle ('+region+')',v={...base(),['profession_'+tier+'_profession_talent']:name,['profession_'+tier+'_toggle_8']:true,['weapon_damage_type_'+(index+1)]:mode},before=JSON.stringify(v),c=ctx.calculate(v);
 for(let i=0;i<3;i++){assert.equal(c.weapons[i].damageBonus,i===index?1:0,name+' matches only its weapon skill');assert.equal(c.weapons[i].success,35,'No attack percentage bonus');}
 assert(c.weapons[index].damageFormula.endsWith(' + 1 '+(mode==='P'?'Peril':'Damage')));
 assert.equal(c.weapons[index].damageParts.find(part=>part.label===name).value,1);
 assert.equal(JSON.stringify(v),before,'Base inputs are preserved');
 v['profession_'+tier+'_toggle_8']=false;assert.equal(ctx.calculate(v).weapons[index].damageBonus,0);
}
assert.equal(ctx.calculate({...base(),profession_basic_ancestral_talent:'Nomadic Lifestyle (Southerner)',profession_basic_toggle_9:true}).weapons[0].damageBonus,0);
assert.equal(ctx.calculate({...base(),profession_basic_talent_1:'Nomadic Lifestyle (Southerner)',profession_basic_toggle_16:true}).weapons[0].damageBonus,0);
assert.equal(ctx.calculate({...base(),profession_basic_profession_talent:'Nomadic Lifestyle',profession_basic_toggle_8:true}).weapons[0].damageBonus,0,'A regional variant is required');
let v={...base(),profession_basic_profession_talent:'NOMADIC LIFESTYLE( Southerner )',profession_basic_toggle_8:true,profession_intermediate_profession_talent:'Nomadic Lifestyle (Southerner)',profession_intermediate_toggle_8:true};
assert.equal(ctx.calculate(v).weapons[0].damageBonus,1,'Duplicate variant applies once; names ignore case and parenthesis spacing');
v={...base(),profession_basic_profession_talent:'Nomadic Lifestyle (Northerner)',profession_basic_toggle_8:true,profession_intermediate_profession_talent:'Nomadic Lifestyle (Midlander)',profession_intermediate_toggle_8:true,profession_advanced_profession_talent:'Nomadic Lifestyle (Southerner), Stand & Deliver, Battle Frenzy',profession_advanced_toggle_8:true,profession_basic_ancestral_talent:'Mighty Thews, Fieldwarden, Iron Giant',profession_basic_toggle_9:true,damage_temporary:2,damage_condition_track:'seriously'};
const c=ctx.calculate(v);assert.equal(c.weapons[0].damageBonus,4);assert.equal(c.weapons[1].damageBonus,4);assert.equal(c.weapons[2].damageBonus,3);
assert.equal(c.weapons[0].attackSkill,'Persuasion');assert.equal(c.weapons[0].damageDice,2);
ctx.fixture=v;vm.runInContext('current.values={...current.values,...fixture};overview();',ctx);
assert(el('overview').innerHTML.includes('Nomadic Lifestyle (Southerner): +1'));
assert(ctx.printMarkup().includes('Nomadic Lifestyle (Midlander): +1'));
for(const region of ['Northerner','Midlander','Southerner'])assert(ctx.talentGuide().includes('Nomadic Lifestyle ('+region+')'));
assert(ctx.helpLayout().includes('Nomadic Lifestyle'));
console.log('Passed: all Nomadic Lifestyle variants, profession purchase/type gating, D/P outputs, name formatting, duplicate prevention, stacking, Stand & Deliver, breakdowns and printing.');
