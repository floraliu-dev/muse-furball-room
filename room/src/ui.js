// ui.js -- part of Muse Furball Room (English template).
// Each install* function receives the shared context object (ctx)
// created in main.js; cross-module state lives on ctx so the modules
// can be read and edited independently. Installers run in the order
// main.js calls them, which matches the original single-file page.

// Camera focus/pan gestures, buttons and furniture tapping.
export function installUi(ctx) {
ctx.camHeadTarget=function camHeadTarget(){
  return new ctx.THREE.Vector3(ctx.mao.position.x,ctx.mao.position.y+1.05,ctx.mao.position.z);
};
ctx.startCamTween=function startCamTween(toAz,toPol,toTarget,toTargetFn,toZoom,dur){
  ctx.camTween={t:0,dur:dur||1.4,
    fromAz:ctx.controls.getAzimuthalAngle(),
    toAz:(toAz===null||toAz===undefined)?ctx.controls.getAzimuthalAngle():toAz,
    fromPol:ctx.controls.getPolarAngle(),
    toPol:(toPol===null||toPol===undefined)?ctx.controls.getPolarAngle():toPol,
    fromTarget:ctx.controls.target.clone(),
    toTarget:toTarget?toTarget.clone():null,toTargetFn:toTargetFn||null,
    fromZoom:ctx.camera.zoom,toZoom:toZoom,
    r:Math.max(6,ctx.camera.position.distanceTo(ctx.controls.target))};
  ctx.camUserHold=false;
};
/* camera mode follows focus + activity: pano / head close-up / cook
   side close-up. A mode change starts one smooth glide; orbiting by
   hand cancels the glide and is never fought afterwards. */
ctx.updateCamKey=function updateCamKey(){
  ctx.camCookFocus=!!(ctx.focusMode&&ctx.activity==='cook'&&ctx.mode==='idle');
  var key=!ctx.focusMode?'pano':(ctx.camCookFocus?'cook':'head');
  /* a user pan in close-up stops the follow (camUserHold) and is
     never pulled back -- until the activity changes, when the
     camera glides to follow her again */
  var actChanged=ctx.focusMode&&ctx.mode==='idle'&&ctx.camFollowAct!==null&&
    ctx.activity!==ctx.camFollowAct;
  if(key===ctx.camKey&&!actChanged)return;
  ctx.camKey=key;
  ctx.camFollowAct=ctx.focusMode?ctx.activity:null;
  if(key==='cook')
    ctx.startCamTween(ctx.COOK_CAM_AZ,ctx.COOK_CAM_POL,ctx.COOK_CAM_TARGET,null,3.5,1.5);
  else if(key==='head'){
    /* from in front and to one side, so that her face and hands show;
       of the two sides the one nearer to where the viewer already is */
    var az=ctx.focusReturnAz;
    if(ctx.mode==='idle'&&ctx.activity!=='sleep'){
      var a=ctx.heading+0.85,b=ctx.heading-0.85;
      az=Math.abs(ctx.normAng(a-az))<Math.abs(ctx.normAng(b-az))?a:b;
    }
    ctx.startCamTween(az,ctx.focusReturnPol,null,ctx.camHeadTarget,2.6,1.3);
  }
  else
    ctx.startCamTween(ctx.focusReturnAz,ctx.focusReturnPol,ctx.CAM_TARGET,null,1,1.4);
};
ctx.applyCamTween=function applyCamTween(dt){
  if(!ctx.camTween)return;
  ctx.camTween.t+=dt/ctx.camTween.dur;
  var k=ctx.ease(Math.min(1,ctx.camTween.t));
  var az=ctx.angLerp(ctx.camTween.fromAz,ctx.camTween.toAz,k);
  var pol=ctx.camTween.fromPol+(ctx.camTween.toPol-ctx.camTween.fromPol)*k;
  var toT=ctx.camTween.toTargetFn?ctx.camTween.toTargetFn():ctx.camTween.toTarget;
  ctx.controls.target.lerpVectors(ctx.camTween.fromTarget,toT,k);
  var sp=Math.sin(pol);
  ctx.camera.position.set(
    ctx.controls.target.x+ctx.camTween.r*sp*Math.sin(az),
    ctx.controls.target.y+ctx.camTween.r*Math.cos(pol),
    ctx.controls.target.z+ctx.camTween.r*sp*Math.cos(az));
  ctx.camera.zoom=ctx.camTween.fromZoom+(ctx.camTween.toZoom-ctx.camTween.fromZoom)*k;
  ctx.camera.updateProjectionMatrix();
  ctx.camera.lookAt(ctx.controls.target);
  if(ctx.camTween.t>=1)ctx.camTween=null;
};
ctx.controls.addEventListener('start',function(){
  ctx.camTween=null;ctx.camUserHold=true;ctx.camGesturing=true; /* user grabbed the camera */
});
ctx.controls.addEventListener('end',function(){ctx.camGesturing=false;});
/* trackpad: pinch arrives as ctrl+wheel and zooms; once zoomed,
   plain two-finger scroll pans instead of zooming further. A
   plain mouse wheel at panorama zoom still zooms (OrbitControls).
   Capture on the container so OrbitControls never sees the pan. */
ctx.container.addEventListener('wheel',function(e){
  if(e.ctrlKey){
    e.preventDefault();e.stopPropagation();
    ctx.camTween=null;ctx.camUserHold=true;
    ctx.camera.zoom=Math.max(ctx.controls.minZoom,Math.min(ctx.controls.maxZoom,
      ctx.camera.zoom*Math.exp(-e.deltaY*0.01)));
    ctx.camera.updateProjectionMatrix();
  }else if(ctx.camera.zoom>1.05){
    e.preventDefault();e.stopPropagation();
    ctx.camTween=null;ctx.camUserHold=true;
    var k=(ctx.camera.top-ctx.camera.bottom)/ctx.camera.zoom/
      Math.max(1,ctx.container.clientHeight);
    var right=new ctx.THREE.Vector3().setFromMatrixColumn(ctx.camera.matrix,0);
    var up=new ctx.THREE.Vector3().setFromMatrixColumn(ctx.camera.matrix,1);
    var move=right.multiplyScalar(e.deltaX*k)
      .add(up.multiplyScalar(-e.deltaY*k));
    ctx.controls.target.add(move);ctx.camera.position.add(move);
  }
},{capture:true,passive:false});
/* two fingers on the room are a pinch/pan, never a page zoom,
   even at panorama zoom where one vertical finger may scroll */
ctx.container.addEventListener('touchstart',function(e){
  if(e.touches.length>=2)e.preventDefault();
},{passive:false});
document.getElementById('btnFocus').addEventListener('click',function(){
  ctx.AudioEngine.unlock();
  ctx.focusReturnAz=ctx.controls.getAzimuthalAngle();
  ctx.focusReturnPol=Math.min(ctx.controls.getPolarAngle(),1.2);
  /* pressed again: back to her, wherever the view had been moved to */
  ctx.focusMode=true;ctx.camUserHold=false;ctx.camKey='';ctx.markFocus();
});
/* The close-up is not a switch. It ends by itself as soon as somebody zooms
   out by hand (the view stays just as they leave it) or resets the view. */
ctx.markFocus=function markFocus(){
  document.getElementById('btnFocus').classList.toggle('on',ctx.focusMode);
};
ctx.leaveFocus=function leaveFocus(){
  ctx.focusMode=false;ctx.camCookFocus=false;ctx.camKey='pano';ctx.camFollowAct=null;
  ctx.camTween=null;ctx.camUserHold=true;ctx.camWasZoomed=true;ctx.markFocus();
};
ctx.watchZoomOut=function watchZoomOut(){
  if(ctx.focusMode&&ctx.camUserHold&&!ctx.camTween&&
     ctx.camera.zoom<(ctx.camCookFocus?3.5:2.6)*0.88)ctx.leaveFocus();
};
/* any touch of the page means somebody is here: her own plans wait a little */
['pointerdown','wheel','keydown','touchmove'].forEach(function(n){
  window.addEventListener(n,ctx.stillHere,{capture:true,passive:true});
});
/* the turn buttons: an eighth of a full turn each, at any zoom, around
   whatever is in the middle of the view */
[['btnTurnL',-1],['btnTurnR',1]].forEach(function(b){
  document.getElementById(b[0]).addEventListener('click',function(){
    ctx.AudioEngine.unlock();
    var from=ctx.camTween?ctx.camTween.toAz:ctx.controls.getAzimuthalAngle();
    var to=(Math.round(from/(Math.PI/4))+b[1])*Math.PI/4;
    var target=ctx.focusMode&&!ctx.camUserHold?ctx.camHeadTarget:null;
    ctx.startCamTween(to,Math.min(ctx.controls.getPolarAngle(),1.2),
      ctx.camTween&&ctx.camTween.toTarget||ctx.controls.target,target,ctx.camTween?ctx.camTween.toZoom:ctx.camera.zoom,0.7);
    ctx.camUserHold=true; /* the view stays where it was turned to */
    if(ctx.focusMode)ctx.focusReturnAz=ctx.normAng(to);
  });
});
ctx.weatherNames={sunny:'Sunny',cloudy:'Cloudy',rain:'Rain',snow:'Snow'};
ctx.syncWeatherBtn=function syncWeatherBtn(){};
ctx.syncWeatherBtn();
/* No host linkage: this template runs fully offline and never
   connects to any external service. */
document.getElementById('btnView').addEventListener('click',function(){
  ctx.AudioEngine.unlock();ctx.focusMode=false;
  ctx.markFocus();
  ctx.focusReturnAz=ctx.PANO_AZ;ctx.focusReturnPol=ctx.PANO_POL;
  ctx.camKey='pano';ctx.camFollowAct=null;
  ctx.startCamTween(ctx.PANO_AZ,ctx.PANO_POL,ctx.CAM_TARGET,null,ctx.fitZoom,1.2);
  ctx.showBubble('View reset');
});

/* tap furniture (small pointer movement, OrbitControls handles drag) */
ctx.ray=new ctx.THREE.Raycaster(),ctx.ndc=new ctx.THREE.Vector2();
ctx.tapTargets=[ctx.sofaGroup,ctx.deskGroup,ctx.chairGroup,ctx.kitchenGroup,ctx.bedGroup,ctx.tvGroup,ctx.mao]
  .concat(Object.values(ctx.propSpots).filter(function(p){return p.group.userData.act;}).map(function(p){return p.group;}));
ctx.downX=0,ctx.downY=0;
ctx.renderer.domElement.addEventListener('pointerdown',function(e){
  ctx.downX=e.clientX;ctx.downY=e.clientY;ctx.AudioEngine.unlock();
});
ctx.renderer.domElement.addEventListener('pointerup',function(e){
  if(Math.hypot(e.clientX-ctx.downX,e.clientY-ctx.downY)>7)return;
  var r=ctx.renderer.domElement.getBoundingClientRect();
  ctx.ndc.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);
  ctx.ray.setFromCamera(ctx.ndc,ctx.camera);
  var hits=ctx.ray.intersectObjects(ctx.tapTargets,true);
  if(!hits.length)return;
  var obj=hits[0].object,act=null;
  while(obj){if(obj===ctx.mao){act='__mao';break;}
    if(obj.userData&&obj.userData.act){act=obj.userData.act;break;}obj=obj.parent;}
  if(act==='__mao')ctx.greet();
  else if(act&&ctx.ACT[act]){ctx.manualGo(act);}
});


/* ============ activity buttons in even rows: 8 = 4 + 4, 9 = 5 + 4, 6 = 3 + 3 ============ */
var bar=document.getElementById('activityBar');
ctx.evenRows=function evenRows(){
  var list=bar&&bar.querySelectorAll?Array.prototype.slice.call(bar.querySelectorAll('.ctl')):[];
  if(!list.length||!bar.clientWidth)return;
  list.forEach(function(b){b.style.width='';});
  bar.style.paddingLeft=bar.style.paddingRight='0px';
  var gap=parseFloat(getComputedStyle(bar).columnGap)||0;
  var w=Math.ceil(Math.max.apply(null,list.map(function(b){return b.getBoundingClientRect().width;})));
  var fit=Math.max(1,Math.min(5,Math.floor((bar.clientWidth+gap)/(w+gap))));
  var perRow=Math.ceil(list.length/Math.ceil(list.length/fit));
  var side=Math.max(0,(bar.clientWidth-perRow*w-(perRow-1)*gap)/2-1);
  list.forEach(function(b){b.style.width=w+'px';});
  bar.style.paddingLeft=bar.style.paddingRight=side+'px';
};
window.addEventListener('resize',ctx.evenRows);ctx.evenRows();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(ctx.evenRows);
}

