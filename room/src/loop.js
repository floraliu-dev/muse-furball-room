// loop.js -- part of Muse Furball Room (English template).
// Each install* function receives the shared context object (ctx)
// created in main.js; cross-module state lives on ctx so the modules
// can be read and edited independently. Installers run in the order
// main.js calls them, which matches the original single-file page.

// Initial state, the animation loop and the window.__room debug handle.
export function installLoop(ctx) {
/* ============ initial state ============ */
ctx.goActivity(ctx.scheduledActivity(),true);
document.addEventListener('visibilitychange',function(){
  if(!document.hidden)ctx.tickClock();
});
try{
  ctx.phaseParam=new URLSearchParams(location.search).get('phase');
  if(ctx.phaseParam)ctx.phaseOverride=ctx.phaseOf(
    ctx.phaseParam==='day'?12:ctx.phaseParam==='dusk'?18:ctx.phaseParam==='evening'?20.5:0);
}catch(e){}
/* after ?phase= is read, so the label is right from the start */
ctx.tickClock();setInterval(ctx.tickClock,5000);
setTimeout(function(){
  ctx.showBubble(ctx.activity==='sleep'?'Fast asleep, good night':ctx.greetLines[ctx.greetIdx%ctx.greetLines.length]);
  ctx.greetIdx++;
},1000);

/* ============ animation loop ============ */
ctx.start=performance.now(),ctx.prev=performance.now();
ctx.initPhase=ctx.phaseOverride||ctx.phaseOf(ctx.localNow().h,ctx.localNow().m);
ctx.cur={sun:ctx.initPhase.sun,hemi:ctx.initPhase.hemi,fill:ctx.initPhase.fill,
  lamp:ctx.lampOn()?Math.max(ctx.initPhase.lamp,0.8):0.04,bulb:ctx.initPhase.bulb,tv:0,lap:0,p:0,
  night:ctx.initPhase.night};
ctx.winColor=new ctx.THREE.Color(ctx.initPhase.win),ctx.winTarget=new ctx.THREE.Color(ctx.initPhase.win);
ctx.bgColor=new ctx.THREE.Color(ctx.initPhase.bg),ctx.bgTarget=new ctx.THREE.Color(ctx.initPhase.bg);
ctx.headWorld=new ctx.THREE.Vector3(),ctx.blinkT=0,ctx.frameCount=0;
ctx.lastPhaseAt=-1e9,ctx.lastPhaseOverride=undefined,ctx.cachedPhase=ctx.initPhase,ctx.cachedLamp=ctx.lampOn();
ctx.frameMsEMA=16,ctx.qualityTier=0,ctx.qualityCheckedAt=0;
ctx.applyQuality=function applyQuality(tier){
  /* sustained slow frames shed fur shells only (floor 10); the pixel
     ratio floor and shadow map stay put so the image never blurs */
  if(ctx.SOFTWARE_GL)return;
  ctx.qualityTier=Math.max(0,Math.min(2,tier));
  var furVisible=[20,14,10][ctx.qualityTier];
  ctx.furLayers.forEach(function(f,i){f.visible=i<furVisible;});
};
ctx.lastRenderAt=0;
ctx.frame=function frame(now){
  requestAnimationFrame(frame);
  if(ctx.SOFTWARE_GL&&now-ctx.lastRenderAt<180)return; /* ~5fps cap, software GL only */
  ctx.lastRenderAt=now;
  var rawDt=(now-ctx.prev)/1000;
  var dt=Math.min(0.25,rawDt);ctx.prev=now;
  ctx.frameCount++;
  if(ctx.routeStart){ctx.routeStart.frames++;ctx.routeStart.sim+=Math.min(0.25,rawDt);}
  /* watch sustained frame time; step quality down instead of stalling */
  if(ctx.frameCount>20&&rawDt<1){
    ctx.frameMsEMA=ctx.frameMsEMA*0.85+rawDt*1000*0.15;
    if(now-ctx.qualityCheckedAt>2500){
      ctx.qualityCheckedAt=now;
      if(ctx.frameMsEMA>50&&ctx.qualityTier<2)ctx.applyQuality(ctx.qualityTier+1);
      else if(ctx.frameMsEMA<19&&ctx.qualityTier>0)ctx.applyQuality(ctx.qualityTier-1);
    }
  }
  var t=(now-ctx.start)/1000;

  /* --- movement state machine --- */
  var walking=false,speedF=0,settleLiftY=0;
  if(ctx.mode==='walk'&&ctx.walkCurve){
    walking=true;
    var vMax=ctx.WALK_VMAX;
    var remain=dt;
    while(remain>0&&ctx.walkCurve){
      var step=Math.min(0.05,remain);remain-=step;
      /* speed profile: ease out of rest, slow into the stop */
      var edge=Math.min(ctx.walkS,ctx.walkLen-ctx.walkS);
      var vTarget=vMax*Math.max(0.25,Math.min(1,edge/0.55));
      ctx.walkSpeed+=(vTarget-ctx.walkSpeed)*Math.min(1,step*5.4);
      ctx.walkS+=ctx.walkSpeed*step;
      /* gait phase from distance travelled: feet match ground speed */
      ctx.gaitPhase+=ctx.walkSpeed*step/(ctx.WALK_VMAX*ctx.WALK_T)*Math.PI*2;
      var stepIdx=Math.floor(ctx.gaitPhase/Math.PI);
      if(stepIdx!==ctx.lastStepIdx){ctx.lastStepIdx=stepIdx;if(!ctx.reduced)ctx.AudioEngine.footstep();}
      var u=Math.min(1,ctx.walkS/ctx.walkLen);
      var p=ctx.walkCurve.getPointAt(u);
      ctx.mao.position.x=p.x;ctx.mao.position.z=p.z;ctx.groundY=Math.max(0,p.y);
      if(ctx.routeStart){
        var cl=ctx.clearanceAt(p.x,p.z,p.y);
        if(cl<ctx.routeStart.minClear)ctx.routeStart.minClear=cl;
      }
      var ahead=ctx.walkCurve.getPointAt(Math.min(1,(ctx.walkS+0.3)/ctx.walkLen));
      if(Math.hypot(ahead.x-p.x,ahead.z-p.z)>0.01){
        /* turn toward the path tangent along the shortest arc, capped
           at ~3.6 rad/s (scaled with the 1.5x walk speed), blended
           while she is already moving: no rotate-in-place first, no
           full-circle spin at the goal */
        var wantH=Math.atan2(ahead.x-p.x,ahead.z-p.z);
        /* over the final stretch, start turning toward the sitting /
           standing heading while still moving, so arrival needs only
           a small settle turn (skipped when it would mean turning
           her back to the path, e.g. climbing into bed) */
        var remainD=ctx.walkLen-ctx.walkS;
        if(ctx.walkFinalHeading!==null&&remainD<0.9&&
           Math.abs(ctx.normAng(ctx.walkFinalHeading-wantH))<1.9){
          var preK=ctx.sstep(0.9,0.15,remainD)*0.8;
          wantH=ctx.angLerp(wantH,ctx.walkFinalHeading,preK);
        }
        var dhWant=ctx.normAng(wantH-ctx.heading);
        var dhStep=Math.max(-3.6*step,Math.min(3.6*step,
          dhWant*(1-Math.exp(-step/(0.32/1.5)))));
        var nh=ctx.normAng(ctx.heading+dhStep);
        if(ctx.routeStart){
          var dh=(nh-ctx.heading)%(Math.PI*2);
          if(dh>Math.PI)dh-=Math.PI*2;if(dh<-Math.PI)dh+=Math.PI*2;
          ctx.routeStart.turn+=Math.abs(dh);
        }
        ctx.heading=nh;
      }
      if(ctx.walkS>=ctx.walkLen-0.001){ctx.walkCurve=null;ctx.finishWalk();}
    }
    speedF=Math.min(1,ctx.walkSpeed/vMax);
  }else if((ctx.mode==='settleOut'||ctx.mode==='settleIn')&&ctx.settle){
    ctx.settle.t+=dt/ctx.settle.dur;
    var sk=ctx.ease(Math.min(1,ctx.settle.t));
    ctx.mao.position.lerpVectors(ctx.settle.fromPos,ctx.settle.toPos,sk);
    ctx.groundY=ctx.settle.fromY+(ctx.settle.toY-ctx.settle.fromY)*sk;
    /* hop arc onto sofa/chair/bed instead of sliding through them */
    settleLiftY=Math.sin(sk*Math.PI)*(ctx.settle.lift||0);
    ctx.heading=ctx.angLerp(ctx.settle.fromHeading,ctx.settle.toHeading,sk);
    for(var pk in ctx.settle.toPose)
      ctx.poseCur[pk]=ctx.settle.fromPose[pk]+(ctx.settle.toPose[pk]-ctx.settle.fromPose[pk])*sk;
    if(ctx.settle.t>=1){var nx=ctx.settle.next;ctx.settle=null;nx();}
  }
  ctx.mao.rotation.y=ctx.heading;
  /* while walking the pose always relaxes back to stand: leaving a
     standing activity (cooking, spoon arm raised) has no settle-out
     hop, so without this the cooking arm pose would stick through
     the whole walk and into the next activity */
  if(ctx.mode==='walk'){
    var pk=Math.min(1,dt*3.5);
    for(var kk in ctx.POSES.stand)
      ctx.poseCur[kk]+=(ctx.POSES.stand[kk]-ctx.poseCur[kk])*pk;
  }
  /* --- 3D doll: pose + gait/idle offsets on the six bones --- */
  var jump=0;
  if(ctx.jumpStart>0){
    var jt=(now-ctx.jumpStart)/650;
    if(jt>=1)ctx.jumpStart=-1;else jump=Math.sin(jt*Math.PI)*0.34;
  }
  ctx.mao.position.y=ctx.groundY+ctx.poseCur.rootY+jump+settleLiftY;
  var bookTarget=(ctx.holdingBook||(ctx.activity==='read'&&ctx.mode==='idle')||
    (ctx.targetAct==='read'&&ctx.mode==='settleIn'))?1:0;
  ctx.bookK+=(bookTarget-ctx.bookK)*Math.min(1,dt*5);
  if(ctx.bookGroup){
    ctx.bookGroup.visible=ctx.bookK>0.02;
    ctx.bookGroup.scale.setScalar(Math.max(0.001,ctx.bookK));
  }
  var spoonTarget=((ctx.activity==='cook'&&ctx.mode==='idle')||
    (ctx.targetAct==='cook'&&ctx.mode==='settleIn'))?1:0;
  ctx.spoonK+=(spoonTarget-ctx.spoonK)*Math.min(1,dt*5);
  if(ctx.spoonGroup){
    ctx.spoonGroup.visible=ctx.spoonK>0.02;
    if(ctx.spoonGroup.visible&&ctx.bones){
      var stirA=ctx.reduced?0.6:t*1.7;
      /* bowl stays in the soup, circling slowly */
      ctx.spoonGroup.position.copy(ctx.at('kitchen',-5.12+0.055*Math.cos(stirA),1.16,
        2.55+0.055*Math.sin(stirA)));
      /* palm anchor inside her raised camera-side hand */
      var paw=new ctx.THREE.Vector3(0.08,-0.27,0);
      ctx.bones.armL.localToWorld(paw);
      var toPaw=paw.clone().sub(ctx.spoonGroup.position);
      var gripDist=toPaw.length();
      ctx.spoonGroup.quaternion.setFromUnitVectors(
        new ctx.THREE.Vector3(0,1,0),toPaw.normalize());
      ctx.spoonGroup.scale.setScalar(Math.max(0.001,ctx.spoonK));
      /* handle end lands exactly in her palm as she stirs */
      if(ctx.spoonHandle){
        ctx.spoonHandle.scale.y=gripDist/0.68;
        ctx.spoonHandle.position.y=gripDist/2;
      }
      var faceP=new ctx.THREE.Vector3(0,0.09,0.25);
      ctx.bones.head.localToWorld(faceP);
      ctx.spoonInfo={gripDist:Math.round(gripDist*100)/100,
        pawFaceDist:Math.round(paw.distanceTo(faceP)*100)/100,
        pawY:Math.round(paw.y*100)/100,heading:Math.round(ctx.heading*100)/100};
    }
  }
  var sleepTarget=((ctx.activity==='sleep'&&ctx.mode==='idle')||
    (ctx.targetAct==='sleep'&&ctx.mode==='settleIn'&&ctx.sleepStage>=2))?1:0;
  ctx.sleepK+=(sleepTarget-ctx.sleepK)*Math.min(1,dt*2.6);
  if(ctx.eyelids){
    ctx.eyelids.visible=ctx.sleepK>0.05;
    ctx.eyelids.userData.mats.forEach(function(m){m.opacity=Math.min(1,ctx.sleepK*1.8);});
  }
  /* contact blob under her: on the cushion or mattress when seated or
     lying down, at her feet when standing (floor or step stool) */
  var restK=ctx.clamp01(Math.max(-ctx.poseCur.legLRX,-ctx.poseCur.bodyRX));
  var seatK=ctx.clamp01(ctx.poseCur.rootY/0.36)*restK;
  ctx.maoShadow.position.set(ctx.mao.position.x,
    ctx.groundY+0.045+seatK*0.575+(1-restK)*ctx.poseCur.rootY,ctx.mao.position.z+seatK*0.05);
  ctx.maoShadow.scale.set(1.6-seatK*0.1,1.15-seatK*0.15,1);
  ctx.maoShadow.material.opacity=(0.3-seatK*0.08)*(1-jump*0.7);
  if(ctx.bones){
    var p=ctx.poseCur,cyc=ctx.gaitPhase/(Math.PI*2);
    var amp=(walking&&!ctx.reduced)?(0.35+0.65*speedF):0;
    var idleK=(ctx.mode==='idle'&&!ctx.reduced)?1:0;
    var br=idleK*Math.sin(t*1.96); /* ~3.2s breathing, as the sample idle */
    var greetK=(now<ctx.greetUntil&&!ctx.reduced)?Math.sin(t*13)*0.05:0;
    var readK=(ctx.activity==='read'&&ctx.mode==='idle'&&!ctx.reduced)?1:0;
    /* walk sway kept small (lower body must not swing like a pendulum):
       hip roll 0.05->0.018 rad, hip yaw 0.05->0.015, side shift
       0.012->0.006, bob 0.009+0.009->0.005+0.005 model units; the
       weight shift stays, phased with the stance foot, head steady */
    ctx.bones.body.rotation.set(
      p.bodyRX+0.02*amp+idleK*0.012*br,
      p.bodyRY+amp*0.015*Math.sin(ctx.gaitPhase),
      p.bodyRZ+amp*0.016*Math.sin(ctx.gaitPhase)+idleK*0.008*Math.sin(t*1.96+1.57)+greetK);
    ctx.bones.body.position.set(
      ctx.BONE_POS.body[0]+p.bodyPX+amp*0.006*Math.sin(ctx.gaitPhase),
      ctx.BONE_POS.body[1]+p.bodyPY+amp*(0.002+0.008*(0.5-0.5*Math.cos(2*ctx.gaitPhase)))
        +idleK*0.007*br+readK*0.004*Math.sin(t*1.8),
      ctx.BONE_POS.body[2]+p.bodyPZ);
    var dipK=0;
    if(ctx.headDipStart>0){
      var dipT=(now-ctx.headDipStart)/900;
      if(dipT>=1)ctx.headDipStart=-1;else dipK=Math.sin(dipT*Math.PI)*0.13;
    }
    /* cooking close-up only: she glances a little toward the
       side-front camera so an eye and her blush clear her fringe;
       her body still faces the pot and the panorama pose is
       unchanged */
    ctx.cookFaceK+=((ctx.camCookFocus?1:0)-ctx.cookFaceK)*Math.min(1,dt*2.5);
    ctx.bones.head.rotation.set(
      p.headRX+dipK-ctx.cookFaceK*0.16+amp*0.01*Math.sin(2*ctx.gaitPhase)+idleK*0.02*Math.sin(t*1.96+0.75)
        +readK*0.035*Math.sin(t*0.9),
      p.headRY+ctx.cookFaceK*0.42*ctx.COOK_SIDE-amp*0.01*Math.sin(ctx.gaitPhase)+idleK*0.05*Math.sin(t*0.98),
      p.headRZ-amp*0.012*Math.sin(ctx.gaitPhase)+idleK*0.015*Math.sin(t*1.96+1.88));
    var cookK=(ctx.activity==='cook'&&ctx.mode==='idle'&&!ctx.reduced)?1:0;
    var workK=(ctx.activity==='work'&&ctx.mode==='idle'&&!ctx.reduced)?1:0;
    ctx.bones.armL.rotation.set(
      p.armLRX+amp*0.12*ctx.tri(cyc+0.5)+idleK*0.035*Math.sin(t*1.96+0.63)
        +cookK*0.13*Math.sin(t*1.7)+workK*0.06*Math.sin(t*9),
      0,p.armLRZ+amp*0.03*Math.sin(ctx.gaitPhase)+idleK*0.02*Math.sin(t*1.96)
        -cookK*0.1*Math.cos(t*1.7));
    ctx.bones.armR.rotation.set(
      p.armRRX+amp*0.12*ctx.tri(cyc)+idleK*0.035*Math.sin(t*1.96+3.77)
        +workK*0.06*Math.sin(t*9+Math.PI),
      0,p.armRRZ-amp*0.03*Math.sin(ctx.gaitPhase)-idleK*0.02*Math.sin(t*1.96+3.14));
    ctx.bones.legL.rotation.set(p.legLRX+amp*ctx.LEG_A*ctx.tri(cyc),0,p.legLRZ);
    ctx.bones.legR.rotation.set(p.legRRX+amp*ctx.LEG_A*ctx.tri(cyc+0.5),0,p.legRRZ);
    var liftL=amp*0.016*Math.pow(Math.max(0,-Math.cos(ctx.gaitPhase)),1.5);
    var liftR=amp*0.016*Math.pow(Math.max(0,-Math.cos(ctx.gaitPhase+Math.PI)),1.5);
    var rl=ctx.boneRel('legL'),rr=ctx.boneRel('legR');
    ctx.bones.legL.position.set(rl[0],rl[1]+liftL,rl[2]);
    ctx.bones.legR.position.set(rr[0],rr[1]+liftR,rr[2]);
  }
  if(ctx.bones)ctx.animateExtra(dt,t);
  /* blanket recomputed from her current body every frame */
  ctx.updateBlanket(dt);
  /* autonomous wander: idle at home -> toddle to a clear spot, pause,
     toddle on; the schedule still brings her to the sofa to read */
  if(ctx.autoMode&&!ctx.manualAct&&ctx.mode==='idle'&&ctx.activity==='home'&&
     ctx.maoLoaded&&now>ctx.nextWanderAt&&ctx.scheduledActivity()==='home'){
    var opts=ctx.WANDER.filter(function(w){
      return Math.hypot(w[0]-ctx.mao.position.x,w[1]-ctx.mao.position.z)>1.3||Math.abs((w[2]||0)-ctx.groundY)>1;});
    if(opts.length)ctx.walkToPoint(opts[(Math.random()*opts.length)|0]);
  }

  /* --- lighting phase + weather (recomputed once a second) --- */
  if(now-ctx.lastPhaseAt>1000||ctx.phaseOverride!==ctx.lastPhaseOverride){
    ctx.lastPhaseAt=now;ctx.lastPhaseOverride=ctx.phaseOverride;
    ctx.cachedPhase=ctx.phaseOverride||ctx.phaseOf(ctx.localNow().h,ctx.localNow().m);
    ctx.cachedLamp=ctx.lampOn();
  }
  var ph2=ctx.cachedPhase;
  var target={sun:ph2.sun,hemi:ph2.hemi,fill:ph2.fill,
    lamp:ctx.cachedLamp?Math.max(ph2.lamp,0.8):0.04,bulb:ctx.cachedLamp?ph2.bulb:0.12,
    tv:(ctx.activity==='tv'&&ctx.mode==='idle')?1:0,
    lap:(ctx.activity==='work'&&ctx.mode==='idle')?1:0,
    night:ph2.night,
    p:(ctx.weather==='sunny'||ctx.weather==='cloudy')?0:0.85};
  var lk=Math.min(1,dt*2.2);
  for(var key in target)ctx.cur[key]+=(target[key]-ctx.cur[key])*lk;
  ctx.sun.intensity=ctx.cur.sun*(ctx.weather==='rain'?0.55:ctx.weather==='cloudy'?0.72:ctx.weather==='snow'?0.8:1);
  ctx.hemi.intensity=ctx.cur.hemi;ctx.fill.intensity=ctx.cur.fill;ctx.backFill.intensity=ctx.cur.fill*0.6;
  ctx.winTarget.setHex(ph2.win);
  if(ctx.weather==='rain')ctx.winTarget.multiplyScalar(0.72);
  if(ctx.weather==='cloudy')ctx.winTarget.multiplyScalar(0.86);
  ctx.winColor.lerp(ctx.winTarget,lk);ctx.winDayMat.color.copy(ctx.winColor);
  /* night view crossfades in; it is never darkened by a tint, so the
     101 and city lights stay clearly visible after dark */
  ctx.winNightMat.opacity=ctx.cur.night*(ctx.weather==='rain'?0.85:1);
  ctx.bgTarget.setHex(ph2.bg);ctx.bgColor.lerp(ctx.bgTarget,lk);ctx.scene.background.copy(ctx.bgColor);
  ctx.floorLampLight.intensity=ctx.cur.lamp*16;
  ctx.deskLampLight.intensity=0.6+ctx.cur.lamp*6; /* left side always a bit lit */
  ctx.nightLampLight.intensity=ctx.cur.lamp*10;
  ctx.bulbMat.emissiveIntensity=ctx.cur.bulb;
  ctx.tvScreenMat.emissiveIntensity=0.04+ctx.cur.tv*(1.15+(ctx.reduced?0:Math.sin(t*7)*0.08));
  ctx.tvLight.intensity=ctx.cur.tv*5; /* screen glow on Mao, fades out on leave */
  ctx.laptopScreenMat.emissiveIntensity=0.12+ctx.cur.lap*1.1;

  /* window weather particles (outside the glass) */
  ctx.pMat.opacity+=(target.p-ctx.pMat.opacity)*lk;
  ctx.pMat.color.setHex(ctx.weather==='rain'?0xcfe4f5:0xffffff);
  ctx.pMat.size=ctx.weather==='rain'?15:7;
  var wantMap=ctx.weather==='rain'?ctx.rainTex:ctx.glowTex;
  if(ctx.pMat.map!==wantMap){ctx.pMat.map=wantMap;ctx.pMat.needsUpdate=true;}
  if(ctx.pMat.opacity>0.02){
    for(var i=0;i<ctx.P_COUNT;i++){
      var s=ctx.pSeed[i];
      var v=(s.y+t*(ctx.weather==='rain'?0.5:0.09)*s.s)%1;
      var zz=-3.6+((s.z+(ctx.weather==='snow'?Math.sin(t*1.2+i)*0.008:0)+1)%1)*3.2;
      ctx.pPos[i*3]=-6.05;ctx.pPos[i*3+1]=3.25-v*2.3;ctx.pPos[i*3+2]=zz;
    }
    ctx.pGeo.attributes.position.needsUpdate=true;
  }
  /* steam */
  var steamAmt=(ctx.activity==='cook'&&ctx.mode==='idle')?0.62:0.05;
  ctx.steamSprites.forEach(function(sp){
    var p=(t*0.15+sp.userData.phase)%1;
    sp.position.copy(ctx.at('kitchen',-5.12+Math.sin(p*6+sp.userData.phase*9)*0.09,
      1.34+p*0.8,2.55+Math.cos(p*5)*0.05));
    var sc=0.2+p*0.5;sp.scale.set(sc,sc,1);
    sp.material.opacity=steamAmt*Math.sin(p*Math.PI);
  });
  /* Zzz */
  ctx.zzzSprites.forEach(function(zs){
    if(ctx.activity!=='sleep'||ctx.mode!=='idle'){zs.material.opacity=0;return;}
    var p=(t*0.2+zs.userData.phase)%1;
    zs.position.copy(ctx.at('bed',-0.1+p*0.35,1.5+p*0.6,-3.15+p*0.2));
    var sc=0.2+p*0.3;zs.scale.set(sc,sc,1);
    zs.material.opacity=0.9*Math.sin(p*Math.PI);
  });

  ctx.updateCamKey();
  /* page scroll: at panorama zoom a vertical swipe on the room
     scrolls the page as usual; once zoomed in (or in close-up)
     touches belong to the room and the page stays put */
  var wantTouch=(ctx.focusMode||ctx.camera.zoom>1.05)?'none':'pan-y';
  if(ctx.container.style.touchAction!==wantTouch)
    ctx.container.style.touchAction=wantTouch;
  if(ctx.camera.zoom>1.3)ctx.camWasZoomed=true;
  /* zoomed back out to the panorama: recentre smoothly */
  if(!ctx.camTween&&!ctx.focusMode&&!ctx.camGesturing&&ctx.camUserHold&&ctx.camWasZoomed&&
     ctx.camera.zoom<=1.05){
    ctx.controls.target.lerp(ctx.CAM_TARGET,Math.min(1,dt*5));
    if(ctx.controls.target.distanceTo(ctx.CAM_TARGET)<0.02){
      ctx.camUserHold=false;ctx.camWasZoomed=false;
    }
  }
  if(!ctx.camTween&&ctx.focusMode&&!ctx.camUserHold){
    if(ctx.camCookFocus)ctx.headWorld.copy(ctx.COOK_CAM_TARGET);
    else ctx.headWorld.set(ctx.mao.position.x,ctx.mao.position.y+1.05,ctx.mao.position.z);
    ctx.controls.target.lerp(ctx.headWorld,Math.min(1,dt*5));
    ctx.camera.zoom+=((ctx.camCookFocus?3.5:2.6)-ctx.camera.zoom)*Math.min(1,dt*5);
    ctx.camera.updateProjectionMatrix();
  }else if(!ctx.camTween&&!ctx.focusMode&&!ctx.camUserHold&&
      (ctx.camera.zoom!==1||ctx.controls.target.distanceTo(ctx.CAM_TARGET)>0.01)){
    ctx.controls.target.lerp(ctx.CAM_TARGET,Math.min(1,dt*5));
    ctx.camera.zoom+=(1-ctx.camera.zoom)*Math.min(1,dt*5);
    if(Math.abs(ctx.camera.zoom-1)<0.01)ctx.camera.zoom=1;
    ctx.camera.updateProjectionMatrix();
  }
  /* the cook side-front view sits past the panorama azimuth limit
     and below its polar limit (near eye height); restore both
     limits once back at a panorama angle */
  var az0=ctx.controls.getAzimuthalAngle();
  ctx.controls.minAzimuthAngle=(ctx.focusMode||ctx.camTween||az0<0.24)?-1.45:0.24;
  ctx.controls.maxAzimuthAngle=ctx.COOK_SIDE<0&&(ctx.focusMode||ctx.camTween||az0>1.33)?3.02:1.33;
  ctx.controls.maxPolarAngle=(ctx.camCookFocus||ctx.camTween||
    (ctx.camUserHold&&(az0<0.24||az0>1.33)))?1.42:1.24;
  if(!ctx.SOFTWARE_GL&&(ctx.frameCount%2===0||ctx.jumpStart>0||ctx.frameCount<8))ctx.renderer.shadowMap.needsUpdate=true;
  var zoomedPan=ctx.focusMode||ctx.camera.zoom>1.05;
  ctx.controls.touches.ONE=zoomedPan?ctx.THREE.TOUCH.PAN:ctx.THREE.TOUCH.ROTATE;
  ctx.controls.mouseButtons.LEFT=zoomedPan?ctx.THREE.MOUSE.PAN:ctx.THREE.MOUSE.ROTATE;
  ctx.controls.update();
  /* pan clamp: wide enough to reach all four room corners
     (kitchen corner, bed corner...), tight enough that the view
     centre can never slide off into blank space */
  var panDx=ctx.controls.target.x-Math.max(0.2-ctx.RW/2,Math.min(ctx.RW/2-0.2,ctx.controls.target.x));
  var panDy=ctx.controls.target.y-Math.max(0.1,Math.min(ctx.WH-0.5,ctx.controls.target.y));
  var panDz=ctx.controls.target.z-Math.max(0.1-ctx.RD/2,Math.min(ctx.RD/2,ctx.controls.target.z));
  if(panDx||panDy||panDz){
    ctx.controls.target.x-=panDx;ctx.controls.target.y-=panDy;ctx.controls.target.z-=panDz;
    ctx.camera.position.x-=panDx;ctx.camera.position.y-=panDy;ctx.camera.position.z-=panDz;
  }
  ctx.applyCamTween(dt); /* after OrbitControls so the glide is exact */
  /* left wall hidden only while the camera is on the kitchen side
     of it (cooking close-up and the glide in/out); the panorama
     and every other view keep the wall */
  var azNow=ctx.controls.getAzimuthalAngle(),near=ctx.focusMode||ctx.camTween||ctx.camUserHold;
  ctx.leftWallGroup.visible=!(near&&azNow<0.02);
  if(ctx.backWallGroup)ctx.backWallGroup.visible=!(near&&azNow>Math.PI/2-0.02);
  ctx.kitchenWall.visible=ctx.COOK_SIDE<0?!(near&&azNow>Math.PI/2-0.02):ctx.leftWallGroup.visible;
  ctx.renderer.render(ctx.scene,ctx.camera);
};
ctx.room.traverse(function(o){
  if(o.isMesh&&o.geometry){
    o.geometry.computeBoundingSphere();
    if(o.geometry.boundingSphere&&o.geometry.boundingSphere.radius<0.2)o.castShadow=false;
  }
});
try{
  ctx.glCtx=ctx.renderer.getContext();
  ctx.dbgExt=ctx.glCtx.getExtension('WEBGL_debug_renderer_info');
  ctx.rendererName=ctx.dbgExt?ctx.glCtx.getParameter(ctx.dbgExt.UNMASKED_RENDERER_WEBGL):'';
  /* quality is judged by sustained frame time on the actual device only */
}catch(e){}
requestAnimationFrame(ctx.frame);

window.__room={
  style:function(){return ctx.style;},
  warnings:function(){return ctx.navWarnings;},
  actions:function(){return ctx.extraActs.map(function(n){return {name:n,label:ctx.ACT[n].label,pos:ctx.ACT[n].pos};});},
  activity:function(){return ctx.targetAct||ctx.activity;},
  mode:function(){return ctx.mode;},
  pos:function(){return {x:ctx.mao.position.x,z:ctx.mao.position.z,y:ctx.groundY,heading:ctx.heading};},
  plan:function(){return ctx.plan;},
  go:function(name){ctx.manualGo(name);},
  goInstant:function(name){ctx.autoMode=false;ctx.manualAct=name;ctx.goActivity(name,true);},
  manual:function(){return ctx.manualAct;},
  setPhase:function(name){
    ctx.phaseOverride=name?ctx.phaseOf(name==='day'?12:name==='dusk'?18:name==='evening'?20.5:0):null;
  },
  setWeather:function(w){ctx.weather=w;ctx.weatherSource='manual';ctx.syncWeatherBtn();},
  auto:function(){return ctx.autoMode;},
  weather:function(){return {cond:ctx.weather,source:ctx.weatherSource};},
  audio:function(){return ctx.AudioEngine.state();},
  roomMusic:function(on){var r=ctx.AudioEngine.setMusic(on);ctx.syncSoundLabels();return r;},
  camera:function(){return {az:ctx.controls.getAzimuthalAngle(),pol:ctx.controls.getPolarAngle(),zoom:ctx.camera.zoom,focus:ctx.focusMode,cookFocus:ctx.camCookFocus,tween:!!ctx.camTween,leftWallVisible:ctx.leftWallGroup.visible,
    target:{x:Math.round(ctx.controls.target.x*100)/100,
      y:Math.round(ctx.controls.target.y*100)/100,
      z:Math.round(ctx.controls.target.z*100)/100},
    panEnabled:ctx.controls.enablePan,
    oneTouchRotate:ctx.controls.touches.ONE===ctx.THREE.TOUCH.ROTATE,
    oneTouchPan:ctx.controls.touches.ONE===ctx.THREE.TOUCH.PAN,
    leftMousePan:ctx.controls.mouseButtons.LEFT===ctx.THREE.MOUSE.PAN,
    twoTouchDollyPan:ctx.controls.touches.TWO===ctx.THREE.TOUCH.DOLLY_PAN};},
  blanket:function(){return ctx.blanketInfo;},
  state:function(){return {activity:ctx.activity,target:ctx.targetAct,pending:ctx.pendingAct,mode:ctx.mode,
    loaded:ctx.maoLoaded,bookK:Math.round(ctx.bookK*100)/100,rootY:ctx.poseCur.rootY,
    blanketFlat:Math.round(ctx.blanketFlat*100)/100,sleepK:Math.round(ctx.sleepK*100)/100,spoon:ctx.spoonInfo,blanket:ctx.blanketInfo,
    x:ctx.mao.position.x,z:ctx.mao.position.z,heading:ctx.heading,node:ctx.curNode,
    walkLen:Math.round(ctx.walkLen*100)/100,walkS:Math.round(ctx.walkS*100)/100};},
  routeLog:function(){return ctx.routeLog;},
  loaded:function(){return ctx.maoLoaded;},
  furVisible:function(){return ctx.furLayers.filter(function(f){return f.visible;}).length;},
  scale:function(){return ctx.MAO_S;},
  seat:function(){return {seatTopY:0.60,cushionDepth:0.92,innerArmWidth:2.52,
    armTopY:0.89,backTopY:1.17,bedTopY:0.68,bedW:1.85,bedL:3.15,
    maoH:Math.round(0.982*ctx.MAO_S*100)/100,maoW:Math.round(0.855*ctx.MAO_S*100)/100,
    maoD:Math.round(0.597*ctx.MAO_S*100)/100,seatPos:ctx.ACT.read.pos,rootY:ctx.poseCur.rootY};},
  perf:function(){return {calls:ctx.renderer.info.render.calls,
    triangles:ctx.renderer.info.render.triangles,frames:ctx.frameCount,
    frameMs:Math.round(ctx.frameMsEMA*10)/10,
    fps:Math.round(1000/Math.max(1,ctx.frameMsEMA)),
    qualityTier:ctx.qualityTier,pixelRatio:ctx.renderer.getPixelRatio()};},
  routes:function(){
    var out={};
    Object.keys(ctx.ACT).forEach(function(a){
      out[a]={};
      Object.keys(ctx.ACT).forEach(function(b){
        if(a===b)return;
        var pts=ctx.findPath(ctx.ENTRY[a],ctx.ENTRY[b]),len=0;
        for(var i=1;i<pts.length;i++)
          len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
        var straight=Math.hypot(ctx.ENTRY[b][0]-ctx.ENTRY[a][0],ctx.ENTRY[b][1]-ctx.ENTRY[a][1]);
        var turn=0;
        for(var j=2;j<pts.length;j++){
          var v1x=pts[j-1][0]-pts[j-2][0],v1z=pts[j-1][1]-pts[j-2][1];
          var v2x=pts[j][0]-pts[j-1][0],v2z=pts[j][1]-pts[j-1][1];
          if(Math.hypot(v1x,v1z)>0.01&&Math.hypot(v2x,v2z)>0.01)
            turn+=Math.abs(Math.atan2(v1x*v2z-v1z*v2x,v1x*v2x+v1z*v2z));
        }
        out[a][b]={pts:pts,len:Math.round(len*100)/100,
          straight:Math.round(straight*100)/100,
          turnDeg:Math.round(turn*180/Math.PI),
          ratio:straight>0.01?Math.round(len/straight*100)/100:1};
      });
    });
    return out;
  }
};
}

