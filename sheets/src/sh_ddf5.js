// ================= Dungeons & Devil Fruits subclasses on the D&D 5e (2014) classes =================
// Warrior types on the Fighter (Cursed Soul, Black Weapon, Elemental Weapon if the DM allows it) and
// Martial Arts schools on the Monk (Six Powers, Fish-Man Karate, New Kama Kenpo). Feature texts are the
// short summaries from BOOK (our own words); this file makes them work on the sheet.
const DDF5_SUBS={fighter:[['Cursed Soul','cursed'],['Black Weapon','blackweapon'],['Elemental Weapon','elemental']],monk:[['Six Powers','sixpowers'],['Fish-Man Karate','fishkarate'],['New Kama Kenpo','kamakenpo']]};
const ddfNorm=s=>String(s||'').toLowerCase().replace(/[^a-z]/g,'');
function ddf5(b){if(!b||b.rules!=='5e'||!DDF5_SUBS[b.cls])return null;const s=ddfNorm(b.subclass);if(!s)return null;const hit=DDF5_SUBS[b.cls].find(([n])=>s.includes(ddfNorm(n)));return hit?hit[1]:null}
const ddfIs=(c,k)=>!!c&&ddf5(c.build)===k;
const elemOK=()=>!!TR().elemWeapon;
const ddfMa=l=>l>=17?10:l>=11?8:l>=5?6:4;
const ddfCurseDie=l=>l>=17?12:l>=11?10:l>=5?8:6;
// the third-caster table (same as the book's Elemental Weapon and the 5e Eldritch Knight)
const DDF_THIRD=[[],[],[],[2],[3],[3],[3],[4,2],[4,2],[4,2],[4,3],[4,3],[4,3],[4,3,2],[4,3,2],[4,3,2],[4,3,3],[4,3,3],[4,3,3],[4,3,3,1],[4,3,3,1]];
// book wording → 5e Monk wording
const ddfTxt=t=>String(t).replace(/Swift Barrage/g,'Flurry of Blows').replace(/Whirlwind Step/g,'Step of the Wind').replace(/Deflect Projectile/g,'Deflect Missiles').replace(/INT powers from the tinkerer list/g,'INT spells from the wizard list').replace(/casting a cantrip/g,'casting a cantrip').replace(/any power/g,'any spell').replace(/your powers/g,'your spells');
const HAKI_NOTE=' Your DM decides when your Haki awakens: in this campaign it is unlocked through the story.';

// ---------- the builder and the level-up screen suggest these names ----------
SUB_SUGGEST.fighter=[...SUB_SUGGEST.fighter,'Cursed Soul','Black Weapon'];SUB_SUGGEST.monk=[...SUB_SUGGEST.monk,'Six Powers','Fish-Man Karate','New Kama Kenpo'];
{const base=SUB_SUGGEST.fighter;Object.defineProperty(SUB_SUGGEST,'fighter',{get(){return elemOK()?[...base,'Elemental Weapon']:base},configurable:true})}
r5Validate=(function(prev){return function(b){const e=prev(b);if(ddf5(b)==='elemental'&&!elemOK())e.push('Elemental Weapon needs your DM\'s OK: ask them to allow it under Table rules.');return e}})(r5Validate);
// table rule: Elemental Weapon uses spell-like powers, so it is off unless the DM allows it
trulesHTML=(function(prev){return function(){const h=prev();if(SH.state.rules!=='5e')return h;const i=h.lastIndexOf('</details>');if(i<0)return h;
  return h.slice(0,i)+`<h3>Dungeons &amp; Devil Fruits subclasses</h3><p class="hint">Cursed Soul and Black Weapon (Fighter) and Six Powers, Fish-Man Karate and New Kama Kenpo (Monk) are always available.</p>
  <label class="row tog"><input type="checkbox" data-c="trElem" ${elemOK()?'checked':''}> Allow Elemental Weapon (Fighter): it uses spell-like powers</label>`+h.slice(i)}})(trulesHTML);
CHG.trElem=function(e){trSet({elemWeapon:e.checked})};

