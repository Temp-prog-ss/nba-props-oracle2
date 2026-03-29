"use client";

import { useState, useEffect, useRef, useCallback } from "react";

// ═══════════════════════════════════════════════════════════════════════════
// CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════
const REFRESH_INTERVALS = [0, 2, 5, 10, 30];

const BOOK_MAP = {
  bet365:"Bet365", paddypower:"Paddy Power", williamhill:"William Hill",
  skybet:"Sky Bet", ladbrokes_uk:"Ladbrokes", coral:"Coral",
  betfair:"Betfair", betvictor:"BetVictor", unibet_uk:"Unibet", betway:"Betway",
};
const BOOK_KEYS = Object.keys(BOOK_MAP);

const PROP_MARKETS = {
  "Points":"player_points","Rebounds":"player_rebounds","Assists":"player_assists",
  "3-Pointers":"player_threes","Pts+Reb+Ast":"player_points_rebounds_assists",
  "Steals":"player_steals","Blocks":"player_blocks",
};
const PROP_TYPES = Object.keys(PROP_MARKETS);

const C = {
  bg:"#111115",surface:"#1a1a20",card:"#1e1e26",border:"#2a2a36",borderLit:"#3a3a50",
  amber:"#ffb700",gold:"#ffd966",white:"#f0f0f5",muted:"#888899",faint:"#3a3a48",
  over:"#39e87a",overDim:"#1a6634",under:"#ff4466",underDim:"#661a2a",
  warn:"#ff8c00",danger:"#ff3355",safe:"#39e87a",
  parlay:"#c084fc",parlayDim:"#7c3aed",
};

const PROP_COLOR = {
  "Points":"#ffb700","Rebounds":"#39e87a","Assists":"#60a5fa",
  "3-Pointers":"#f472b6","Pts+Reb+Ast":"#fb923c","Steals":"#a78bfa","Blocks":"#34d399",
};

// ═══════════════════════════════════════════════════════════════════════════
// SEED DATA
// ═══════════════════════════════════════════════════════════════════════════
const SEED_PLAYERS = [
  {name:"Nikola Jokić",team:"DEN",opp:"LAL",home:false,status:"Active",
    base:{Points:26.4,Rebounds:12.6,Assists:9.0,"3-Pointers":0.8,"Pts+Reb+Ast":48.0,Steals:1.4,Blocks:0.8}},
  {name:"Luka Dončić",team:"DAL",opp:"PHX",home:true,status:"Questionable",
    base:{Points:28.5,Rebounds:8.6,Assists:8.0,"3-Pointers":3.5,"Pts+Reb+Ast":45.1,Steals:1.4,Blocks:0.5}},
  {name:"Jayson Tatum",team:"BOS",opp:"MIA",home:true,status:"Active",
    base:{Points:26.9,Rebounds:8.1,Assists:4.9,"3-Pointers":3.1,"Pts+Reb+Ast":39.9,Steals:1.1,Blocks:0.5}},
  {name:"Giannis Antetokounmpo",team:"MIL",opp:"CHI",home:true,status:"Active",
    base:{Points:30.4,Rebounds:11.8,Assists:6.5,"3-Pointers":0.5,"Pts+Reb+Ast":48.7,Steals:1.2,Blocks:1.1}},
  {name:"Stephen Curry",team:"GSW",opp:"SAC",home:false,status:"Active",
    base:{Points:26.4,Rebounds:4.5,Assists:5.1,"3-Pointers":5.1,"Pts+Reb+Ast":36.0,Steals:0.7,Blocks:0.4}},
  {name:"Kevin Durant",team:"PHX",opp:"DAL",home:false,status:"GTD",
    base:{Points:27.1,Rebounds:6.6,Assists:5.0,"3-Pointers":2.4,"Pts+Reb+Ast":38.7,Steals:0.7,Blocks:1.1}},
  {name:"Anthony Davis",team:"LAL",opp:"DEN",home:true,status:"Active",
    base:{Points:24.7,Rebounds:12.6,Assists:3.5,"3-Pointers":0.6,"Pts+Reb+Ast":40.8,Steals:1.2,Blocks:2.4}},
  {name:"Damian Lillard",team:"MIL",opp:"CHI",home:true,status:"Active",
    base:{Points:24.3,Rebounds:4.4,Assists:7.4,"3-Pointers":3.7,"Pts+Reb+Ast":36.1,Steals:0.9,Blocks:0.3}},
  {name:"Devin Booker",team:"PHX",opp:"DAL",home:false,status:"Active",
    base:{Points:27.1,Rebounds:4.5,Assists:6.9,"3-Pointers":2.9,"Pts+Reb+Ast":38.5,Steals:1.0,Blocks:0.3}},
  {name:"Tyrese Haliburton",team:"IND",opp:"ATL",home:true,status:"Active",
    base:{Points:20.1,Rebounds:3.9,Assists:10.9,"3-Pointers":2.8,"Pts+Reb+Ast":34.9,Steals:1.2,Blocks:0.4}},
  {name:"Bam Adebayo",team:"MIA",opp:"BOS",home:false,status:"Active",
    base:{Points:19.3,Rebounds:10.4,Assists:3.9,"3-Pointers":0.1,"Pts+Reb+Ast":33.6,Steals:1.1,Blocks:0.8}},
  {name:"Paolo Banchero",team:"ORL",opp:"ATL",home:true,status:"Active",
    base:{Points:22.6,Rebounds:6.9,Assists:5.4,"3-Pointers":1.5,"Pts+Reb+Ast":34.9,Steals:1.0,Blocks:0.7}},
];

// ═══════════════════════════════════════════════════════════════════════════
// MATH MODELS
// ═══════════════════════════════════════════════════════════════════════════
function sigma404(vals){if(!vals.length)return{mean:0,sigma:0,confidence:0};const mean=vals.reduce((a,b)=>a+b,0)/vals.length;const variance=vals.reduce((s,v)=>s+(v-mean)**2,0)/vals.length;const sigma=Math.sqrt(variance);return{mean:+mean.toFixed(2),sigma:+sigma.toFixed(2),confidence:mean>0?+(Math.max(0,100-(sigma/mean)*100)).toFixed(1):0};}
function matrix16(games,line){const hr=gs=>gs.length?+(gs.filter(g=>g.val>line).length/gs.length*100).toFixed(1):null;const l4=hr(games.slice(0,4)),l8=hr(games.slice(0,8));return{l4,l8,home:hr(games.filter(g=>g.home)),away:hr(games.filter(g=>!g.home)),score:l4!=null&&l8!=null?+((l4+l8)/2).toFixed(1):null};}
function matrix64(games,line){if(!games.length)return{wHit:null,momentum:null,consistency:null};const w=games.map((_,i)=>Math.exp(-i*0.1)),tw=w.reduce((a,b)=>a+b,0);return{wHit:+(games.reduce((s,g,i)=>s+(g.val>line?w[i]:0),0)/tw*100).toFixed(1),momentum:+(games.slice(0,3).filter(g=>g.val>line).length/Math.min(3,games.length)*100).toFixed(1),consistency:sigma404(games.map(g=>g.val)).confidence};}
function andOr(conds){const p=conds.filter(c=>c!=null&&!isNaN(c)&&c>0).map(c=>c/100);if(!p.length)return{and:0,or:0};return{and:+(p.reduce((a,b)=>a*b,1)*100).toFixed(1),or:+((1-p.reduce((a,b)=>a*(1-b),1))*100).toFixed(1)};}
function combAway(games,line){const aw=games.filter(g=>!g.home);if(!aw.length)return{score:null,avg:null,grade:"N/A"};const avg=+(aw.reduce((s,g)=>s+g.val,0)/aw.length).toFixed(1);const score=+(aw.filter(g=>g.val>line).length/aw.length*100).toFixed(1);return{score,avg,grade:score>=70?"A":score>=60?"B":score>=50?"C":score>=40?"D":"F"};}
function runModels(games,line){const sig=sigma404(games.map(g=>g.val));const m16=matrix16(games,line),m64=matrix64(games,line),ca=combAway(games,line);const ao=andOr([m16.l4,m16.home,m64.wHit]);const overall=+((m16.score??50)*0.30+(m64.wHit??50)*0.40+(parseFloat(ca.score??50))*0.30).toFixed(1);const rec=overall>=68?"STRONG OVER":overall>=56?"LEAN OVER":overall<=32?"STRONG UNDER":overall<=44?"LEAN UNDER":"PASS";return{sig,m16,m64,ca,ao,overall,rec};}

