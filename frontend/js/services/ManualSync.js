// Ручная синхронизация без локальной программы: скрипт для консоли браузера на fantasy.espn.com.
// Скрипт только читает данные и копирует их в буфер обмена как JSON.
const MANUAL_SYNC_SCRIPT = `(async()=>{const TID=+prompt('Номер вашей команды (teamId из адреса страницы команды)','__TID__');if(!TID)return;const B='https://lm-api-reads.fantasy.espn.com/apis/v3/games/fhl/seasons/2027',L=B+'/segments/0/leagues/1069086703',o={credentials:'include'};
const et=x=>new Date(x).toLocaleDateString('en-CA',{timeZone:'America/New_York'});
const t0=new Date(et(Date.now())+'T12:00:00Z');
const start=new Date(t0.getTime()-((t0.getUTCDay()+6)%7)*864e5).toISOString().slice(0,10);
const end=new Date(new Date(start+'T12:00:00Z').getTime()+59*864e5).toISOString().slice(0,10);
const r=await fetch(L+'?forTeamId=8&view=mRoster&view=mTeam&view=mStatus',o).then(r=>r.json());
const me=r.teams.find(t=>t.id===8);
const tc=me.transactionCounter||{};
const acq={cur:r.status.currentMatchupPeriod,used:tc.matchupAcquisitionTotals||{}};
const PK=(s,gk)=>{const n=k=>s[k]||0;return gk?[n(0),n(1),n(4),n(6),n(7),Math.round(n(8)/60),n(10),n(11)]:[n(30),n(13),n(14),n(16),n(15),n(17),n(38),n(39),n(22),n(25),Math.floor(n(27)||n(26)),n(28),n(29),n(31),n(32),n(33)]};
const st={};const SS=p=>{const x=(p.stats||[]).find(z=>z.id==='002027'),s=x&&x.stats;if(!s)return;st[p.fullName]=PK(s,p.defaultPositionId===5)};
const roster=me.roster.entries.map(e=>{const p=e.playerPoolEntry.player;SS(p);return [p.fullName,p.defaultPositionId,p.proTeamId,e.lineupSlotId===8?1:0,e.acquisitionDate?et(e.acquisitionDate):'']});
const fq=async(slots,n,sts)=>{const f={players:{filterStatus:{value:sts},filterSlotIds:{value:slots},sortPercOwned:{sortPriority:1,sortAsc:false},limit:n,offset:0}};
return (await fetch(L+'?view=kona_player_info',{credentials:'include',headers:{'x-fantasy-filter':JSON.stringify(f)}}).then(r=>r.json())).players};
const fa=async(slots,n)=>{const ps=await fq(slots,n,['FREEAGENT','WAIVERS']),ids=new Set(ps.map(p=>p.id));(await fq(slots,50,['WAIVERS'])).forEach(p=>{if(!ids.has(p.id)){ids.add(p.id);ps.push(p)}});
return ps.map(p=>{const q=p.player,i=q.injuryStatus;SS(q);return [q.fullName,q.defaultPositionId,q.proTeamId,Math.round((q.ownership&&q.ownership.percentOwned||0)*10)/10,i==='OUT'?'OUT':i==='INJURY_RESERVE'?'IR':i==='DAY_TO_DAY'?'DTD':'',p.status==='WAIVERS'?1:0]})};
const sk=await fa([0,1,2,4],90),g=await fa([5],14);
const s=await fetch(B+'?view=proTeamSchedules_wl',o).then(r=>r.json());
const cn={};s.settings.proTeams.forEach(t=>{for(const sp in t.proGamesByScoringPeriod)for(const m of t.proGamesByScoringPeriod[sp]){const k=Math.round(new Date(et(m.date)+'T12:00:00Z')/864e5)-(+sp);cn[k]=(cn[k]||0)+1}});
const OFF=+Object.keys(cn).sort((a,b)=>cn[b]-cn[a])[0],spOf=d=>Math.round(new Date(d+'T12:00:00Z')/864e5)-OFF;
const teams={};
s.settings.proTeams.forEach(t=>{const a=new Set();for(const sp in t.proGamesByScoringPeriod)for(const m of t.proGamesByScoringPeriod[sp]){const d=et(m.date);if(d>=start&&d<=end)a.add(d)}if(a.size)teams[t.id]=[t.abbrev,[...a].sort()]});
const dr=[];
try{const seen={},lat0=r.status.latestScoringPeriod;
for(let sp=spOf(start);sp<=Math.min(spOf(et(Date.now())),lat0);sp++){const x=await fetch(L+'?view=mTransactions2&scoringPeriodId='+sp,o).then(r=>r.json());
(x.transactions||[]).forEach(t=>{if(t.status!=='EXECUTED'||t.teamId!==TID)return;const d=et(t.processDate||t.proposedDate);if(d<start)return;(t.items||[]).forEach(i=>{if(i.type==='DROP'&&i.fromTeamId===8)seen[i.playerId]=d})})}
const mine=new Set(me.roster.entries.map(e=>e.playerId)),ids=Object.keys(seen).map(Number).filter(i=>!mine.has(i));
if(ids.length){const x=await fetch(L+'?view=kona_player_info',{credentials:'include',headers:{'x-fantasy-filter':JSON.stringify({players:{filterIds:{value:ids}}})}}).then(r=>r.json());
x.players.forEach(p=>{const q=p.player;SS(q);dr.push([q.fullName,q.defaultPositionId,q.proTeamId,seen[p.id]])})}}catch(e){}
const ds={},gm={};
try{const lat=r.status.latestScoringPeriod,nd=Math.round((new Date(et(Date.now())+'T12:00:00Z')-new Date(start+'T12:00:00Z'))/864e5),days=[];
for(let i=0;i<=nd;i++)days.push(new Date(new Date(start+'T12:00:00Z').getTime()+i*864e5).toISOString().slice(0,10));
for(let i=0;i<=nd;i++){const spi=spOf(days[i]);if(spi>lat)continue;const x=await fetch(L+'?view=mBoxscore&scoringPeriodId='+spi,o).then(r=>r.json());
for(const m of x.schedule){const sd=[m.home,m.away].find(q=>q&&q.teamId===TID),ro=sd&&sd.rosterForCurrentScoringPeriod;if(!ro)continue;const o2={};
ro.entries.forEach(e=>{const p=e.playerPoolEntry.player,z=(p.stats||[]).find(q=>q.statSplitTypeId===5&&q.stats&&Object.keys(q.stats).length);if(z)o2[p.fullName]=PK(z.stats,p.defaultPositionId===5).concat([e.lineupSlotId])});
if(Object.keys(o2).length)ds[days[i]]=o2;break}}
const res={};
for(const d of days){try{const j=await fetch('https://site.api.espn.com/apis/site/v2/sports/hockey/nhl/scoreboard?dates='+d.replace(/-/g,'')).then(r=>r.json());
(j.events||[]).forEach(e=>{const c=e.competitions[0],sc={};c.competitors.forEach(x=>sc[x.homeAway]=+x.score||0);const t=e.status.type,det=t.shortDetail||'';res[e.id]=[t.state==='post'?2:t.state==='in'?1:0,sc.home,sc.away,det.includes('SO')?'SO':det.includes('OT')?'OT':'']})}catch(e){}}
const ab={};s.settings.proTeams.forEach(t=>ab[t.id]=t.abbrev);
s.settings.proTeams.forEach(t=>{for(const sp in t.proGamesByScoringPeriod)for(const m of t.proGamesByScoringPeriod[sp]){const d=et(m.date);if(d<start||d>end)continue;const h=m.homeProTeamId===t.id,q=res[m.id];(gm[t.id]=gm[t.id]||{})[d]=[ab[h?m.awayProTeamId:m.homeProTeamId]||'?',h?1:0,m.id].concat(q?[q[0],h?q[1]:q[2],h?q[2]:q[1],q[3]]:[0,0,0,''])}})}catch(e){}
const out=JSON.stringify({start,ts:new Date().toISOString(),tid:TID,acq,roster,sk,g,teams,st,dr,ds,gm});
try{copy(out)}catch(e){}
console.log('Готово: '+roster.length+' игроков в составе, добавлений на этой неделе: '+(acq.used[acq.cur]||0)+', '+sk.length+' полевых и '+g.length+' вратарей на вейверах. Данные скопированы в буфер обмена.');
return out})()`;

class ManualSync {
  /** Скрипт для консоли браузера; teamId подставляется как значение по умолчанию в вопросе. */
  static script(teamId) { return MANUAL_SYNC_SCRIPT.replace('__TID__', teamId || ''); }

  /** Разбирает вставленный результат скрипта (JSON, возможно в кавычках). */
  static parse(text) {
    let raw = text.trim();
    if (raw.startsWith('"')) raw = JSON.parse(raw);
    return typeof raw === 'string' ? JSON.parse(raw) : raw;
  }
}