// ---------- numbers ----------
derive5=(function(prev){return function(b){const D=prev(b);const k=ddf5(b);if(!k)return D;const lvl=D.lvl;const M=a=>Math.floor((D.ab[a]||10)/2)-5;
  const sc=(BOOK[b.cls]&&BOOK[b.cls].subs.find(s=>s.key===k));if(!sc)return D;const nm=sc.name;
  D.feats=D.feats.flatMap(f=>{const m=/feature \(level (\d+)\)$/.exec(f[0]);if(!m)return[f];const L=+m[1];const F=sc.feats[L];if(!F)return[];
    return F.map(x=>{let t=ddfTxt(x[1]);if(/Haki/.test(x[0])||/Haki advancement/.test(t))t+=HAKI_NOTE;if(k==='elemental'&&!elemOK())t+=' (Your DM has not allowed Elemental Weapon yet.)';return[x[0]+` (${nm})`,t]})});
  D.ddf=k;
  if(k==='cursed'&&lvl>=3){const d=ddfCurseDie(lvl);D.curseDie=d;D.curseDC=8+D.prof+M('INT');D.res={...D.res,cursed:{name:`Cursed Spirit dice (d${d})`,max:2*D.prof,rest:'long'},cregain:{name:'Regain a Cursed Spirit die',max:1,rest:'short'}};
    if(lvl>=15)D.res.mist={name:'Silver Mist',max:1,rest:'long'};D.feats.push(['Curse save DC',String(D.curseDC)])}
  if(k==='blackweapon'&&lvl>=3)D.critMin=Math.min(D.critMin||20,lvl>=15?18:19);
  if(k==='elemental'&&lvl>=3&&elemOK()){const sl=DDF_THIRD[Math.min(20,lvl)];D.spell={ab:'INT',dc:8+D.prof+M('INT'),atk:D.prof+M('INT'),slots:sl,pact:null,prep:0};D.elemMax=sl.length}
  if(b.cls==='monk'){const ma=ddfMa(lvl);const dx=Math.max(M('DEX'),M('STR'));const base=(D.attacks||[]).find(a=>/unarmed/i.test(a.name))||{name:'Unarmed strike',atk:D.prof+dx,atkParts:[[M('DEX')>=M('STR')?'DEX':'STR',dx],['Proficiency',D.prof]],dmg:'1d'+ma+fmt(dx),note:'bludgeoning'};
    const add=a=>{D.attacks=[...(D.attacks||[]),a]};
    if(k==='sixpowers'&&lvl>=3){add({...base,name:'Finger Pistol',note:'piercing · unarmed strike'});
      add({name:'Tempest Kick',atk:D.prof+M('DEX'),atkParts:[['DEX',M('DEX')],['Proficiency',D.prof]],dmg:'1d'+ma+fmt(M('DEX')),note:(lvl>=6?'force':'slashing')+', ranged · 30 ft air slice in place of a melee attack'});
      if(lvl>=11)D.res={...D.res,shave:{name:'Shave',max:D.prof,rest:'long'}}}
    if(k==='fishkarate'&&lvl>=3){add({...base,name:'Fish-Man Karate strike',note:'cold · unarmed strike'});if(lvl>=11)D.res={...D.res,sharkskin:{name:'Sharkskin Palm Block',max:1,rest:'long'}}}
    D.kiDC=8+D.prof+M('WIS')}
  return D}})(derive5);
// Elemental Weapon: the wizard spell list, up to the highest slot you have
classSpells=(function(prev){return function(c){if(ddfIs(c,'elemental')&&elemOK()){const D=DV(c);const max=D.elemMax||0;return SPELLS.filter(s=>s.cls.includes('W')&&s.l<=max).map(s=>({n:s.n,l:s.l}))}return prev(c)}})(classSpells);
// Cursed Soul level 10: resistance to psychic damage
resistOf=(function(prev){return function(c){const R=prev(c);if(ddfIs(c,'cursed')&&(c.build.level||1)>=10){R.resist.add('psychic');R.why.psychic=R.why.psychic||'Shepherd of Spirits'}return R}})(resistOf);
// Silver Mist: +2 AC while it lasts
DV=(function(prev){return function(c){const D=prev(c);if(c&&c.mist&&ddfIs(c,'cursed')){D.ac+=2;D.acParts=[...(D.acParts||[]),['Silver Mist',2]]}return D}})(DV);

