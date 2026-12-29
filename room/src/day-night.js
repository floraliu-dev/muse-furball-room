// day-night.js -- part of Muse Furball Room (English template).
// Each install* function receives the shared context object (ctx)
// created in main.js; cross-module state lives on ctx so the modules
// can be read and edited independently. Installers run in the order
// main.js calls them, which matches the original single-file page.

import { ROUTINES } from './looks.js';

// Day/night lighting rig and window view (see also installSchedule).
export function installLights(ctx) {
/* ============ lights ============
   Neutral-warm and generous ambient/fill so Mao's fur reads as the
   sample's milky-tea colour with a bright face, not brown/dark; the
   window (left) side gets its own soft light so it never goes muddy. */
ctx.hemi=new ctx.THREE.HemisphereLight(0xfff7ea,0xe6d0ac,1.15);ctx.scene.add(ctx.hemi);
ctx.sun=new ctx.THREE.DirectionalLight(0xfff2df,2.0);
ctx.sun.position.set(-9,10,3);ctx.sun.castShadow=true;
ctx.sun.shadow.mapSize.set(2048,2048);
ctx.sun.shadow.camera.left=-11;ctx.sun.shadow.camera.right=11;
ctx.sun.shadow.camera.top=11;ctx.sun.shadow.camera.bottom=-11;
ctx.sun.shadow.camera.far=40;ctx.sun.shadow.bias=-0.00015;ctx.sun.shadow.normalBias=0.006;
ctx.scene.add(ctx.sun);ctx.scene.add(ctx.sun.target);
/* camera-side fill: keeps her face lit in the default view */
ctx.fill=new ctx.THREE.DirectionalLight(0xfff1e0,0.6);
ctx.fill.position.set(8,7,9);ctx.scene.add(ctx.fill);
/* back/side fill so her back and sides read the same milky-tea as
   her front (texture itself untouched; backup saved in
   workspace/mao-qiu-room-a-v2/texture-backup-original.jpg) */
ctx.backFill=new ctx.THREE.DirectionalLight(0xfff3e2,0.35);
ctx.backFill.position.set(-6,8,-8);ctx.scene.add(ctx.backFill);
ctx.lampLight=function lampLight(x,y,z,color,dist){
  var p=new ctx.THREE.PointLight(color||0xffd9a8,0,dist||7,1.6);
  p.position.set(x,y,z);ctx.scene.add(p);return p;
};
ctx.floorLampLight=ctx.lampLight(5.15,1.75,-1.2);
ctx.nightLampLight=ctx.lampLight(0.75,1.35,-3.55);
/* TV: low screen light onto the sofa. The desk lamp stays emissive
   only (left side is lifted by hemi/fill) to save a lighting term. */
ctx.deskLampLight={intensity:0};
ctx.tvLight=ctx.lampLight(1.55,1.3,3.3,0xcfe6ff,5.5);

}

