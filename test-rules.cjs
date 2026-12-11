const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync('app.js','utf8').split('let characters=')[0],ctx);const calc=v=>ctx.calculate(v),base=()=>Object.fromEntries(['combat','brawn','agility','perception','intelligence','willpower','fellowship'].map(a=>['attribute_'+a,35]));
function talent(v,type,name,tier='basic',slot=1){const p='profession_'+tier+'_';const key=type==='ancestral'?'ancestral_talent':type==='professional'?'profession_talent':'talent_'+slot;v[p+key]=name;v[p+'toggle_'+(type==='ancestral'?9:type==='professional'?8:15+slot)]=true;return v;}
let v=base(),c=calc(v);assert.equal(c.peril.total,6);assert.equal(c.damage.total,3);assert.equal(c.initiative.total,6);assert.equal(c.spent,0);
v=talent(base(),'ancestral','Underfoot, Combat Prowess, Mountain Among Men');c=calc(v);assert.equal(c.attributes.Agility.bonus,4);assert.equal(c.attributes.Brawn.bonus,4);assert.equal(c.attributes.Combat.bonus,4);v.profession_basic_toggle_9=false;assert.equal(calc(v).attributes.Combat.bonus,3);
v=talent(base(),'ancestral','Jack of All Trades, Saber-toothed, Fieldwarden');v.object_2='Talisman of Melee';c=calc(v);assert.equal(c.skills.Melee.total,50);assert.equal(c.skills.Ranged.total,45);v.profession_basic_skill_1='Melee';v.profession_basic_toggle_1=true;assert.equal(calc(v).skills.Melee.total,55);v.peril_condition_track='minus10';assert.equal(calc(v).skills.Melee.current,45);assert.equal(calc(v).skills.Melee.total,55);
v=base();v.weapon_active_1=true;v.weapon_qualities_1='Hardened, Defensive';v.weapon_active_2=true;v.weapon_qualities_2='Hardened, Defensive';c=calc(v);assert.equal(c.peril.total,7);assert.equal(c.damage.total,4);v.weapon_qualities_1='Ruined, Hardened, Defensive';v.weapon_active_2=false;c=calc(v);assert.equal(c.peril.total,6);assert.equal(c.damage.total,3);
v=base();v.armor_name='Plate';v.armor_dth=5;v.armor_bb=6;v.armor_qualities='Heavy';assert.equal(calc(v).armor,2);v.armor_qualities="Maker's Mark, Heavy";assert.equal(calc(v).armor,6);v.armor_qualities="Ruined, Maker's Mark";assert.equal(calc(v).armor,0);v.armor_qualities='';assert.equal(calc(v).armor,5); // Matches Twig's empty-qualities branch.
v=talent(base(),'professional','Spiritual Defense');v.scars_number=4;assert.equal(calc(v).damage.total,7);v.armor_qualities='Heavy';assert.equal(calc(v).damage.total,3);assert.equal(calc(v).spiritualBlocked,true);
v=talent(base(),'ancestral','Servant of the Steward, Broad-bellied, Ironclad');v.armor_name='Leather';assert.equal(calc(v).peril.total,12);v.starving=true;v.peril_stress='stressed';assert.equal(calc(v).peril.total,8);
v=talent(base(),'ancestral','Hide of Scales, Leathery Skin, Warg-blooded');v.damage_condition_track='seriously';assert.equal(calc(v).damage.total,10);v.armor_name='Leather';assert.equal(calc(v).damage.total,6);
v=talent(base(),'ancestral','Warg-blooded');
for(const [stage,damage] of [['alive',3],['lightly',3],['moderately',3],['seriously',6],['grievously',6],['dying',6]]){
 v.damage_condition_track=stage;c=calc(v);
 assert.equal(c.attributes.Agility.bonus,3,'Warg-blooded never grants Agility Bonus');
 assert.equal(c.damage.total,damage,'Warg-blooded conditional Damage Threshold: '+stage);
}
v.profession_basic_toggle_9=false;assert.equal(calc(v).damage.total,3,'Unpurchased Warg-blooded does not grant Damage Threshold');
v=talent(base(),'ancestral','Upper Crust');v.attribute_fellowship=55;assert.equal(calc(v).damage.total,5);
v=talent(base(),'professional','Salt of the Earth');talent(v,'professional','The End Is Nigh','intermediate');assert.equal(calc(v).peril.total,9);assert.equal(calc(v).damage.total,7);
v=base();for(let i=1;i<=5;i++){v['weapon_name_'+i]='Weapon';v['tool_'+i]='Tool';}v.silver=1999;v.burden_penalty=2;c=calc(v);assert.equal(c.initiative.burden,7);assert.equal(c.initiative.total,-1);talent(v,'ancestral','Strength of the Mountain, Prehensile Tail');talent(v,'professional','Fair Share');c=calc(v);assert.equal(c.weaponsLimit,8);assert.equal(c.toolsLimit,8);assert.equal(c.initiative.burden,3);
v=talent(base(),'ancestral','Liquid Poise, Steam-powered');v.attribute_agility=55;v.peril_condition_track='minus15';v.peril_stress='terrified';talent(v,'general','Instincts, Supernatural Paranoia');v.armor_qualities='Ill-fitted';v.initiative_temporary=2;c=calc(v);assert.equal(c.initiative.total,15);assert.equal(c.stressPenalty,-6);
v=talent(base(),'professional','Call to Arms');v.attribute_combat=55;assert.equal(calc(v).supplyMax,calc(v).attributes.Intelligence.bonus);
v=base();for(let i=1;i<=10;i++)v['profession_basic_toggle_'+i]=true;v.profession_intermediate_toggle_1=true;v.profession_advanced_toggle_1=true;v.reward_unique=2;v.reward_points=100;c=calc(v);assert.equal(c.free,90);assert.equal(c.spent,80);assert.equal(c.left,20);
v=base();v.corruption=4;v.corruption_permanent=2;assert.equal(calc(v).corruption,6);
console.log('Passed: ancestral skills and bonuses, toggles, Peril-adjusted skills, weapon quality caps, ruined equipment, armor precedence, Spiritual Defense, conditional talents, burden, Liquid Poise/Steam-powered, stress, supply capacity, RP credit and corruption.');