// ---------- buttons ----------
function ddfHTML(uid,c,D){if(!canEdit(uid)||!D.ddf)return'';const k=D.ddf;const L=D.lvl||c.build.level||1;const st=myTurnSt(uid);const S=st&&st!=='no'?st:null;const B=[];
  const btn=(a,label,sub,dis,extra)=>`<button type="button" class="btn sm mact" data-a="${a}" data-u="${uid}" ${dis?'disabled':''} ${extra||''}><b>${label}</b><small>${sub}</small></button>`;
  const lh=S&&S.lastHit;
  if(k==='cursed'&&L>=3){const left=resLeft(c,D,'cursed');const d='d'+D.curseDie;
    B.push(`<span class="gritn">Cursed Spirit dice ${left}/${D.res.cursed.max} · ${d} · DC ${D.curseDC}</span>`);
    if(S&&S.demon&&!S.demonUsed)B.push(`<span class="gritn">Demon Strike ready (${S.demon}): it rides on your next weapon hit</span>`);
    B.push(btn('ddDemon','Demon Strike',S&&S.demonUsed?'used this turn':`once a turn · +${d}+INT on a hit`,left<1||!!(S&&(S.demonUsed||S.demon))));
    B.push(btn('ddAsura','Arms of Asura','after a hit · 1 die · strike another foe',left<1||!lh));
    B.push(btn('ddRegain','Regain a die',`bonus · ${resLeft(c,D,'cregain')} left this rest`,resLeft(c,D,'cregain')<1||left>=D.res.cursed.max));
    if(L>=7){B.push(btn('ddWings','Fallen Angel Wings','bonus · 1 die · fly this turn',left<1));B.push(btn('ddGlare','Hellish Glare',`action · 1 die · WIS ${D.curseDC} or frightened`,left<1));
      const dh=S&&S.demonHit&&!foeList().some(f=>f.id===S.demonHit.tgt&&f.down);for(const [kk,n,sub] of [['prone','Topple','STR save or prone'],['push','Push','STR save or pushed 10 ft']])B.push(btn('ddPurg',`Purgatory Strike: ${n}`,sub,!dh,`data-k="${kk}"`))}
    if(L>=10)B.push(btn('ddShep','Shepherd of Spirits','1 die · end charm or fear',left<1||!((c.cond||{}).Charmed||(c.cond||{}).Frightened)));
    if(L>=15)B.push(c.mist?btn('ddMistEnd','End Silver Mist','+2 AC, advantage on one attack each turn',false):btn('ddMist','Silver Mist',`1 minute · +2 AC · ${resLeft(c,D,'mist')} left`,resLeft(c,D,'mist')<1))}
  if(k==='blackweapon'&&L>=3)B.push(`<span class="gritn">Sharpened Spirit: your attacks crit on ${D.critMin}-20 (the sheet counts it for you)</span>`);
  if(k==='elemental'&&L>=3){if(!elemOK())B.push(`<span class="gritn">Your DM has not allowed Elemental Weapon yet.</span>`);
    else{const avail=[];for(let i=1;i<=(D.elemMax||0);i++){const n=(D.spell.slots||[])[i-1]||0;const left=n-((c.res||{})['slot'+i]||0);if(left>0)avail.push([i,left])}
      if(S&&S.bond)B.push(`<span class="gritn">Weapon Bond ready (level ${S.bond.L}, ${S.bond.t}): tap the damage button</span>`);
      for(const [i,left] of avail)B.push(btn('ddBond',`Weapon Bond (level ${i} slot)`,`after a hit · +${i+1}d6 · ${left} left`,!lh||!!(S&&S.bond),`data-k="${i}"`));
      if(!avail.length)B.push(`<span class="gritn">No slots left for Weapon Bond. A long rest brings them back.</span>`)}}
  if(k==='sixpowers'&&L>=3){B.push(`<span class="gritn">Finger Pistol and Tempest Kick are in your attack list below.</span>`);
    if(L>=11){const left=resLeft(c,D,'shave');const ki=resLeft(c,D,'ki');B.push(btn('ddShave','Shave',S&&S.shaveAdv?'ready: advantage on your next melee attack':`bonus · 60 ft · advantage · ${left?left+' left':'1 ki'}`,(left<1&&ki<1)||!!(S&&S.shaveAdv)))}}
  if(k==='fishkarate'&&L>=3){const ok=S&&S.lastFlurry;const ki=resLeft(c,D,'ki');
    for(const [kk,n,sub] of [['prone','Topple','DEX save or prone'],['push','Push','STR save or 15 ft away'],['react','Unsettle','no reactions']])B.push(btn('ddArab',`Arabesque: ${n}`,`after Flurry · ${sub}`,!ok,`data-k="${kk}"`));
    if(L>=6)B.push(btn('ddTile','Five Thousand Tile True Punch',`2+ ki · 15 ft cone · DEX ${D.kiDC}`,ki<2));
    if(L>=6)B.push(`<span class="gritn">Wrath of the Sea: +${Math.floor(D.prof/2)} cold on your unarmed hits (added for you)</span>`);
    if(L>=11)B.push(btn('ddShark','Sharkskin Palm Block',`water aura · ${resLeft(c,D,'sharkskin')} left (or 4 ki)`,resLeft(c,D,'sharkskin')<1&&ki<4))}
  if(k==='kamakenpo'&&L>=3){B.push(`<span class="gritn">Spinning Spa: your Flurry of Blows also Disengages and gives +20 ft speed (logged for you)</span>`);
    if(L>=6)B.push(btn('ddClaw','Kick Claw First Pointe','reaction · leap and strike',!!(S&&S.react)));
    if(L>=11)B.push(btn('ddMaiden','Awakening of the Maiden','2 ki · no disadvantage',resLeft(c,D,'ki')<2))}
  if(!B.length)return'';return`<h2>${esc(c.build.subclass)} <small>Dungeons &amp; Devil Fruits subclass</small></h2><div class="macts">${B.join('')}</div>`}
