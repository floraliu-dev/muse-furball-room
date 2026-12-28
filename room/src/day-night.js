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

// Local clock (place and timezone from the style settings), day phases and the autonomous daily schedule.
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
ctx.scheduledActivity=function scheduledActivity(){
  /* autonomous daily life by the room's local time (same plan as the original
     room); only runs while the user has not picked an activity */
  var n=ctx.localNow();
  /* early birds run 90 minutes ahead, night owls two hours behind */
  var mins=(n.h*60+n.m-ROUTINES[ctx.style.routine]+1440)%1440;
  var plan=[[0,'sleep'],[360,'cook'],[420,'read'],[480,'work'],[570,'read'],
    [585,'work'],[720,'cook'],[780,'tv'],[840,'work'],[930,'read'],[945,'work'],
    [1080,'cook'],[1140,'tv'],[1260,'read'],[1320,'tv'],[1350,'read'],[1380,'sleep']];
  /* her own activities take some of the free time */
  [[630,660,'work'],[960,1020,'work'],[1200,1260,null],[1020,1050,'work']].forEach(function(slot,i){
    if(!ctx.extraActs[i])return;
    plan.push([slot[0],ctx.extraActs[i]]);
    if(slot[2]&&!(i===1&&ctx.extraActs[3]))plan.push([slot[1],slot[2]]);
  });
  plan.sort(function(a,b){return a[0]-b[0];});
  var act='sleep';
  for(var i=0;i<plan.length;i++)if(mins>=plan[i][0])act=plan[i][1];
  if(ctx.weather==='rain'&&act==='work'&&n.m>=50)act='read';
  return act;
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
  if(ctx.autoMode&&!ctx.manualAct&&ctx.mode==='idle'){
    var sched=ctx.scheduledActivity();
    if(sched!==ctx.activity)ctx.goActivity(sched);
  }
};

}

