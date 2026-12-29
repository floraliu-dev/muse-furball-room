// actions.js -- part of Muse Furball Room (English template).
// Each install* function receives the shared context object (ctx)
// created in main.js; cross-module state lives on ctx so the modules
// can be read and edited independently. Installers run in the order
// main.js calls them, which matches the original single-file page.

// Poses, activity definitions and the activity state machine.
export function installActions(ctx) {
ctx.POSES={
  stand:{rootY:0,bodyRX:0.01,bodyRY:0,bodyRZ:0,bodyPX:0,bodyPY:0,bodyPZ:0,
    headRX:0,headRY:0,headRZ:0,armLRX:0,armLRZ:0.06,armRRX:0,armRRZ:-0.06,
    legLRX:0,legLRZ:0.015,legRRX:0,legRRZ:-0.015},
  /* seated on the sofa cushion (top y=0.60): butt sunk slightly into the
     cushion, short legs forward with feet by the cushion front edge,
     arms raised and folded inward so both paws grip the book's side
     edges, head tipped slightly down to the pages */
  read:{rootY:0.36,bodyRX:-0.07,bodyRY:0,bodyRZ:0,bodyPX:0,bodyPY:-0.015,bodyPZ:0,
    headRX:0.10,headRY:0,headRZ:0.03,armLRX:-1.25,armLRZ:-0.80,armRRX:-1.25,armRRZ:0.80,
    legLRX:-1.12,legLRZ:0.10,legRRX:-1.12,legRRZ:-0.10},
  tv:{rootY:0.36,bodyRX:-0.04,bodyRY:0,bodyRZ:0,bodyPX:0,bodyPY:-0.015,bodyPZ:0,
    headRX:-0.02,headRY:0,headRZ:0,armLRX:-0.25,armLRZ:0.35,armRRX:-0.25,armRRZ:-0.35,
    legLRX:-1.12,legLRZ:0.10,legRRX:-1.12,legRRZ:-0.10},
  work:{rootY:0.30,bodyRX:0.14,bodyRY:0,bodyRZ:0,bodyPX:0,bodyPY:0,bodyPZ:0,
    headRX:0.16,headRY:0,headRZ:0,armLRX:-1.05,armLRZ:-0.38,armRRX:-1.05,armRRZ:0.38,
    legLRX:-1.25,legLRZ:0.08,legRRX:-1.25,legRRZ:-0.08},
  /* facing the pot: head down at the soup, camera-side (left)
     arm raised high so her palm meets the short spoon handle, other
     arm resting low. She stands on a low step stool (top y=0.25, see
     room.js) so the handle clears the pot rim instead of cutting
     through the side of the pot. */
  cook:{rootY:0.25,bodyRX:0.10,bodyRY:0,bodyRZ:0,bodyPX:0,bodyPY:0,bodyPZ:0,
    headRX:0.20,headRY:0,headRZ:0,armLRX:-2.30,armLRZ:-0.10,armRRX:-0.55,armRRZ:0.25,
    legLRX:0,legLRZ:0.015,legRRX:0,legRRZ:-0.015},
  sleep:{rootY:0.42,bodyRX:-1.45,bodyRY:0,bodyRZ:0,bodyPX:0,bodyPY:0,bodyPZ:0,
    headRX:0.28,headRY:0.15,headRZ:0,armLRX:0.1,armLRZ:-0.15,armRRX:0.1,armRRZ:0.15,
    legLRX:-0.03,legLRZ:0.12,legRRX:-0.06,legRRZ:-0.12}
};
ctx.ACT={
  home:{node:'home',pos:[-1.55,1.55],heading:0.6,pose:'stand',label:'At home',bubble:'Let us get things done together'},
  /* same cushion spot as reading, face turned to the screen */
  tv:{node:'tvA',pos:[1.30,1.24],heading:0.1,pose:'tv',label:'Watching TV',bubble:'This show is lovely'},
  work:{node:'deskA',pos:[-4.18,-2.05],heading:-1.57,pose:'work',label:'Working',bubble:'Time to work'},
  cook:{node:'cook',pos:[-4.22,2.72],heading:-1.72,pose:'cook',label:'Cooking',bubble:'The water is boiling'},
  /* head on the pillow (z=-3.42), body along the bed, feet well
     inside the mattress end */
  sleep:{node:'bedA',pos:[-0.35,-2.34],heading:0,pose:'sleep',label:'Sleeping',bubble:'Good night, Zzz…'},
  /* reading on the small side armchair (not the TV
     sofa), face and book toward the room/camera diagonal */
  read:{node:'readA',pos:[4.6,0.46],heading:-0.28,pose:'read',label:'Reading',bubble:'This chapter is good'}
};
/* approach points in open floor in front of each spot (read/cook were
   inside inflated furniture, which broke A*); she walks straight to
   the approach point, then hops/settles onto the seat or stance */
ctx.ENTRY={home:[-1.55,1.55],tv:[0.72,2.22],read:[3.9,1.85],
  work:[-3.82,-0.7],cook:[-3.36,2.62],sleep:[-2.08,-1.8]};
/* the furniture zone each activity belongs to (zones.js) */
ctx.ZONE_OF={tv:'living',work:'desk',cook:'kitchen',sleep:'bed',read:'read'};
ctx.groundY=0; /* height of the floor or step under her */
ctx.activity='home',ctx.targetAct=null,ctx.pendingAct=null,ctx.mode='idle'; /* idle|settleOut|walk|settleIn */
ctx.curNode='home',ctx.walkCurve=null,ctx.walkLen=0,ctx.walkS=0,ctx.walkSpeed=0,ctx.gaitPhase=0,ctx.lastStepIdx=0;
ctx.walkFinalHeading=null,ctx.headDipStart=-1;
ctx.SETTLE_LIFT={tv:0.30,read:0.30,work:0.62,sleep:0.42,cook:0.12,home:0};
ctx.settle=null,ctx.heading=ctx.ACT.home.heading,ctx.poseCur={},ctx.poseFrom={},ctx.poseTo=ctx.POSES.stand;
ctx.routeLog=[],ctx.routeStart=null;
Object.keys(ctx.POSES.stand).forEach(function(k){ctx.poseCur[k]=ctx.POSES.stand[k];});
ctx.mao.position.set(ctx.ACT.home.pos[0],0,ctx.ACT.home.pos[1]);

ctx.statusEl=document.createElement('span'); /* status chip removed by design; kept detached for state bookkeeping */
ctx.showBubble=function showBubble(){ /* chat/status bubbles removed by design */ };
ctx.greetLines=['Let us get things done together','The room is tidy. What first?',
    'One step at a time, you are doing well',
    'Rest when you are tired, I am right here','Greens in the kitchen — noodles today?'];
ctx.greetIdx=(Math.random()*ctx.greetLines.length)|0;
/* manualAct: the user picked an activity -- she stays with it for MANUAL_HOLD
   after getting there, then goes back to doing her own things. */
ctx.MANUAL_HOLD=150000;ctx.manualUntil=Infinity;
ctx.autoMode=true,ctx.lampManual=null,ctx.manualAct=null;
/* fixed weather from the style settings (the page never fetches live weather);
   sunny when nothing is set */
ctx.weather=ctx.style.weather||'sunny';ctx.weatherSource='manual';
ctx.greetUntil=0,ctx.jumpStart=-1;

ctx.markButtons=function markButtons(){
  var btns=document.querySelectorAll('#activityBar .ctl');
  var cur=ctx.manualAct||ctx.pendingAct||ctx.targetAct||ctx.activity;
  for(var i=0;i<btns.length;i++)
    btns[i].classList.toggle('active',btns[i].getAttribute('data-act')===cur);

  document.body.setAttribute('data-activity',cur);
  var ab=document.getElementById('btnAuto');
  if(ab){ab.classList.toggle('on',!!ctx.autoMode);
    ab.setAttribute('aria-pressed',ctx.autoMode?'true':'false');}
};
ctx.ease=function ease(k){return k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2;};
ctx.normAng=function normAng(a){
  return Math.atan2(Math.sin(a),Math.cos(a));
};
/* shortest-arc interpolation: the signed difference is wrapped to
   (-pi,pi] first, so crossing the +-pi seam turns the short way and
   never spins a full circle to reach a nearby heading */
ctx.angLerp=function angLerp(a,b,k){
  return ctx.normAng(a+ctx.normAng(b-a)*k);
};
ctx.startSettle=function startSettle(toPos,toHeading,toPose,dur,next,lift){
  ctx.settle={fromPos:ctx.mao.position.clone(),toPos:new ctx.THREE.Vector3(toPos[0],0,toPos[1]),fromY:ctx.groundY,toY:toPos[2]||0,
    fromHeading:ctx.heading,toHeading:toHeading,
    fromPose:Object.assign({},ctx.poseCur),toPose:ctx.POSES[toPose],
    t:0,dur:dur,next:next,lift:lift||0};
};
ctx.applyArrive=function applyArrive(name,quiet){
  if(ctx.routeStart&&ctx.routeStart.to===name){
    var secs=ctx.routeStart.sim>0.1?ctx.routeStart.sim:(performance.now()-ctx.routeStart.t0)/1000;
    ctx.routeLog.push({from:ctx.routeStart.from,to:name,
      seconds:Math.round(secs*100)/100,
      pathLen:Math.round((ctx.routeStart.pathLen||0)*100)/100,
      minClearance:Math.round(ctx.routeStart.minClear*100)/100,
      turnDeg:Math.round(ctx.routeStart.turn*180/Math.PI),
      fps:ctx.routeStart.frames?Math.round(ctx.routeStart.frames/secs):null,
      qualityTier:(typeof ctx.qualityTier==='number')?ctx.qualityTier:null});
    if(ctx.routeLog.length>40)ctx.routeLog.shift();
    ctx.routeStart=null;
  }
  ctx.activity=name;ctx.targetAct=null;ctx.mode='idle';ctx.curNode=ctx.ACT[name].node;
  if(name==='read'||name==='cook'||name==='tv')ctx.headDipStart=performance.now();
  ctx.statusEl.textContent=ctx.ACT[name].label;
  if(name==='home')ctx.nextWanderAt=performance.now()+4000+Math.random()*7000;
  if(ctx.manualAct===name)ctx.manualUntil=performance.now()+ctx.MANUAL_HOLD;
  else if(ctx.lifeAct===name&&ctx.lifeUntil===Infinity)ctx.lifeUntil=performance.now()+ctx.dwell(name);
  if(!quiet)ctx.showBubble(ctx.ACT[name].bubble);
  ctx.markButtons();
  if(ctx.pendingAct&&ctx.pendingAct!==name){var pn=ctx.pendingAct;ctx.pendingAct=null;ctx.goActivity(pn);}
  else ctx.pendingAct=null;
};
ctx.goActivity=function goActivity(name,instant){
  if(!ctx.ACT[name])return;
  if(instant){
    ctx.activity=name;ctx.targetAct=null;ctx.pendingAct=null;ctx.mode='idle';ctx.curNode=ctx.ACT[name].node;
    ctx.wanderDest=null;ctx.walkCurve=null;ctx.settle=null;
    ctx.groundY=ctx.ACT[name].pos[2]||0;
    ctx.mao.position.set(ctx.ACT[name].pos[0],ctx.groundY,ctx.ACT[name].pos[1]);
    ctx.heading=ctx.ACT[name].heading;
    if(name==='sleep'){ctx.sleepStage=2;ctx.sleepK=1;ctx.blanketFlat=0;}
    ctx.poseCur=Object.assign({},ctx.POSES[ctx.ACT[name].pose]);
    ctx.statusEl.textContent=ctx.ACT[name].label;ctx.markButtons();return;
  }
  var preemptedTo=null;
  if(ctx.mode!=='idle'){
    if(ctx.manualAct===name){
      /* the user's pick preempts whatever autonomous movement was under
         way (wander/schedule): cancel it and reroute from here, so a
         first click can never be swallowed by a stroll in progress. */
      /* half way down from a seat she is still at that seat */
      preemptedTo=ctx.mode==='settleOut'?ctx.activity:ctx.targetAct;
      ctx.wanderDest=null;ctx.walkCurve=null;ctx.settle=null;ctx.mode='idle';ctx.pendingAct=null;
      ctx.targetAct=null;
    }else{ctx.pendingAct=name;ctx.markButtons();return;}
  }
  /* already there? Not when she had set off and is called back on the way */
  var spot=ctx.ACT[name].pos;
  var there=!preemptedTo||(Math.hypot(ctx.mao.position.x-spot[0],ctx.mao.position.z-spot[1])<0.15&&
    Math.abs(ctx.groundY-(spot[2]||0))<0.15);
  if(ctx.activity===name&&ctx.mode==='idle'&&there){
    if(ctx.manualAct===name)ctx.manualUntil=performance.now()+ctx.MANUAL_HOLD;
    ctx.statusEl.textContent=ctx.ACT[name].label;ctx.markButtons();
    ctx.showBubble(ctx.ACT[name].bubble);return;
  }
  ctx.routeStart={from:ctx.activity,to:name,t0:performance.now(),pathLen:0,minClear:9,turn:0,frames:0,sim:0};
  ctx.targetAct=name;ctx.markButtons();
  ctx.statusEl.textContent='Walked over…';
  ctx.showBubble('Walked over…',2600);
  /* leaving a seat/bed she first hops down to that spot's entry point;
     standing anywhere (home, mid-wander, kitchen) she walks straight
     from where she is -- never a straight-line slide through furniture */
  var seated=Math.abs(ctx.poseCur.rootY)>0.05||Math.abs(ctx.poseCur.bodyRX)>0.3;
  var leaving=(seated&&preemptedTo&&ctx.ENTRY[preemptedTo])?preemptedTo:ctx.activity;
  var turn=ctx.turnOf('bed');
  var beginWalk=function(fromPt){
    ctx.curNode=ctx.ACT[leaving].node;
    var raw=ctx.findPath(fromPt,ctx.ENTRY[name]);
    var pts=raw.map(function(p){return new ctx.THREE.Vector3(p[0],p[2]||0,p[1]);});
    /* gentle corner rounding so turns arc instead of pivoting sideways */
    ctx.walkCurve=pts.length>2?new ctx.THREE.CatmullRomCurve3(pts,false,'centripetal')
      :new ctx.THREE.LineCurve3(pts[0],pts[pts.length-1]);
    ctx.walkLen=Math.max(0.001,ctx.walkCurve.getLength());
    if(ctx.routeStart)ctx.routeStart.pathLen=ctx.walkLen;
    ctx.walkFinalHeading=ctx.ACT[name].heading;
    ctx.walkS=0;ctx.walkSpeed=0;ctx.mode='walk';
  };
  if(!seated){
    beginWalk([ctx.mao.position.x,ctx.mao.position.z,ctx.groundY]);
  }else if(leaving==='sleep'){
    /* wake up in reverse: blanket down, sit up on the bed edge,
       hop down and stand before walking off */
    ctx.sleepStage=0;
    ctx.mode='settleOut';
    ctx.startSettle(ctx.spot('bed',[-0.4,-2.55]),turn-0.6,'tv',0.8,function(){
      ctx.startSettle(ctx.spot('bed',ctx.BED_EDGE),turn-Math.PI/2,'tv',0.8,function(){
        ctx.startSettle(ctx.ENTRY.sleep,turn-Math.PI/2,'stand',0.7,
          function(){beginWalk(ctx.ENTRY.sleep);},0.22);
      },0.08);
    },0.05);
  }else{
    ctx.mode='settleOut';
    ctx.startSettle(ctx.ENTRY[leaving],ctx.heading,'stand',0.55,
      function(){beginWalk(ctx.ENTRY[leaving]);},ctx.SETTLE_LIFT[leaving]||0);
  }
};
ctx.finishWalk=function finishWalk(){
  if(ctx.wanderDest){
    var dest=ctx.wanderDest;ctx.wanderDest=null;
    ctx.mode='settleIn';
    ctx.startSettle(dest,ctx.heading,'stand',0.45,
      function(){ctx.applyArrive('home',true);},0);
    return;
  }
  var name=ctx.targetAct,turn=ctx.turnOf('bed');
  ctx.mode='settleIn';
  if(name==='sleep'){
    /* climb up and sit on the bed edge, turn and lie down with her
       head on the pillow, then the blanket is pulled up over her */
    ctx.sleepStage=1;
    ctx.startSettle(ctx.spot('bed',ctx.BED_EDGE),turn-Math.PI/2,'tv',0.8,function(){
      /* legs swing up onto the bed, turning to face the foot */
      ctx.startSettle(ctx.spot('bed',[-0.55,-2.5]),turn+0.5,'tv',0.7,function(){
        ctx.sleepStage=2;
        ctx.startSettle(ctx.ACT.sleep.pos,ctx.ACT.sleep.heading,'sleep',0.85,
          function(){ctx.applyArrive('sleep');},0.08);
      },0.12);
    },0.3);
    return;
  }
  /* walk there first, then 0.55s smooth pose change onto the sofa */
  ctx.startSettle(ctx.ACT[name].pos,ctx.ACT[name].heading,ctx.ACT[name].pose,0.55,
    function(){ctx.applyArrive(name);},ctx.SETTLE_LIFT[name]||0);
};
/* autonomous wander destinations: open floor, verified clearance from
   every obstacle AABB/circle at BODY_R=0.52 */
ctx.WANDER=[[-1.55,1.55],[0.2,2.35],[2.85,2.25],[-2.35,0.3],[-2.35,-1.7],
  [-3.35,2.3],[3.3,2.6],[2.2,-1.6],[3.4,-2.2]];
ctx.wanderDest=null,ctx.nextWanderAt=performance.now()+16000;
ctx.walkToPoint=function walkToPoint(pt){
  if(ctx.manualAct||!ctx.autoMode)return; /* never stroll away from the user's pick */
  ctx.routeStart={from:ctx.activity,to:'home',t0:performance.now(),pathLen:0,
    minClear:9,turn:0,frames:0,sim:0};
  ctx.statusEl.textContent='Strolling around the room';
  var raw=ctx.findPath([ctx.mao.position.x,ctx.mao.position.z,ctx.groundY],pt);
  var pts=raw.map(function(p){return new ctx.THREE.Vector3(p[0],p[2]||0,p[1]);});
  ctx.walkCurve=pts.length>2?new ctx.THREE.CatmullRomCurve3(pts,false,'centripetal')
    :new ctx.THREE.LineCurve3(pts[0],pts[pts.length-1]);
  ctx.walkLen=Math.max(0.001,ctx.walkCurve.getLength());
  if(ctx.routeStart)ctx.routeStart.pathLen=ctx.walkLen;
  ctx.walkFinalHeading=null;
  ctx.walkS=0;ctx.walkSpeed=0;ctx.wanderDest=pt;ctx.mode='walk';
};
ctx.manualGo=function manualGo(name){
  if(!ctx.ACT[name])return;
  /* the user's pick goes first; her own plans wait (see MANUAL_HOLD) */
  ctx.manualUntil=Infinity;ctx.manualAct=name;ctx.autoMode=false;
  ctx.goActivity(name);ctx.markButtons();
};
ctx.actBtns=document.querySelectorAll('#activityBar .ctl');
for(ctx.bi=0;ctx.bi<ctx.actBtns.length;ctx.bi++){
  (function(btn){
    btn.addEventListener('click',function(){
      ctx.AudioEngine.unlock();ctx.manualGo(btn.getAttribute('data-act'));
    });
  })(ctx.actBtns[ctx.bi]);
}
/* back to her own life after a manual pick: when she is settled she picks
   something else to do right away (tickClock carries on from there) */
ctx.resumeAuto=function resumeAuto(){
  ctx.autoMode=true;ctx.manualAct=null;ctx.pendingAct=null;
  ctx.markButtons();
  if(ctx.mode==='idle')ctx.liveOn();
  else{ctx.lifeAct=ctx.targetAct||ctx.lifeAct;ctx.lifeUntil=ctx.targetAct?Infinity:0;}
};
document.getElementById('btnAuto').addEventListener('click',function(){
  ctx.AudioEngine.unlock();ctx.resumeAuto();
});
ctx.greet=function greet(){
  ctx.AudioEngine.unlock();
  ctx.greetUntil=performance.now()+1600;
  if(ctx.mode==='idle'&&ctx.activity!=='sleep')ctx.jumpStart=performance.now();
  ctx.showBubble(ctx.greetLines[ctx.greetIdx%ctx.greetLines.length]);ctx.greetIdx++;
};
document.getElementById('btnGreet').addEventListener('click',ctx.greet);
}