pgActions=(function(prev){return function(uid,c,D){let h=prev(uid,c,D);const m=ddfHTML(uid,c,D);if(!m)return h;const i=h.indexOf('<h2>Attacks');return i<0?m+h:h.slice(0,i)+m+h.slice(i)}})(pgActions);
const ddfLog=(c,label)=>addLog({by:SH.me,who:c.build.name,kind:'note',label,total:''});
const mainMelee=D=>(D.attacks||[]).find(a=>!/ranged|range|firearm/i.test(a.note||''))||(D.attacks||[])[0];
Object.assign(ACT,{
  ddDemon(b){const u=b.dataset.u;const c=SH.chars[u];const D=DV(c);if(resLeft(c,D,'cursed')<1){toast('No Cursed Spirit dice left.');return}const st=myTurnSt(u);if(st==='no'){toast('Not your turn yet.');return}
    SH.pk={u,who:'opts',max:1,sel:[],title:'Demon Strike: what kind of damage?',opts:[['necrotic','Necrotic'],['psychic','Psychic'],['radiant','Radiant']],go:([t])=>{const s=myTurnSt(u);if(s&&s!=='no')s.demon=t;else SH.demonFree={u,t};render(true)}};render(true)},
  ddAsura(b){const u=b.dataset.u;const c=SH.chars[u];const D=DV(c);const st=myTurnSt(u);const t=st&&st!=='no'&&st.lastHit;if(!t){toast('Hit something first.');return}if(resLeft(c,D,'cursed')<1)return;const a=mainMelee(D);if(!a){toast('You need a weapon on your sheet.');return}
    spendRes(u,'cursed');st.lastHit=null;ddfLog(c,`👹 ${c.build.name} uses Arms of Asura: a mirrored attack on another creature next to ${t.tname}.`);martialStrike(u,{...a,name:a.name},'Arms of Asura')},
  ddRegain(b){const u=b.dataset.u;const c=SH.chars[u];const D=DV(c);if(resLeft(c,D,'cregain')<1)return;const st=myTurnSt(u);if(!needEcon(b,st,'bonus','bonus action'))return;const used=(c.res||{}).cursed||0;
    saveChar(u,{res:{...(c.res||{}),cregain:((c.res||{}).cregain||0)+1,cursed:Math.max(0,used-1)}});ddfLog(c,`👹 ${c.build.name} regains a Cursed Spirit die.`)},
  ddWings(b){const u=b.dataset.u;const c=SH.chars[u];const D=DV(c);if(resLeft(c,D,'cursed')<1)return;const st=myTurnSt(u);if(!needEcon(b,st,'bonus','bonus action'))return;spendRes(u,'cursed');ddfLog(c,`🪽 ${c.build.name} spreads Fallen Angel Wings: flying until the end of the turn.`)},
  ddGlare(b){const u=b.dataset.u;const c=SH.chars[u];const D=DV(c);if(resLeft(c,D,'cursed')<1)return;const st=myTurnSt(u);
    const go=id=>{const f=foeList().find(x=>x.id===id);if(!f)return;if(!needEcon(b,st,'act','action'))return;spendRes(u,'cursed');addLog({by:SH.me,who:c.build.name,kind:'note',label:`👁 ${c.build.name} uses Hellish Glare on ${f.label||f.name}: WIS save DC ${D.curseDC}.`,total:'',save:{ab:'WIS',dc:D.curseDC,h:false,tgts:[f.id],tnames:[f.label||f.name],spell:'Hellish Glare'}});render(true)};
    const fs=fightCtx(u)?foeList().filter(f=>!f.down):[];if(!fs.length){if(!needEcon(b,st,'act','action'))return;spendRes(u,'cursed');ddfLog(c,`👁 ${c.build.name} uses Hellish Glare: WIS save DC ${D.curseDC} or frightened.`);return}
    if(fs.length===1){go(fs[0].id);return}SH.pk={u,who:'foes',max:1,sel:[],title:'Hellish Glare: who?',go:([id])=>go(id)};render(true)},
  ddPurg(b){const u=b.dataset.u;const c=SH.chars[u];const D=DV(c);const st=myTurnSt(u);const t=st&&st!=='no'&&st.demonHit;if(!t){toast('Land a Demon Strike first.');return}st.demonHit=null;const n=b.dataset.k==='prone'?'Purgatory Strike (topple)':'Purgatory Strike (push)';
    addLog({by:SH.me,who:c.build.name,kind:'note',label:`👹 ${c.build.name} uses ${n} on ${t.tname}: STR save DC ${D.curseDC}.`,total:'',save:{ab:'STR',dc:D.curseDC,h:false,tgts:[t.tgt],tnames:[t.tname],spell:n}});render(true)},
  ddShep(b){const u=b.dataset.u;const c=SH.chars[u];const D=DV(c);if(resLeft(c,D,'cursed')<1)return;spendRes(u,'cursed');const k={...(c.cond||{})};delete k.Charmed;delete k.Frightened;saveChar(u,{cond:k});ddfLog(c,`👻 ${c.build.name} uses Shepherd of Spirits: no longer charmed or frightened.`)},
  ddMist(b){const u=b.dataset.u;const c=SH.chars[u];const D=DV(c);if(resLeft(c,D,'mist')<1)return;spendRes(u,'mist');saveChar(u,{mist:true});ddfLog(c,`🌫 ${c.build.name} calls the Silver Mist: extra spirit arms, +2 AC and advantage on one attack each turn for a minute.`)},
  ddMistEnd(b){const u=b.dataset.u;saveChar(u,{mist:false});addLog({by:SH.me,who:who(u),kind:'note',label:`${who(u)}'s Silver Mist fades.`,total:'',quiet:true})},
  ddBond(b){const u=b.dataset.u;const c=SH.chars[u];const st=myTurnSt(u);const t=st&&st!=='no'&&st.lastHit;if(!t){toast('Hit first, then use Weapon Bond before rolling damage.');return}if(!(st.hits||[]).some(h=>h.tgt===t.tgt)){toast('Use Weapon Bond before you roll damage for that hit.');return}
    const L=+b.dataset.k;SH.pk={u,who:'opts',max:1,sel:[],title:'Weapon Bond: which element?',opts:[['fire','Fire'],['cold','Cold'],['lightning','Lightning']],go:([el])=>{const s=myTurnSt(u);const c2=SH.chars[u];saveChar(u,{res:{...(c2.res||{}),['slot'+L]:((c2.res||{})['slot'+L]||0)+1}});if(s&&s!=='no'){s.bond={L,t:el,tgt:t.tgt};s.lastHit=null}render(true)}};render(true)},
  ddShave(b){const u=b.dataset.u;const c=SH.chars[u];const D=DV(c);const st=myTurnSt(u);const left=resLeft(c,D,'shave');if(left<1&&resLeft(c,D,'ki')<1)return;if(!needEcon(b,st,'bonus','bonus action'))return;spendRes(u,left>0?'shave':'ki');if(st&&st!=='no')st.shaveAdv=1;
    ddfLog(c,`💨 ${c.build.name} uses Shave: vanishes and reappears up to 60 ft away, with advantage on the next melee attack.`)},
  ddTile(b){const u=b.dataset.u;const c=SH.chars[u];const D=DV(c);const ki=resLeft(c,D,'ki');if(ki<2){toast('Five Thousand Tile True Punch needs 2 ki.');return}const st=myTurnSt(u);if(st==='no'){toast('Not your turn yet.');return}const ma=ddfMa(D.lvl);
    const opts=[];for(let k=2;k<=Math.min(ki,6);k++)opts.push([String(k),`${k} ki: ${k+1}d${ma} cold`]);
    SH.pk={u,who:'opts',max:1,sel:[],title:'Five Thousand Tile True Punch: how much ki?',opts,go:([kk])=>{const n=+kk;const fire=ids=>{const tg=foeList().filter(f=>ids.includes(f.id));spendRes(u,'ki',n);
      rollDmg(`Five Thousand Tile True Punch (DEX save DC ${D.kiDC})${tg.length?' → '+tg.map(t=>t.label||t.name).join(', '):''}`,`${n+1}d${ma}`,{uid:u,save:{ab:'DEX',dc:D.kiDC,h:true,tgts:tg.map(t=>t.id),tnames:tg.map(t=>t.label||t.name),spell:'Five Thousand Tile True Punch'}});render(true)};
      const fs=fightCtx(u)?foeList().filter(f=>!f.down):[];if(!fs.length){fire([]);return}SH.pk={u,who:'foes',max:fs.length,sel:[],title:'Who is in the 15 ft cone?',go:fire};render(true)}};render(true)},
  ddShark(b){const u=b.dataset.u;const c=SH.chars[u];const D=DV(c);const left=resLeft(c,D,'sharkskin');if(left<1&&resLeft(c,D,'ki')<4)return;spendRes(u,left>0?'sharkskin':'ki',left>0?1:4);
    ddfLog(c,`🦈 ${c.build.name} uses Sharkskin Palm Block: a 30 ft water aura gives allies resistance and hits attackers with cold damage.`)},
  ddClaw(b){const u=b.dataset.u;const c=SH.chars[u];const D=DV(c);const st=myTurnSt(u);if(st&&st!=='no'){if(st.react&&!tapTwice(b,'Reaction used. Tap again anyway'))return;st.react=1}
    ddfLog(c,`🩰 ${c.build.name} uses Kick Claw First Pointe: leaps at the foe. On a hit its speed drops to 0.`);SH.reactStrike=u;martialStrike(u,unarmedAtk(c,D),'Kick Claw First Pointe')},
  ddArab(b){const u=b.dataset.u;const c=SH.chars[u];const D=DV(c);const st=myTurnSt(u);const t=st&&st!=='no'&&st.lastFlurry;if(!t){toast('Hit with a Flurry of Blows strike first.');return}st.lastFlurry=null;const dc=D.kiDC;const k=b.dataset.k;
    if(k==='react'){ddfLog(c,`🌊 ${c.build.name}'s Arabesque Tile True Punch leaves ${t.tname} unable to take reactions until the end of ${c.build.name}'s next turn.`);render(true);return}
    const [n,ab]=k==='prone'?['Arabesque Topple','DEX']:['Arabesque Push','STR'];addLog({by:SH.me,who:c.build.name,kind:'note',label:`🌊 ${c.build.name} uses ${n} on ${t.tname}: ${ab} save DC ${dc}.`,total:'',save:{ab,dc,h:false,tgts:[t.tgt],tnames:[t.tname],spell:n}});render(true)},
  ddMaiden(b){const u=b.dataset.u;const c=SH.chars[u];const D=DV(c);if(resLeft(c,D,'ki')<2)return;spendRes(u,'ki',2);ddfLog(c,`🌸 ${c.build.name} uses Awakening of the Maiden: disadvantage cancelled, and standing up costs nothing.`)}});