const expectedBases={Athletics:'Brawn',Awareness:'Perception',Blackpowder:'Combat',Coordination:'Agility',Craft:'Willpower',Disguise:'Fellowship',Folklore:'Intelligence',Gamble:'Intelligence',Guile:'Fellowship',Handling:'Brawn',Insight:'Perception',Leechcraft:'Intelligence',Melee:'Combat',Occultism:'Willpower',Persuasion:'Fellowship',Ranged:'Combat',Resolve:'Willpower',Stealth:'Agility',Survival:'Perception',Thievery:'Agility',Toughness:'Brawn'};
v={attribute_brawn:31,attribute_perception:32,attribute_combat:33,attribute_agility:34,attribute_willpower:35,attribute_fellowship:36,attribute_intelligence:37};
for(const [skill,attribute] of Object.entries(expectedBases)){const result=calc(v).skills[skill];assert.equal(result.attribute,attribute);assert.equal(result.total,v['attribute_'+attribute.toLowerCase()]);const withTalismans={...v,object_2:'Talisman of '+skill,object_3:'Talisman of '+skill};assert.equal(calc(withTalismans).skills[skill].total,result.total+5);}
console.log('Passed: all 21 requested skill bases and non-stacking talismans for every skill.');

v={attribute_perception:40,burden:'Legacy pack',burden_penalty:2};assert.equal(calc(v).initiative.total,5);
v={...v,burden_object_1:'Pack',burden_penalty_1:1,burden_object_2:'Chest',burden_penalty_2:3,burden_penalty_6:2};assert.equal(calc(v).initiative.burden,6);assert.equal(calc(v).initiative.total,1);assert.equal(calc(v).initiative.parts.find(p=>p.label==='Extra burden').value,-6);
console.log('Passed: six-row burden penalties sum once and legacy burden remains supported.');