// ═══════════════════════════════════════════════════════════════════════════
// PARLAY ENGINE
// ═══════════════════════════════════════════════════════════════════════════
function parlayOdds(arr){return+arr.reduce((a,b)=>a*b,1).toFixed(2);}
function modelToProb(s){return Math.min(0.92,Math.max(0.15,s/100*1.1-0.05));}
function parlayProb(legs){return+legs.reduce((a,l)=>a*modelToProb(l.math.overall),1).toFixed(4);}
function parlayEV(combined,prob,stake=10){return+((prob*(combined-1)*stake)-(1-prob)*stake).toFixed(2);}
function correlationFactor(legs){const gk=legs.map(l=>`${l.homeTeam}|${l.awayTeam}`);return 1+(gk.length-new Set(gk).size)*0.03+(legs.length-new Set(legs.map(l=>l.playerName)).size)*0.02;}

function generateParlays(allRows,sizes=[2,3,4,5]){
  const eligible=allRows.filter(r=>r.math.rec.includes("OVER")&&r.injuryStatus==="Active").sort((a,b)=>b.math.overall-a.math.overall).slice(0,20);
  if(eligible.length<2)return[];
  const all=[];
  sizes.forEach(size=>{
    if(eligible.length<size)return;
    const combos=[];
    function combine(start,cur){if(cur.length===size){combos.push([...cur]);return;}for(let i=start;i<eligible.length;i++){if(eligible.length-i<size-cur.length)break;combine(i+1,[...cur,eligible[i]]);}}
    combine(0,[]);
    const scored=combos.map(legs=>{
      const oddsArr=legs.map(l=>{const b=bestOver(l.odds);return b.price&&b.price>1?b.price:1.88;});
      const combined=parlayOdds(oddsArr);const prob=parlayProb(legs);
      const adjProb=Math.min(0.88,prob*correlationFactor(legs));
      const ev=parlayEV(combined,adjProb,10);
      const avgScore=legs.reduce((s,l)=>s+l.math.overall,0)/legs.length;
      const uniquePropTypes=new Set(legs.map(l=>l.propType)).size;
      const rank=ev+avgScore*0.3+uniquePropTypes*1.5;
      return{legs,combined,prob:adjProb,ev,avgScore,rank,size,uniquePropTypes};
    });
    scored.sort((a,b)=>b.rank-a.rank);
    all.push(...scored.slice(0,3));
  });
  all.sort((a,b)=>b.rank-a.rank);
  return all.slice(0,12);
}

// ═══════════════════════════════════════════════════════════════════════════
// SIMULATION
// ═══════════════════════════════════════════════════════════════════════════
function seedRng(s){return()=>{s=(s*1664525+1013904223)&0xffffffff;return(s>>>0)/0xffffffff;};}
function makeGames(base,injF,n=12,seed=42){const rng=seedRng(seed);return Array.from({length:n},(_,i)=>({val:+Math.max(0,base*injF*(0.75+rng()*0.52)).toFixed(1),home:i%2===0,opp:""}));}
function makeOdds(base,propType){const rng=seedRng(Math.round(base*97+propType.length*13));const isNiche=["Steals","Blocks","3-Pointers"].includes(propType);const odds={};BOOK_KEYS.forEach(k=>{const dec=+(1.75+rng()*(isNiche?0.45:0.30)).toFixed(2);odds[BOOK_MAP[k]]={over:dec,under:+(3.2-dec+rng()*0.15).toFixed(2)};});return odds;}
function buildAllSeedRows(){const rows=[];for(const pt of PROP_TYPES){for(const p of SEED_PLAYERS){if(p.status==="Out")continue;const base=p.base[pt]??0;if(!base)continue;const injF=p.status==="Questionable"?0.88:p.status==="GTD"?0.92:1;const line=+(base*0.97).toFixed(1);const games=makeGames(base,injF,12,Math.round(base*10+pt.length));rows.push({playerName:p.name,team:p.team,propType:pt,line,odds:makeOdds(base,pt),games,math:runModels(games,line),injuryStatus:p.status,injuryDesc:"",homeTeam:p.home?p.team:p.opp,awayTeam:p.home?p.opp:p.team,dataSource:"simulated"});}}return rows.sort((a,b)=>b.math.overall-a.math.overall);}
function filterByPropType(rows,pt){return rows.filter(r=>r.propType===pt);}

// ═══════════════════════════════════════════════════════════════════════════
// API HELPERS — all go through /api/* server routes
// ═══════════════════════════════════════════════════════════════════════════
async function apiFetch(url,opts={}){
  try{const r=await fetch(url,{signal:AbortSignal.timeout(10000),...opts});return r.ok?await r.json():null;}catch{return null;}
}

function parseOddsData(data){
  const out={};
  for(const bm of(data?.bookmakers||[])){
    const book=BOOK_MAP[bm.key]||null;if(!book)continue;
    for(const mkt of(bm.markets||[])){
      const propType=Object.entries(PROP_MARKETS).find(([,v])=>v===mkt.key)?.[0];if(!propType)continue;
      for(const o of(mkt.outcomes||[])){
        const name=o.description||o.name;if(!name||o.point==null)continue;
        if(!out[name])out[name]={};
        if(!out[name][propType])out[name][propType]={line:o.point,odds:{}};
        if(!out[name][propType].odds[book])out[name][propType].odds[book]={};
        if(o.name==="Over")out[name][propType].odds[book].over=o.price;
        if(o.name==="Under")out[name][propType].odds[book].under=o.price;
      }
    }
  }
  return out;
}

async function fetchAllLiveOdds(onMsg){
  onMsg("Connecting to The Odds API…");
  const evRes=await apiFetch("/api/odds?type=events");
  if(!evRes?.events?.length)return null;
  const combined={};const gamesMeta=[];
  for(const ev of evRes.events.slice(0,3)){
    onMsg(`Fetching UK odds: ${ev.away_team} @ ${ev.home_team}…`);
    const prRes=await apiFetch(`/api/odds?type=odds&eventId=${ev.id}`);
    if(!prRes?.data)continue;
    const players=parseOddsData(prRes.data);
    for(const [playerName,propMap] of Object.entries(players)){
      if(!combined[playerName])combined[playerName]={};
      for(const [propType,d] of Object.entries(propMap))
        combined[playerName][propType]={...d,homeTeam:ev.home_team,awayTeam:ev.away_team,gameId:ev.id};
    }
    gamesMeta.push({home:ev.home_team,away:ev.away_team});
  }
  const rows=[];
  for(const [playerName,propMap] of Object.entries(combined))
    for(const [propType,d] of Object.entries(propMap))
      rows.push({playerName,propType,...d});
  return rows.length?{rows,games:gamesMeta,remaining:evRes.remaining}:null;
}

async function fetchInjuries(onMsg){
  onMsg("Fetching SportsRadar injuries…");
  const res=await apiFetch("/api/injuries");
  return res?.index||{};
}