SPELL_COND['Hellish Glare']='Frightened';SPELL_COND['Arabesque Topple']='Prone';SPELL_COND['Purgatory Strike (topple)']='Prone';
// Kick Claw is a reaction: it works outside your own turn too
myTurnSt=(function(prev){return function(u){if(SH.reactStrike===u){const ctx=fightCtx(u);if(ctx&&!ctx.mine)return null}return prev(u)}})(myTurnSt);
doAttack=(function(prev){return function(u,a,tg,ak,o){const r=prev(u,a,tg,ak,o);if(SH.reactStrike===u&&/Kick Claw/.test(a.name||''))SH.reactStrike=null;return r}})(doAttack);
// Spinning Spa: Flurry of Blows also Disengages and gives +20 ft speed
ACT.maFlurry=(function(prev){return function(b){const u=b.dataset.u;const c=SH.chars[u];const before=JSON.stringify((c&&c.res)||{});prev(b);const c2=SH.chars[u];if(ddfIs(c2,'kamakenpo')&&(c2.build.level||1)>=3&&JSON.stringify(c2.res||{})!==before)
  ddfLog(c2,`💃 Spinning Spa: ${c2.build.name} also Disengages and gets +20 ft speed this turn.`)}})(ACT.maFlurry);
// damage riders: Demon Strike, Weapon Bond, Wrath of the Sea
applyRider=(function(prev){return function(label,expr,opts){[label,expr]=prev(label,expr,opts);const u=opts.uid;const c=u&&SH.chars[u];if(!c||!ddf5(c.build)||!/ damage/.test(label)||opts.healTo||opts.tempTo||opts.save)return[label,expr];
  const D=DV(c);const st=myTurnSt(u);const S=st&&st!=='no'?st:null;const nm=String(label).replace(/ (\+ .*)?damage.*$/,'').trim();
  if(D.ddf==='cursed'&&opts.tgt){const armed=S?S.demon:(SH.demonFree&&SH.demonFree.u===u&&SH.demonFree.t);if(armed&&!(S&&S.demonUsed)&&resLeft(c,D,'cursed')>0&&!/spell|power/i.test(nm)){
    spendRes(u,'cursed');if(S){S.demon=null;S.demonUsed=1;const f=foeList().find(x=>x.id===opts.tgt);S.demonHit={tgt:opts.tgt,tname:f?(f.label||f.name):'the target'}}else SH.demonFree=null;
    const im=Math.floor((D.ab.INT||10)/2)-5;label=label.replace(' damage',` + Demon Strike (${armed}) damage`);expr=expr+`+1d${D.curseDie}${im?fmt(im):''}`}}
  if(D.ddf==='elemental'&&S&&S.bond&&opts.tgt===S.bond.tgt){const B=S.bond;S.bond=null;label=label.replace(' damage',` + Weapon Bond (${B.t}) damage`);expr=expr+`+${B.L+1}d6`}
  if(D.ddf==='fishkarate'&&D.lvl>=6&&opts.tgt&&/unarmed|karate|flurry|finger|kick claw/i.test(nm)){const w=Math.floor(D.prof/2);if(w>0){label=label.replace(' damage',' + Wrath of the Sea (cold) damage');expr=expr+'+'+w}}
  return[label,expr]}})(applyRider);