// Local clock (place and timezone from the style settings), day phases, and what she does when left alone.
export function installSchedule(ctx) {
/* ============ local time / phase / schedule ============ */
ctx.clockEl=document.getElementById('clock'),ctx.phaseEl=document.getElementById('phaseName');
ctx.fmtLocalHM=null,ctx.fmtLocalDate=null,ctx.fmtLocalClock=null;
try{
  ctx.fmtLocalHM=new Intl.DateTimeFormat('en-US',{timeZone:ctx.style.timezone,
    hour:'numeric',minute:'numeric',hourCycle:'h23'});
  ctx.fmtLocalDate=new Intl.DateTimeFormat(ctx.style.language==='en'?'en-US':ctx.style.language,{timeZone:ctx.style.timezone,
    month:'numeric',day:'numeric',weekday:'short'});
  ctx.fmtLocalClock=new Intl.DateTimeFormat('en-US',{timeZone:ctx.style.timezone,
    hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
}catch(e){}
ctx.localNow=function localNow(){
  try{
    var parts=ctx.fmtLocalHM.formatToParts(new Date());
    var h=0,m=0;
    parts.forEach(function(p){
      if(p.type==='hour')h=+p.value%24;
      if(p.type==='minute')m=+p.value;
    });
    return {h:h,m:m};
  }catch(e){var d=new Date();return {h:d.getHours(),m:d.getMinutes()};}
};
/* ---- a life of her own ----
   Left alone she does something for a minute or so and then picks something
   else. What she likes to do depends on the room's local time, but it is a
   choice, not a timetable, so no two visits are the same. */
/* how much she feels like each thing; the numbers only count against each other */
ctx.moods=function moods(){
  var n=ctx.localNow();
  /* early birds run 90 minutes ahead, night owls two hours behind */
  var m=(n.h*60+n.m-ROUTINES[ctx.style.routine]+1440)%1440,w,own;
  if(m>=1380||m<360){w={sleep:6,read:1.2,tv:1.2,cook:0.6,home:0.6};own=0.4;}
  else if(m<540){w={cook:3,read:1.5,work:1,home:1.2,tv:0.5};own=0.8;}
  else if(m<1080){w={work:2.6,read:1.6,cook:m>=690&&m<810?3:0.9,tv:1,home:1.2,sleep:0.3};own=1.2;}
  else{w={cook:m<1170?2.5:0.5,tv:2.4,read:2,home:1.2,work:0.4,sleep:m>=1320?1.5:0.2};own=1.2;}
  if(ctx.weather==='rain'){w.read*=1.5;w.home*=0.7;}
  ctx.extraActs.forEach(function(name){w[name]=own;});
  return w;
};
ctx.pickActivity=function pickActivity(avoid){
  var w=ctx.moods(),names=Object.keys(w).filter(function(k){return ctx.ACT[k]&&avoid.indexOf(k)<0;}),sum=0;
  names.forEach(function(k){sum+=w[k];});
  for(var r=Math.random()*sum,i=0;i<names.length;i++)if((r-=w[names[i]])<0)return names[i];
  return names[names.length-1]||'home';
};
/* seconds she stays with it */
ctx.dwell=function dwell(name){
  var span=name==='sleep'?[80,150]:name==='home'?[25,45]:[45,90];
  return (span[0]+Math.random()*(span[1]-span[0]))*1000;
};
ctx.lifeAct='home';ctx.lifeUntil=0;ctx.lifeLog=[];
/* what she is doing when the page opens: not what she did the last two times */
ctx.firstActivity=function firstActivity(){
  var key='furball-last-start',seen=[];
  try{seen=JSON.parse(localStorage.getItem(key))||[];}catch(e){}
  if(!Array.isArray(seen))seen=[];
  ctx.lifeAct=ctx.pickActivity(seen);
  try{localStorage.setItem(key,JSON.stringify([ctx.lifeAct].concat(seen).slice(0,2)));}catch(e){}
  ctx.lifeLog=[ctx.lifeAct];
  /* the first change comes a little sooner */
  ctx.lifeUntil=performance.now()+25000+Math.random()*20000;
  return ctx.lifeAct;
};
ctx.liveOn=function liveOn(){
  ctx.lifeAct=ctx.pickActivity(ctx.lifeLog.slice(-2).concat(ctx.activity));
  ctx.lifeLog.push(ctx.lifeAct);if(ctx.lifeLog.length>30)ctx.lifeLog.shift();
  ctx.lifeUntil=Infinity; /* counts from when she gets there (applyArrive) */
  ctx.goActivity(ctx.lifeAct);
};
ctx.phaseOf=function phaseOf(h,m){
  /* minutes count: 05:30 and 22:30 are real transitions, so callers
     pass the minute too (a bare fractional hour still works) */
  var t=h+(m||0)/60;
  /* night: 0=day window view, 1=night view (101 + city lights);
     win is only a gentle tint on the day view, never a darkener */
  if(t>=7&&t<17)return {name:'Daytime',sun:2.0,hemi:1.18,fill:0.6,win:0xffffff,lamp:0.12,bg:0xfdf8ee,bulb:0.3,night:0};
  if(t>=17&&t<19)return {name:'Dusk',sun:1.2,hemi:0.95,fill:0.45,win:0xffd9b8,lamp:0.75,bg:0xfbeedd,bulb:0.9,night:0.55};
  if(t>=19&&t<22.5)return {name:'Evening',sun:0.4,hemi:0.88,fill:0.42,win:0xffffff,lamp:1.0,bg:0xf6ecdd,bulb:1.3,night:1};
  if(t>=5.5&&t<7)return {name:'Early morning',sun:1.25,hemi:1.0,fill:0.5,win:0xffe4c4,lamp:0.5,bg:0xfdf2e2,bulb:0.7,night:0.3};
  return {name:'Late night',sun:0.28,hemi:0.92,fill:0.48,win:0xffffff,lamp:1.0,bg:0xf7ecdb,bulb:1.4,night:1};
};
/* a chosen background replaces the cream one and gets darker with the sky */
if(ctx.style.colors.background){
  var basePhase=ctx.phaseOf;
  ctx.phaseOf=function(h,m){
    var p=basePhase(h,m);
    p.bg=new ctx.THREE.Color(ctx.style.colors.background)
      .lerp(new ctx.THREE.Color(0x0b1024),p.night*0.35).getHex();
    return p;
  };
}
ctx.lampOn=function lampOn(){
  if(ctx.lampManual!==null)return ctx.lampManual;
  /* a ?phase= override drives the lamp too, not just the window */
  if(ctx.phaseOverride)return ctx.phaseOverride.lamp>0.3;
  var n=ctx.localNow();
  return ctx.phaseOf(n.h,n.m).lamp>0.3;
};
ctx.phaseOverride=null;
ctx.tickClock=function tickClock(){
  try{
    var small=window.innerWidth<640;
    /* a phone has no room for the date, so it shows place and time */
    var d=small?'':ctx.fmtLocalDate.format(new Date())+' ';
    var t=ctx.fmtLocalClock.format(new Date());
    ctx.clockEl.textContent=ctx.style.place+' '+d+t;
  }catch(e){ctx.clockEl.textContent=ctx.style.place;}
  var nowHM=ctx.localNow();
  ctx.phaseEl.textContent=ctx.t((ctx.phaseOverride||ctx.phaseOf(nowHM.h,nowHM.m)).name)+
    (ctx.style.weather?' · '+ctx.t(ctx.weatherNames[ctx.weather]):'');
  if(ctx.mode!=='idle'||!ctx.maoLoaded)return;
  /* long after somebody picked an activity she goes back to her own life */
  if(ctx.manualAct&&performance.now()>ctx.manualUntil)ctx.resumeAuto();
  else if(ctx.autoMode&&!ctx.manualAct&&performance.now()>ctx.lifeUntil)ctx.liveOn();
};

}