// ═══════════════════════════════════════════════════════════════════════════
// AI — calls /api/ai server route
// ═══════════════════════════════════════════════════════════════════════════
async function callAI(prompt,maxTokens=800){
  try{
    const res=await fetch("/api/ai",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt,maxTokens})});
    const j=await res.json();return j.text||"Analysis unavailable.";
  }catch{return "AI analysis unavailable.";}
}

function buildSinglePropPrompt(prop){
  const {playerName,propType,line,odds,math:m,injuryStatus,dataSource}=prop;
  const b=bestOver(odds);const ip=impliedDec(b.price);
  return `You are a sharp NBA betting analyst for UK markets. 4-sentence analysis.
${playerName} | ${propType} | Line:${line} | Status:${injuryStatus} | Source:${dataSource}
Best UK book: ${b.book} @ ${fmtDec(b.price)} (${ip??'N/A'}% implied)
Score: ${m.overall}/100 → ${m.rec}
Σ404:mean=${m.sig.mean} conf=${m.sig.confidence}% | M16:L4=${m.m16.l4}% L8=${m.m16.l8}% H=${m.m16.home}% A=${m.m16.away}%
M64:wHit=${m.m64.wHit}% mom=${m.m64.momentum}% | AND/OR:${m.ao.and}%/${m.ao.or}% | CombAway:${m.ca.score}(${m.ca.grade})
Cover: model signals → injury → edge vs implied → rec + confidence (Low/Med/High) + best UK book.`;
}

function buildParlayPrompt(parlays,stake){
  const top=parlays.slice(0,6);
  const propTypeSummary=[...new Set(top.flatMap(p=>p.legs.map(l=>l.propType)))].join(", ");
  return `You are a sharp NBA betting analyst specialising in UK accumulator markets. Prop markets covered: ${propTypeSummary}

Top ${top.length} recommended accumulators:
${top.map((p,i)=>`
ACCA ${i+1} — ${p.size}-FOLD (${p.uniquePropTypes} prop types):
${p.legs.map(l=>`  • ${l.playerName} — ${l.propType} OVER ${l.line} @ ${fmtDec(bestOver(l.odds).price)} (${bestOver(l.odds).book}) | Model: ${l.math.overall}/100`).join("\n")}
Combined: ${fmtDec(p.combined)} | Prob: ${(p.prob*100).toFixed(1)}% | EV/£${stake}: £${p.ev} | Avg score: ${p.avgScore.toFixed(1)}`).join("\n\n")}

Analysis (8-10 sentences): crown best bet, highlight multi-stat synergy, flag weak legs, rank all accas (★★★/★★/★/✗), name best single leg. Use UK terminology.`;
}

// ═══════════════════════════════════════════════════════════════════════════
// ODDS HELPERS
// ═══════════════════════════════════════════════════════════════════════════
function fmtDec(p){return p==null?"N/A":`${Number(p).toFixed(2)}`;}
function impliedDec(p){if(!p||isNaN(p)||p<=1)return null;return+(100/p).toFixed(1);}
function bestOver(odds){let best={book:"—",price:null,val:-Infinity};for(const [book,o] of Object.entries(odds||{})){if(o.over==null||o.over<=1)continue;if(o.over>best.val)best={book,price:o.over,val:o.over};}return best;}
function normName(n=""){return n.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z ]/g,"").trim();}

// ═══════════════════════════════════════════════════════════════════════════
// EXPORT CSV
// ═══════════════════════════════════════════════════════════════════════════
function exportCSV(rows){
  const H=["Player","Prop","Line","Status","Best Book","Odds","Implied%","σMean","σConf","M16-L4","M16-L8","M16-H","M16-A","M64-wHit","M64-Mom","AND%","OR%","CombAway","Grade","Score","Rec","Source"];
  const body=rows.map(r=>{const b=bestOver(r.odds);const m=r.math;return[`"${r.playerName}"`,r.propType,r.line,r.injuryStatus,b.book,fmtDec(b.price),impliedDec(b.price)??"N/A",m.sig.mean,m.sig.confidence,m.m16.l4??"N/A",m.m16.l8??"N/A",m.m16.home??"N/A",m.m16.away??"N/A",m.m64.wHit??"N/A",m.m64.momentum??"N/A",m.ao.and,m.ao.or,m.ca.score??"N/A",m.ca.grade,m.overall,m.rec,r.dataSource].join(",");});
  const blob=new Blob([[H.join(","),...body].join("\n")],{type:"text/csv"});
  Object.assign(document.createElement("a"),{href:URL.createObjectURL(blob),download:"nba_props_oracle_uk.csv"}).click();
}

// ═══════════════════════════════════════════════════════════════════════════
// STYLES
// ═══════════════════════════════════════════════════════════════════════════
const recCol=r=>r==="STRONG OVER"?"#39e87a":r==="LEAN OVER"?"#a3f0c0":r==="STRONG UNDER"?"#ff4466":r==="LEAN UNDER"?"#ff8899":C.muted;
const gradeOf=s=>{const n=parseFloat(s);return n>=70?{g:"A",c:C.over}:n>=60?{g:"B",c:C.gold}:n>=50?{g:"C",c:C.amber}:n>=40?{g:"D",c:C.warn}:{g:"F",c:C.danger};};
const injCol=s=>s==="Active"||s==="Probable"?C.safe:s==="GTD"||s==="Questionable"?C.warn:C.danger;
const pill=(c,bg)=>({display:"inline-flex",alignItems:"center",fontSize:9,fontWeight:700,letterSpacing:0.8,color:c,background:bg||`${c}18`,border:`1px solid ${c}44`,borderRadius:4,padding:"2px 7px"});
const tabBtn=(active,ac=C.amber)=>({background:active?`${ac}22`:"transparent",border:`1px solid ${active?ac:C.border}`,borderRadius:6,color:active?ac:C.muted,padding:"4px 10px",fontSize:10,cursor:"pointer",fontWeight:active?700:400,transition:"all 0.15s"});
const PB=(c=C.amber)=>({background:`${c}20`,border:`1px solid ${c}55`,borderRadius:7,color:c,padding:"6px 14px",fontSize:10,cursor:"pointer",fontWeight:700,letterSpacing:0.5});
const N=v=>v!=null?`${v}%`:"—";

// ═══════════════════════════════════════════════════════════════════════════
// SMALL COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════
function PropBadge({type,small=false}){const c=PROP_COLOR[type]||C.amber;return <span style={{...pill(c),fontSize:small?8:9,padding:small?"1px 5px":"2px 7px"}}>{type}</span>;}

function Sparkline({games,line,small=false}){
  const vals=games.slice(0,10).map(g=>g.val).filter(v=>v>0);
  if(vals.length<2)return null;
  const hi=Math.max(...vals,line*1.1),lo=Math.min(...vals,line*0.9),R=hi-lo||1;
  const W=small?56:88,H=small?18:28;
  const x=i=>(i/(vals.length-1))*W,y=v=>H-((v-lo)/R)*H;
  return(<svg width={W} height={H} style={{flexShrink:0}}><line x1={0} y1={y(line)} x2={W} y2={y(line)} stroke={C.amber} strokeWidth={1.5} strokeDasharray="4,3" opacity={0.6}/><polyline fill="none" stroke={C.gold} strokeWidth={small?1.5:2} points={vals.map((v,i)=>`${x(i)},${y(v)}`).join(" ")}/>{vals.map((v,i)=><circle key={i} cx={x(i)} cy={y(v)} r={small?2:3} fill={v>line?C.over:C.under} stroke={C.bg} strokeWidth={0.5}/>)}</svg>);
}