// advantage: Shave (next melee attack) and Silver Mist (one attack each turn)
rollD20=(function(prev){return function(label,bonus,parts,opts){opts=opts||{};const u=opts.uid;const c=u&&!opts.name&&SH.chars[u];if(!c||!ddf5(c.build)||!/ attack\b/.test(label)||/spell attack/.test(label))return prev(label,bonus,parts,opts);
  const st=myTurnSt(u);const S=st&&st!=='no'?st:null;const D=DV(c);const nm=label.replace(/ attack.*$/,'');const a=(D.attacks||[]).find(x=>x.name===nm);const ranged=a&&/ranged|range|firearm/i.test(a.note||'');
  if(S&&S.shaveAdv&&!ranged){S.shaveAdv=0;return prev(label+' (Shave: advantage)',bonus,parts,{...opts,adv:1})}
  if(c.mist&&D.ddf==='cursed'&&S&&!S.mistAdv){S.mistAdv=1;return prev(label+' (Silver Mist: advantage)',bonus,parts,{...opts,adv:1})}
  return prev(label,bonus,parts,opts)}})(rollD20);
// Silver Mist ends with a rest or when the fight ends
restFor=(function(prev){return function(uid,kind){const c=SH.chars[uid];const r=prev(uid,kind);if(c&&c.mist)saveChar(uid,{mist:false});return r}})(restFor);
onLog=(function(prev){return function(fresh){prev(fresh);const c=myChar();if(!c||!c.mist)return;if(fresh.some(e=>e.who==='DM'&&e.label==='The fight is over.'&&Date.now()-(e.t||Date.now())<60000))saveChar(SH.me,{mist:false})}})(onLog);
// ================= Assassin (5e rogue): Assassinate gives advantage against foes that have not acted yet in the first round =================
const isAssn=b=>!!b&&b.rules==='5e'&&b.cls==='rogue'&&/assassin/i.test(b.subclass||'');
derive5=(function(prev){return function(b){const D=prev(b);if(!isAssn(b))return D;
  const S={3:[['Bonus Proficiencies','Disguise kit and poisoner\'s kit.'],['Assassinate','Advantage on attacks against any creature that has not taken a turn in the fight yet (the sheet adds it in round 1). A hit against a surprised creature is a critical hit: your DM tells you when a target is surprised.']],
    9:[['Infiltration Expertise','With 7 days and 25 gp you can build a false identity that holds up.']],13:[['Impostor','After 3 hours of study you can copy someone\'s speech, writing and manner; advantage on Deception to avoid being found out.']],
    17:[['Death Strike','When you hit a surprised creature it makes a CON save (DC 8 + DEX + proficiency) or takes double damage.']]};
  D.feats=D.feats.flatMap(f=>{const m=/feature \(level (\d+)\)$/.exec(f[0]);return m&&S[+m[1]]?S[+m[1]].map(x=>[x[0]+' (Assassin)',x[1]]):[f]});return D}})(derive5);
rollD20=(function(prev){return function(label,bonus,parts,opts){opts=opts||{};const u=opts.uid;const c=u&&!opts.name&&SH.chars[u];if(!c||!isAssn(c.build)||(c.build.level||1)<3||!opts.tgt||!/ attack\b/.test(label)||/spell attack/.test(label))return prev(label,bonus,parts,opts);
  const i=initOf();if(i&&i.on&&(i.round||1)===1){const idx=(i.order||[]).findIndex(o=>o.id===opts.tgt);if(idx>(i.turn||0))return prev(label+' (Assassinate: advantage)',bonus,parts,{...opts,adv:1})}
  return prev(label,bonus,parts,opts)}})(rollD20);