function MathPanel({math:m}){
  const sg=gradeOf(m.overall);
  const box={background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"10px 12px"};
  const ttl={fontSize:9,color:C.amber,letterSpacing:1.5,marginBottom:7,fontWeight:800};
  const Row=({l,v,c})=>(<div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}><span style={{fontSize:10,color:C.muted}}>{l}</span><span style={{fontSize:11,fontWeight:700,color:c||C.white}}>{v}</span></div>);
  return(<div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginTop:12}}>
    <div style={box}><div style={ttl}>Σ SIGMA404</div><Row l="Mean" v={m.sig.mean}/><Row l="Confidence" v={N(m.sig.confidence)} c={m.sig.confidence>70?C.over:C.amber}/><Row l="Std Dev" v={m.sig.sigma} c={C.muted}/></div>
    <div style={box}><div style={ttl}>▦ MATRIX16</div><Row l="L4 Hit%" v={N(m.m16.l4)}/><Row l="L8 Hit%" v={N(m.m16.l8)}/><Row l="Home%" v={N(m.m16.home)}/><Row l="Away%" v={N(m.m16.away)}/></div>
    <div style={box}><div style={ttl}>▩ MATRIX64</div><Row l="W.Hit Rate" v={N(m.m64.wHit)}/><Row l="Momentum" v={N(m.m64.momentum)} c={(m.m64.momentum??0)>60?C.over:C.warn}/><Row l="Consistency" v={N(m.m64.consistency)}/></div>
    <div style={box}><div style={ttl}>∧∨ AND_OR</div><Row l="AND Prob" v={`${m.ao.and}%`} c={C.gold}/><Row l="OR Prob" v={`${m.ao.or}%`} c={C.amber}/></div>
    <div style={box}><div style={ttl}>✈ COMB.AWAY</div><Row l="Score" v={m.ca.score??'—'}/><Row l="Away Avg" v={m.ca.avg??'—'} c={C.muted}/><Row l="Grade" v={m.ca.grade} c={m.ca.grade==="A"?C.over:m.ca.grade==="B"?C.gold:C.amber}/></div>
    <div style={{...box,border:`2px solid ${sg.c}`,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}><div style={{fontSize:9,color:C.muted,letterSpacing:1.5,marginBottom:6}}>◈ OVERALL</div><div style={{fontSize:34,fontWeight:900,color:sg.c,fontFamily:"monospace",lineHeight:1}}>{sg.g}</div><div style={{fontSize:11,color:C.muted,marginTop:4}}>{m.overall}/100</div></div>
  </div>);
}

function OddsGrid({odds}){
  const b=bestOver(odds);const books=Object.keys(odds||{}).filter(k=>odds[k]?.over!=null&&odds[k].over>1);
  if(!books.length)return<div style={{fontSize:10,color:C.muted}}>No odds available</div>;
  return(<div style={{display:"flex",gap:5,flexWrap:"wrap"}}>{books.map(bk=>{const isBest=bk===b.book;const ip=impliedDec(odds[bk].over);return(<div key={bk} style={{background:isBest?`${C.amber}18`:C.surface,border:`1px solid ${isBest?C.amber:C.border}`,borderRadius:8,padding:"6px 10px",textAlign:"center",minWidth:62}}><div style={{fontSize:9,color:isBest?C.amber:C.muted,fontWeight:isBest?700:400}}>{bk.slice(0,8).toUpperCase()}</div><div style={{fontSize:14,fontWeight:800,color:isBest?C.gold:C.white,marginTop:2}}>{fmtDec(odds[bk].over)}</div>{ip!=null&&<div style={{fontSize:9,color:C.muted,marginTop:1}}>{ip}%</div>}{isBest&&<div style={{fontSize:8,color:C.amber,marginTop:1}}>BEST ★</div>}</div>);})}</div>);
}

// ═══════════════════════════════════════════════════════════════════════════
// PROP CARD
// ═══════════════════════════════════════════════════════════════════════════
function PropCard({prop,onAddToParlay,inParlay}){
  const [open,setOpen]=useState(false);
  const [ai,setAi]=useState("");const [aiLoad,setAiLoad]=useState(false);
  const {playerName,line,odds,math:m,games,propType,homeTeam,awayTeam,injuryStatus,injuryDesc,dataSource}=prop;
  const b=bestOver(odds);const sg=gradeOf(m.overall);
  const ip=impliedDec(b.price);const hasEdge=ip!=null&&ip<53;
  return(
    <div style={{background:C.card,border:`1px solid ${inParlay?C.parlay:open?C.borderLit:C.border}`,borderRadius:14,padding:"12px 15px",marginBottom:7,cursor:"pointer",boxShadow:inParlay?`0 0 0 1px ${C.parlay}44`:open?`0 0 0 1px ${C.amber}22,0 4px 20px rgba(0,0,0,0.4)`:"none",transition:"box-shadow 0.2s"}} onClick={()=>setOpen(o=>!o)}>
      <div style={{display:"flex",alignItems:"center",gap:9}}>
        <div style={{width:40,height:40,borderRadius:"50%",flexShrink:0,position:"relative",background:`conic-gradient(${sg.c} ${m.overall}%,${C.border} ${m.overall}%)`,boxShadow:`0 0 8px ${sg.c}44`}}><div style={{position:"absolute",inset:4,borderRadius:"50%",background:C.bg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:900,color:sg.c}}>{sg.g}</div></div>
        <div style={{flex:1,minWidth:0}}>
          <div style={{display:"flex",alignItems:"center",gap:6,flexWrap:"wrap",marginBottom:3}}><span style={{color:C.white,fontWeight:800,fontSize:13}}>{playerName}</span><PropBadge type={propType}/>{injuryStatus&&injuryStatus!=="Active"&&<span style={pill(injCol(injuryStatus))}>{injuryStatus.toUpperCase()}</span>}{inParlay&&<span style={pill(C.parlay)}>✓ PARLAY</span>}</div>
          <div style={{display:"flex",gap:7,alignItems:"center",flexWrap:"wrap"}}><span style={{fontSize:11,color:C.muted}}>{awayTeam} @ {homeTeam}</span><span style={{fontSize:11,color:C.faint}}>·</span><span style={{fontSize:11,color:C.muted}}>Line <span style={{color:C.white,fontWeight:700}}>{line}</span></span><span style={{fontSize:11,color:C.faint}}>·</span><span style={{fontSize:11,color:C.muted}}>{b.book}: <span style={{color:C.gold,fontWeight:700}}>{fmtDec(b.price)}</span></span></div>
        </div>
        <div style={{textAlign:"right",flexShrink:0}}><div style={{fontSize:11,fontWeight:800,color:recCol(m.rec),letterSpacing:0.5,marginBottom:2}}>{m.rec}</div><div style={{fontSize:10,color:C.muted}}>{m.overall}/100</div></div>
        <Sparkline games={games} line={line}/>
        {onAddToParlay&&<button onClick={e=>{e.stopPropagation();onAddToParlay(prop);}} style={{...PB(inParlay?C.parlay:C.amber),padding:"5px 10px",fontSize:12,flexShrink:0,lineHeight:1}}>{inParlay?"✓":"+"}</button>}
        <div style={{color:C.faint,fontSize:13,transform:open?"rotate(180deg)":"none",transition:"0.2s",flexShrink:0}}>▾</div>
      </div>
      {open&&(
        <div onClick={e=>e.stopPropagation()} style={{marginTop:13,borderTop:`1px solid ${C.border}`,paddingTop:13}}>
          {injuryStatus&&injuryStatus!=="Active"&&<div style={{background:`${injCol(injuryStatus)}12`,border:`1px solid ${injCol(injuryStatus)}33`,borderRadius:8,padding:"8px 12px",marginBottom:12,fontSize:11,color:injCol(injuryStatus),lineHeight:1.6}}><b>{injuryStatus}</b>{injuryDesc?` — ${injuryDesc}`:""}</div>}
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14,background:C.surface,borderRadius:8,padding:"8px 12px",border:`1px solid ${C.border}`,flexWrap:"wrap"}}>
            <div><div style={{fontSize:9,color:C.muted,letterSpacing:1,marginBottom:2}}>IMPLIED PROB</div><div style={{fontSize:17,fontWeight:800,color:C.white}}>{ip!=null?`${ip}%`:"N/A"}</div></div>
            <div style={{width:1,height:28,background:C.border}}/>
            <div><div style={{fontSize:9,color:C.muted,letterSpacing:1,marginBottom:2}}>BEST BOOK</div><div style={{fontSize:13,fontWeight:700,color:C.gold}}>{b.book}</div></div>
            <div style={{width:1,height:28,background:C.border}}/>
            <div><div style={{fontSize:9,color:C.muted,letterSpacing:1,marginBottom:2}}>DECIMAL ODDS</div><div style={{fontSize:17,fontWeight:800,color:C.amber}}>{fmtDec(b.price)}</div></div>
            {ip!=null&&(<><div style={{width:1,height:28,background:C.border}}/><div style={{padding:"4px 10px",borderRadius:6,fontWeight:800,fontSize:11,background:hasEdge?`${C.over}20`:`${C.under}15`,color:hasEdge?C.over:C.under,border:`1px solid ${hasEdge?C.over:C.under}44`}}>{hasEdge?"▲ VALUE":"▼ PRICED IN"}</div></>)}
          </div>
          <div style={{marginBottom:14}}><div style={{fontSize:9,color:C.muted,letterSpacing:1.5,marginBottom:8,fontWeight:600}}>UK BOOKMAKER ODDS (DECIMAL — OVER)</div><OddsGrid odds={odds}/></div>
          <MathPanel math={m}/>
          <div style={{marginTop:12}}>
            <div style={{display:"flex",gap:8,alignItems:"center",marginBottom:8}}><span style={{fontSize:9,color:C.muted,letterSpacing:1}}>LAST {Math.min(games.length,10)} GAMES</span><span style={pill(dataSource==="sportradar"?C.over:C.amber)}>{dataSource==="sportradar"?"● REAL SR DATA":"⚠ SIMULATED"}</span></div>
            <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>{games.slice(0,10).map((g,i)=>(<div key={i} style={{minWidth:34,textAlign:"center",padding:"4px 2px",borderRadius:5,background:g.val>line?`${C.over}12`:`${C.under}12`,border:`1px solid ${g.val>line?C.overDim:C.underDim}`}}><div style={{fontSize:11,fontWeight:800,color:g.val>line?C.over:C.under}}>{g.val}</div><div style={{fontSize:8,color:C.faint}}>{g.home?"H":"A"}</div></div>))}</div>
          </div>
          <div style={{marginTop:13}}>
            <button onClick={async()=>{setAiLoad(true);setAi(await callAI(buildSinglePropPrompt(prop),500));setAiLoad(false);}} disabled={aiLoad} style={{...PB(C.amber),padding:"8px 18px",fontSize:11}}>{aiLoad?"⟳ Analysing…":"🤖 AI Deep Analysis"}</button>
            {ai&&<div style={{marginTop:10,background:C.surface,border:`1px solid ${C.amber}33`,borderRadius:10,padding:"12px 14px",fontSize:12,color:C.white,lineHeight:1.8}}><div style={{fontSize:9,color:C.amber,letterSpacing:1.5,fontWeight:800,marginBottom:7}}>AI AGENT ANALYSIS</div>{ai}</div>}
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// PARLAY CARD
// ═══════════════════════════════════════════════════════════════════════════
function ParlayCard({parlay,rank,stake,isTop}){
  const [open,setOpen]=useState(rank===0);
  const evColor=parlay.ev>5?C.over:parlay.ev>0?C.gold:parlay.ev>-3?C.amber:C.under;
  const sizeLabel=parlay.size===2?"DOUBLE":parlay.size===3?"TREBLE":`${parlay.size}-FOLD ACCA`;
  const propTypes=[...new Set(parlay.legs.map(l=>l.propType))];
  return(
    <div style={{background:C.card,border:`2px solid ${isTop?C.parlay:C.border}`,borderRadius:14,marginBottom:10,overflow:"hidden",boxShadow:isTop?`0 0 24px ${C.parlay}22`:"none"}}>
      <div onClick={()=>setOpen(o=>!o)} style={{padding:"13px 16px",cursor:"pointer",background:isTop?`linear-gradient(90deg,${C.parlayDim}18,transparent)`:"transparent"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:38,height:38,borderRadius:"50%",background:`${C.parlay}22`,border:`2px solid ${C.parlay}`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><span style={{fontSize:14,fontWeight:900,color:C.parlay}}>#{rank+1}</span></div>
          <div style={{flex:1,minWidth:0}}>
            <div style={{display:"flex",alignItems:"center",gap:7,flexWrap:"wrap",marginBottom:4}}><span style={{color:C.white,fontWeight:800,fontSize:13}}>{sizeLabel}</span>{isTop&&<span style={pill(C.parlay)}>★ TOP PICK</span>}<span style={{fontSize:9,color:C.muted}}>{parlay.uniquePropTypes} markets: {propTypes.map(t=><PropBadge key={t} type={t} small/>)}</span></div>
            <div style={{fontSize:10,color:C.muted,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{parlay.legs.map(l=>`${l.playerName.split(" ").pop()} ${l.propType} >${l.line}`).join("  ·  ")}</div>
          </div>
          <div style={{display:"flex",gap:10,flexShrink:0}}>
            <div style={{textAlign:"center"}}><div style={{fontSize:16,fontWeight:900,color:C.gold}}>{fmtDec(parlay.combined)}</div><div style={{fontSize:8,color:C.muted,letterSpacing:1}}>ODDS</div></div>
            <div style={{textAlign:"center"}}><div style={{fontSize:16,fontWeight:900,color:C.amber}}>{(parlay.prob*100).toFixed(0)}%</div><div style={{fontSize:8,color:C.muted,letterSpacing:1}}>PROB</div></div>
            <div style={{textAlign:"center"}}><div style={{fontSize:16,fontWeight:900,color:evColor}}>{parlay.ev>=0?"+":""}£{parlay.ev}</div><div style={{fontSize:8,color:C.muted,letterSpacing:1}}>EV/£{stake}</div></div>
          </div>
          <div style={{color:C.faint,fontSize:13,transform:open?"rotate(180deg)":"none",transition:"0.2s",flexShrink:0}}>▾</div>
        </div>
      </div>
      {open&&(
        <div style={{borderTop:`1px solid ${C.border}`,padding:"13px 16px"}}>
          <div style={{display:"flex",gap:8,marginBottom:14,flexWrap:"wrap"}}>
            {[["Combined Odds",fmtDec(parlay.combined),C.gold],["Est. Prob",(parlay.prob*100).toFixed(1)+"%",C.amber],["Avg Score",parlay.avgScore.toFixed(1)+"/100",C.white],[`EV/£${stake}`,`${parlay.ev>=0?"+":""}£${parlay.ev}`,evColor],["Markets",parlay.uniquePropTypes+" mixed",C.parlay],[`Return/£${stake}`,"£"+((parlay.combined)*stake).toFixed(2),C.over]].map(([l,v,c])=>(<div key={l} style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:"6px 12px",textAlign:"center",minWidth:80}}><div style={{fontSize:13,fontWeight:800,color:c}}>{v}</div><div style={{fontSize:8,color:C.muted,letterSpacing:0.5,marginTop:2}}>{l}</div></div>))}
          </div>
          <div style={{fontSize:9,color:C.parlay,letterSpacing:1.5,fontWeight:700,marginBottom:8}}>ACCUMULATOR LEGS</div>
          <div style={{display:"flex",flexDirection:"column",gap:6}}>
            {parlay.legs.map((leg,i)=>{const b=bestOver(leg.odds);const sg=gradeOf(leg.math.overall);return(
              <div key={i} style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"8px 12px",display:"flex",alignItems:"center",gap:9}}>
                <div style={{width:26,height:26,borderRadius:"50%",background:`${sg.c}22`,border:`1px solid ${sg.c}`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,fontSize:10,fontWeight:900,color:sg.c}}>{sg.g}</div>
                <div style={{flex:1,minWidth:0}}><div style={{display:"flex",alignItems:"center",gap:6,flexWrap:"wrap",marginBottom:2}}><span style={{color:C.white,fontWeight:700,fontSize:12}}>{leg.playerName}</span><PropBadge type={leg.propType} small/></div><div style={{fontSize:10,color:C.muted}}>OVER <span style={{color:C.amber,fontWeight:700}}>{leg.line}</span> · {leg.awayTeam} @ {leg.homeTeam} · <span style={{color:recCol(leg.math.rec)}}>{leg.math.rec}</span></div></div>
                <Sparkline games={leg.games} line={leg.line} small/>
                <div style={{textAlign:"right",flexShrink:0}}><div style={{fontSize:14,fontWeight:800,color:C.gold}}>{fmtDec(b.price)}</div><div style={{fontSize:9,color:C.muted}}>{b.book}</div><div style={{fontSize:9,color:sg.c}}>{leg.math.overall}/100</div></div>
              </div>
            );})}
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// PARLAY TAB
// ═══════════════════════════════════════════════════════════════════════════
function ParlayTab({allRows,customLegs,onRemoveLeg,onClearCustom}){
  const [stake,setStake]=useState(10);
  const [aiText,setAiText]=useState("");
  const [aiLoading,setAiLoading]=useState(false);
  const [sizeFilter,setSizeFilter]=useState("All");
  const autoParlays=generateParlays(allRows,[2,3,4,5]);
  const filtered=sizeFilter==="All"?autoParlays:autoParlays.filter(p=>p.size===parseInt(sizeFilter));
  const customParlay=customLegs.length>=2?{legs:customLegs,size:customLegs.length,combined:parlayOdds(customLegs.map(l=>{const b=bestOver(l.odds);return b.price>1?b.price:1.88;})),prob:parlayProb(customLegs),ev:parlayEV(parlayOdds(customLegs.map(l=>{const b=bestOver(l.odds);return b.price>1?b.price:1.88;})),parlayProb(customLegs),stake),avgScore:customLegs.reduce((s,l)=>s+l.math.overall,0)/customLegs.length,uniquePropTypes:new Set(customLegs.map(l=>l.propType)).size}:null;
  const poolByMarket=PROP_TYPES.reduce((acc,pt)=>{acc[pt]=allRows.filter(r=>r.propType===pt&&r.math.rec.includes("OVER")&&r.injuryStatus==="Active").length;return acc;},{});
  return(
    <div style={{padding:"16px 22px"}}>
      <div style={{background:C.surface,border:`1px solid ${C.parlay}33`,borderRadius:12,padding:"12px 16px",marginBottom:18}}>
        <div style={{fontSize:9,color:C.parlay,letterSpacing:1.5,fontWeight:800,marginBottom:10}}>PARLAY POOL — ALL 7 PROP MARKETS</div>
        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>{PROP_TYPES.map(pt=>(<div key={pt} style={{background:C.card,border:`1px solid ${PROP_COLOR[pt]}33`,borderRadius:8,padding:"5px 10px",textAlign:"center"}}><PropBadge type={pt}/><div style={{fontSize:12,fontWeight:900,color:PROP_COLOR[pt]||C.amber,marginTop:4}}>{poolByMarket[pt]}</div><div style={{fontSize:8,color:C.muted,marginTop:1}}>eligible</div></div>))}<div style={{background:C.card,border:`1px solid ${C.parlay}44`,borderRadius:8,padding:"5px 10px",textAlign:"center"}}><span style={pill(C.parlay)}>TOTAL</span><div style={{fontSize:12,fontWeight:900,color:C.parlay,marginTop:4}}>{allRows.filter(r=>r.math.rec.includes("OVER")&&r.injuryStatus==="Active").length}</div><div style={{fontSize:8,color:C.muted,marginTop:1}}>props</div></div></div>
      </div>
      <div style={{display:"flex",gap:12,marginBottom:18,flexWrap:"wrap"}}>
        <div><div style={{fontSize:9,color:C.parlay,letterSpacing:1.5,marginBottom:6,fontWeight:700}}>ACCA SIZE</div><div style={{display:"flex",gap:4}}>{["All","2","3","4","5"].map(f=>(<button key={f} onClick={()=>setSizeFilter(f)} style={tabBtn(sizeFilter===f,C.parlay)}>{f==="All"?"All":f==="2"?"Doubles":f==="3"?"Trebles":`${f}-Fold`}</button>))}</div></div>
        <div><div style={{fontSize:9,color:C.parlay,letterSpacing:1.5,marginBottom:6,fontWeight:700}}>STAKE (£)</div><div style={{display:"flex",gap:4}}>{[5,10,25,50,100].map(s=>(<button key={s} onClick={()=>setStake(s)} style={tabBtn(stake===s,C.gold)}>£{s}</button>))}</div></div>
      </div>
      {customLegs.length>0&&(
        <div style={{background:`${C.parlay}08`,border:`2px solid ${C.parlay}44`,borderRadius:14,padding:"14px 16px",marginBottom:18}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}><div style={{fontSize:11,color:C.parlay,fontWeight:800,letterSpacing:1}}>🔧 CUSTOM BUILDER — {customLegs.length} LEGS · {new Set(customLegs.map(l=>l.propType)).size} MARKETS</div><button onClick={onClearCustom} style={{...PB(C.under),padding:"3px 10px",fontSize:9}}>✕ CLEAR</button></div>
          <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:10}}>{customLegs.map((l,i)=>(<div key={i} style={{background:C.surface,border:`1px solid ${C.parlay}44`,borderRadius:8,padding:"5px 10px",display:"flex",alignItems:"center",gap:6}}><span style={{fontSize:11,color:C.white,fontWeight:700}}>{l.playerName.split(" ").pop()}</span><PropBadge type={l.propType} small/><span style={{fontSize:10,color:C.muted}}>{">"}{l.line}</span><span style={{fontSize:11,color:C.gold,fontWeight:700}}>{fmtDec(bestOver(l.odds).price)}</span><button onClick={()=>onRemoveLeg(i)} style={{background:"none",border:"none",color:C.under,cursor:"pointer",fontSize:13,lineHeight:1,padding:0}}>✕</button></div>))}</div>
          {customParlay&&<div style={{display:"flex",gap:8,flexWrap:"wrap"}}>{[["Combined",fmtDec(customParlay.combined),C.gold],["Prob",(customParlay.prob*100).toFixed(1)+"%",C.amber],["EV/£"+stake,`${customParlay.ev>=0?"+":""}£${customParlay.ev}`,customParlay.ev>0?C.over:C.under],["Return","£"+((customParlay.combined)*stake).toFixed(2),C.over],["Markets",customParlay.uniquePropTypes+" mixed",C.parlay]].map(([l,v,c])=>(<div key={l} style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:8,padding:"5px 12px",textAlign:"center"}}><div style={{fontSize:14,fontWeight:900,color:c}}>{v}</div><div style={{fontSize:8,color:C.muted,letterSpacing:0.5,marginTop:1}}>{l}</div></div>))}</div>}
        </div>
      )}
      <div style={{background:C.surface,border:`1px solid ${C.parlay}33`,borderRadius:12,padding:"14px 16px",marginBottom:18}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:aiText?12:0}}>
          <div><div style={{fontSize:11,color:C.parlay,fontWeight:800,letterSpacing:1}}>🤖 AI ACCA RECOMMENDATIONS</div><div style={{fontSize:9,color:C.muted,marginTop:3}}>Analyses all 7 markets: Points, Rebounds, Assists, 3-Pointers, PRA, Steals & Blocks</div></div>
          <button onClick={async()=>{setAiLoading(true);setAiText(await callAI(buildParlayPrompt(autoParlays,stake),1000));setAiLoading(false);}} disabled={aiLoading||autoParlays.length===0} style={{...PB(C.parlay),padding:"8px 18px",fontSize:11}}>{aiLoading?"⟳ Analysing…":"Analyse Top Accas"}</button>
        </div>
        {aiText&&<div style={{fontSize:12,color:C.white,lineHeight:1.85,borderTop:`1px solid ${C.parlay}22`,paddingTop:12}}>{aiText}</div>}
      </div>
      <div style={{fontSize:9,color:C.faint,letterSpacing:1.5,marginBottom:10,fontWeight:600}}>{filtered.length} ACCUMULATORS · ALL PROP MARKETS · STAKE: £{stake}</div>
      {filtered.length===0&&<div style={{textAlign:"center",color:C.muted,padding:40,fontSize:12}}>Not enough qualifying props yet.</div>}
      {filtered.map((p,i)=><ParlayCard key={i} parlay={p} rank={i} stake={stake} isTop={i===0}/>)}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════════════════════
export default function NbaPropsOracle(){
  const [activeTab,setActiveTab]=useState("props");
  const [propType,setPropType]=useState("Points");
  const [filterRec,setFilterRec]=useState("All");
  const [filterHealth,setFilterHealth]=useState("All");
  const [allRows,setAllRows]=useState([]);
  const [liveStatus,setLiveStatus]=useState("simulated");
  const [liveMsg,setLiveMsg]=useState("");
  const [srStatus,setSrStatus]=useState("idle");
  const [gameCount,setGameCount]=useState(0);
  const [oddsLeft,setOddsLeft]=useState(null);
  const [refreshed,setRefreshed]=useState(null);
  const [refreshInterval,setRefreshInterval]=useState(5);
  const [countdown,setCountdown]=useState(null);
  const [customLegs,setCustomLegs]=useState([]);
  const refreshTimer=useRef(null);
  const countdownTimer=useRef(null);
  const nextRefreshAt=useRef(null);

  const loadData=useCallback(async()=>{
    setAllRows(buildAllSeedRows());
    setLiveStatus("loading");setLiveMsg("");
    let dead=false;
    try{
      const result=await fetchAllLiveOdds(msg=>{if(!dead)setLiveMsg(msg);});
      if(dead)return;
      if(!result){setLiveStatus("simulated");setLiveMsg("");return;}
      if(result.remaining)setOddsLeft(result.remaining);
      let injIdx={};
      try{injIdx=await fetchInjuries(msg=>{if(!dead)setLiveMsg(msg);});if(!dead)setSrStatus(Object.keys(injIdx).length?"live":"failed");}
      catch{if(!dead)setSrStatus("failed");}
      if(dead)return;
      const liveRows=result.rows.map(r=>{
        const norm=normName(r.playerName);const srInfo=injIdx[norm]||null;
        const injStat=srInfo?.status||"Active";
        const injF=injStat==="Out"?0:injStat==="Doubtful"?0.72:injStat==="Questionable"?0.88:injStat==="GTD"?0.93:1;
        const seedP=SEED_PLAYERS.find(p=>normName(p.name)===norm);
        const base=seedP?.base?.[r.propType]??r.line/0.97;
        const games=makeGames(base,injF,12,Math.round(base*10+r.propType.length));
        return{...r,injuryStatus:injStat,injuryDesc:srInfo?.desc||"",math:runModels(games,r.line),games,dataSource:"live-odds"};
      });
      liveRows.sort((a,b)=>b.math.overall-a.math.overall);
      if(!dead){setAllRows(liveRows);setGameCount(result.games.length);setLiveStatus("live");setLiveMsg("");}
    }catch{if(!dead){setLiveStatus("simulated");setLiveMsg("");}}
    if(!dead)setRefreshed(new Date());
    return()=>{dead=true;};
  },[]);

  useEffect(()=>{loadData();},[]);

  useEffect(()=>{
    clearInterval(refreshTimer.current);clearInterval(countdownTimer.current);
    if(refreshInterval===0){setCountdown(null);return;}
    const ms=refreshInterval*60*1000;
    nextRefreshAt.current=Date.now()+ms;setCountdown(ms);
    refreshTimer.current=setInterval(()=>{loadData();nextRefreshAt.current=Date.now()+ms;},ms);
    countdownTimer.current=setInterval(()=>setCountdown(Math.max(0,nextRefreshAt.current-Date.now())),1000);
    return()=>{clearInterval(refreshTimer.current);clearInterval(countdownTimer.current);};
  },[refreshInterval,loadData]);

  const fmtCountdown=ms=>{if(ms==null)return null;const s=Math.floor(ms/1000),m=Math.floor(s/60),sec=s%60;return m>0?`${m}m ${sec}s`:`${sec}s`;};
  const handleAddToParlay=useCallback(prop=>{setCustomLegs(prev=>{const exists=prev.some(l=>l.playerName===prop.playerName&&l.propType===prop.propType);if(exists)return prev.filter(l=>!(l.playerName===prop.playerName&&l.propType===prop.propType));if(prev.length>=8)return prev;return[...prev,prop];});},[]);
  const handleRemoveLeg=useCallback(i=>setCustomLegs(p=>p.filter((_,j)=>j!==i)),[]);
  const handleClearCustom=useCallback(()=>setCustomLegs([]),[]);

  const propsTabRows=filterByPropType(allRows,propType);
  const filtered=propsTabRows.filter(p=>filterRec==="All"||p.math.rec.includes(filterRec)).filter(p=>filterHealth==="All"||p.injuryStatus===filterHealth);
  const strongO=allRows.filter(p=>p.math.rec==="STRONG OVER").length;
  const strongU=allRows.filter(p=>p.math.rec==="STRONG UNDER").length;
  const injured=allRows.filter(p=>!["Active","Probable"].includes(p.injuryStatus)).length;
  const parlayEligible=allRows.filter(p=>p.math.rec.includes("OVER")&&p.injuryStatus==="Active").length;
  const statusInfo=liveStatus==="loading"?{txt:"⟳ CONNECTING…",c:C.amber}:liveStatus==="live"?{txt:"● LIVE ODDS",c:C.over}:{txt:"◎ SIMULATED",c:C.warn};

  return(
    <div style={{minHeight:"100vh",background:C.bg,fontFamily:"'Courier New',monospace",color:C.white}}>
      <div style={{background:"linear-gradient(135deg,#16141a,#1a1820)",borderBottom:`2px solid ${C.amber}44`,padding:"15px 22px"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:10}}>
          <div>
            <div style={{display:"flex",alignItems:"baseline",gap:9,marginBottom:4}}><span style={{fontSize:24,fontWeight:900,color:C.white,letterSpacing:-1}}>NBA</span><span style={{fontSize:24,fontWeight:300,color:C.amber}}>PROPS</span><span style={{fontSize:24,fontWeight:900,color:C.gold}}>ORACLE</span><span style={{...pill(statusInfo.c),fontSize:9,letterSpacing:1,marginLeft:4}}>{statusInfo.txt}</span></div>
            <div style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}><span style={{fontSize:9,color:C.muted,letterSpacing:1.5}}>🇬🇧 UK BOOKS · ALL 7 PROP MARKETS · Σ404 · MTX16 · MTX64 · AND_OR · COMB.AWAY</span>{liveMsg&&<span style={{fontSize:9,color:C.amber}}>{liveMsg}</span>}</div>
            <div style={{marginTop:3,display:"flex",gap:10,flexWrap:"wrap"}}><span style={{fontSize:9,letterSpacing:1,color:srStatus==="live"?C.over:srStatus==="failed"?C.warn:C.muted}}>{srStatus==="live"?"● SR LIVE":srStatus==="failed"?"○ SR UNAVAILABLE":"○ SR PENDING"}</span>{oddsLeft&&<span style={{fontSize:9,color:C.muted}}>API: {oddsLeft} calls left</span>}{countdown!=null&&<span style={{fontSize:9,color:C.amber,letterSpacing:1}}>⟳ REFRESH IN: {fmtCountdown(countdown)}</span>}</div>
          </div>
          <div style={{display:"flex",gap:7,alignItems:"center",flexWrap:"wrap"}}>
            {refreshed&&<span style={{fontSize:9,color:C.muted}}>{refreshed.toLocaleTimeString()}</span>}
            <div style={{display:"flex",alignItems:"center",gap:3}}><span style={{fontSize:9,color:C.muted}}>AUTO:</span>{REFRESH_INTERVALS.map(m=>(<button key={m} onClick={()=>setRefreshInterval(m)} style={{...tabBtn(refreshInterval===m,C.amber),padding:"3px 8px",fontSize:9}}>{m===0?"OFF":`${m}m`}</button>))}</div>
            <button onClick={loadData} style={PB(C.amber)}>↻ REFRESH</button>
            <button onClick={()=>exportCSV(allRows)} disabled={!allRows.length} style={PB(C.over)}>⬇ CSV</button>
          </div>
        </div>
        <div style={{display:"flex",gap:7,marginTop:12,flexWrap:"wrap"}}>{[["All Props",allRows.length,C.white],["Games",gameCount||SEED_PLAYERS.length,C.gold],["Strong ↑",strongO,C.over],["Strong ↓",strongU,C.under],["Injured",injured,injured>0?C.warn:C.muted],["Parlay Pool",parlayEligible,C.parlay],["UK Books",BOOK_KEYS.length,C.amber]].map(([l,v,c])=>(<div key={l} style={{background:C.surface,border:`1px solid ${l==="Parlay Pool"?C.parlay+"55":C.border}`,borderRadius:8,padding:"4px 12px",textAlign:"center",cursor:l==="Parlay Pool"?"pointer":"default"}} onClick={l==="Parlay Pool"?()=>setActiveTab("parlay"):undefined}><div style={{fontSize:16,fontWeight:900,color:c}}>{v}</div><div style={{fontSize:8,color:C.muted,letterSpacing:1,marginTop:1}}>{l}</div></div>))}</div>
      </div>

      <div style={{background:C.surface,borderBottom:`1px solid ${C.border}`,padding:"0 22px",display:"flex",gap:0}}>
        {[["props","📊 PROPS ANALYSER"],["parlay","🎯 PARLAY BUILDER"]].map(([tab,label])=>(<button key={tab} onClick={()=>setActiveTab(tab)} style={{background:"none",border:"none",borderBottom:`3px solid ${activeTab===tab?(tab==="parlay"?C.parlay:C.amber):"transparent"}`,color:activeTab===tab?(tab==="parlay"?C.parlay:C.amber):C.muted,padding:"12px 20px",fontSize:11,cursor:"pointer",fontWeight:activeTab===tab?800:400,letterSpacing:0.5,transition:"all 0.15s"}}>{label}{tab==="parlay"&&customLegs.length>0&&<span style={{marginLeft:6,background:C.parlay,color:C.bg,borderRadius:"50%",width:16,height:16,display:"inline-flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:900}}>{customLegs.length}</span>}</button>))}
      </div>

      {activeTab==="props"&&(
        <>
          <div style={{padding:"11px 22px",borderBottom:`1px solid ${C.border}`,display:"flex",gap:12,flexWrap:"wrap",alignItems:"flex-end",background:C.surface}}>
            <div><div style={{fontSize:9,color:C.amber,letterSpacing:1.5,marginBottom:5,fontWeight:700}}>PROP TYPE</div><div style={{display:"flex",gap:3,flexWrap:"wrap"}}>{PROP_TYPES.map(p=>(<button key={p} onClick={()=>setPropType(p)} style={{...tabBtn(propType===p,PROP_COLOR[p]||C.amber),borderColor:propType===p?(PROP_COLOR[p]||C.amber):C.border}}>{p}<span style={{marginLeft:4,fontSize:8,opacity:0.7}}>({filterByPropType(allRows,p).length})</span></button>))}</div></div>
            <div><div style={{fontSize:9,color:C.amber,letterSpacing:1.5,marginBottom:5,fontWeight:700}}>SIGNAL</div><div style={{display:"flex",gap:3}}>{["All","OVER","UNDER","PASS"].map(r=>(<button key={r} onClick={()=>setFilterRec(r)} style={tabBtn(filterRec===r,r==="OVER"?C.over:r==="UNDER"?C.under:C.amber)}>{r}</button>))}</div></div>
            <div><div style={{fontSize:9,color:C.amber,letterSpacing:1.5,marginBottom:5,fontWeight:700}}>HEALTH</div><div style={{display:"flex",gap:3}}>{["All","Active","Questionable","GTD","Out"].map(s=>(<button key={s} onClick={()=>setFilterHealth(s)} style={tabBtn(filterHealth===s,C.warn)}>{s}</button>))}</div></div>
            <div style={{marginLeft:"auto",fontSize:9,color:C.muted,alignSelf:"center"}}>+ tap card to add to parlay builder</div>
          </div>
          <div style={{padding:"14px 22px"}}>
            {liveStatus==="loading"&&allRows.length===0&&<div style={{textAlign:"center",padding:"50px 0",color:C.muted,fontSize:12}}>⟳ Loading all markets…</div>}
            {filtered.length>0&&(<><div style={{fontSize:9,color:C.faint,letterSpacing:1.5,marginBottom:9,fontWeight:600}}>{filtered.length} {propType.toUpperCase()} PROPS · {liveStatus==="live"?"LIVE UK ODDS":"SIMULATED"} · CLICK TO EXPAND</div>{filtered.map((p,i)=>(<PropCard key={`${p.playerName}-${p.propType}-${i}`} prop={p} onAddToParlay={handleAddToParlay} inParlay={customLegs.some(l=>l.playerName===p.playerName&&l.propType===p.propType)}/>))}</>)}
            {filtered.length===0&&allRows.length>0&&<div style={{textAlign:"center",color:C.muted,padding:40,fontSize:12}}>No props match filters. <button onClick={()=>{setFilterRec("All");setFilterHealth("All");}} style={{background:"none",border:"none",color:C.amber,cursor:"pointer",fontSize:12,fontWeight:700}}>Clear</button></div>}
          </div>
        </>
      )}
      {activeTab==="parlay"&&<ParlayTab allRows={allRows} customLegs={customLegs} onRemoveLeg={handleRemoveLeg} onClearCustom={handleClearCustom}/>}

      <div style={{padding:"11px 22px",borderTop:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",fontSize:8,color:C.faint,flexWrap:"wrap",gap:4}}>
        <span>NBA PROPS ORACLE · 🇬🇧 UK BOOKS · ALL 7 MARKETS · SportsRadar · Σ404 · MTX16 · MTX64 · AND_OR · COMB.AWAY</span>
        <span>⚠ 18+ Please gamble responsibly. For informational use only.</span>
      </div>
    </div>
  );
}
