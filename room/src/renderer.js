// renderer.js -- part of Muse Furball Room (English template).
// Each install* function receives the shared context object (ctx)
// created in main.js; cross-module state lives on ctx so the modules
// can be read and edited independently. Installers run in the order
// main.js calls them, which matches the original single-file page.

// Renderer, orthographic camera and OrbitControls (rotate / pinch-zoom / pan).
export function installRenderer(ctx) {
/* ============ renderer / OrthographicCamera / OrbitControls ============ */
/* Resolution is never traded for performance: the drawing buffer keeps
   a pixel-ratio floor of 1.5 (cap 2.5) on every device, including
   software GL (audit/headless) -- that supersampling is what keeps
   edges smooth there, since MSAA on a software rasterizer blocks the
   main thread; real GPUs get MSAA as well. Performance is handled
   only by reducing fur shells (20 -> 14 -> 10, floor 10); software
   GL additionally starts at the 10-layer floor, skips the shadow map
   (the contact blob still grounds her) and caps the frame rate. */
ctx.SOFTWARE_GL=false,ctx.GL_NAME='';
try{
  ctx.glProbe=document.createElement('canvas').getContext('webgl2');
  if(ctx.glProbe){
    ctx.dbgExt0=ctx.glProbe.getExtension('WEBGL_debug_renderer_info');
    ctx.GL_NAME=ctx.dbgExt0?String(ctx.glProbe.getParameter(ctx.dbgExt0.UNMASKED_RENDERER_WEBGL))
                   :String(ctx.glProbe.getParameter(ctx.glProbe.RENDERER));
    ctx.SOFTWARE_GL=/swiftshader|software|llvmpipe|angle \(google/i.test(ctx.GL_NAME);
    ctx.loseExt=ctx.glProbe.getExtension('WEBGL_lose_context');
    if(ctx.loseExt)ctx.loseExt.loseContext();
  }
}catch(e){}
console.info('maoqiu room GL renderer:',ctx.GL_NAME,'software:',ctx.SOFTWARE_GL);
ctx.PIXEL_RATIO=Math.min(2.5,Math.max(1.5,window.devicePixelRatio||1));
ctx.renderer=new ctx.THREE.WebGLRenderer({antialias:!ctx.SOFTWARE_GL});
ctx.renderer.setPixelRatio(ctx.PIXEL_RATIO);
ctx.renderer.shadowMap.enabled=!ctx.SOFTWARE_GL;
ctx.renderer.shadowMap.type=ctx.THREE.PCFSoftShadowMap;
ctx.renderer.shadowMap.autoUpdate=false;
ctx.renderer.outputColorSpace=ctx.THREE.SRGBColorSpace;
ctx.renderer.toneMapping=ctx.THREE.ACESFilmicToneMapping;
ctx.renderer.toneMappingExposure=1.16;
ctx.container.appendChild(ctx.renderer.domElement);

ctx.scene=new ctx.THREE.Scene();
ctx.scene.background=new ctx.THREE.Color(0xfdf8ee);
ctx.camera=new ctx.THREE.OrthographicCamera(-8,8,6,-6,0.1,90);
ctx.CAM_TARGET=new ctx.THREE.Vector3(-0.15,1.42,0.15);
ctx.camera.position.set(13.85,14.52,14.15);
ctx.camera.lookAt(ctx.CAM_TARGET);

ctx.controls=new ctx.THREE.OrbitControls(ctx.camera,ctx.renderer.domElement);
ctx.controls.target.copy(ctx.CAM_TARGET);
ctx.controls.enableDamping=true;ctx.controls.dampingFactor=0.08;
/* Zoom plus pan (zoom in, then slide left to the kitchen
   to see cooking details). Phone: one finger rotates, two fingers
   pinch-zoom and pan together (OrbitControls DOLLY_PAN). Desktop:
   left-drag rotates, right-drag pans, arrow keys pan; trackpad
   pinch (ctrl+wheel) zooms and, once zoomed, plain two-finger
   scroll (wheel) pans -- see the wheel handler below. Pan range
   is clamped so the view centre stays in the room, zooming back
   out to the panorama recentres, and in close-up a user pan stops
   the follow until the activity changes or she returns to the
   panorama. No icons or hint text. */
ctx.controls.enablePan=true;
ctx.controls.screenSpacePanning=true;
ctx.controls.panSpeed=1.1;
ctx.controls.touches={ONE:ctx.THREE.TOUCH.ROTATE,TWO:ctx.THREE.TOUCH.DOLLY_PAN};
ctx.controls.mouseButtons={LEFT:ctx.THREE.MOUSE.ROTATE,MIDDLE:ctx.THREE.MOUSE.DOLLY,
  RIGHT:ctx.THREE.MOUSE.PAN};
/* Arrow keys pan on desktop, but never steal them from form controls:
   a focused volume slider (or any input/select/textarea) must keep its
   native arrow-key adjustment. This capture listener on document runs
   before OrbitControls' window keydown handler and stops the event
   there only for form controls; everywhere else arrows still pan. */
document.addEventListener('keydown',function(e){
  var t=e.target;
  if(t&&(t.tagName==='INPUT'||t.tagName==='SELECT'||t.tagName==='TEXTAREA'||t.isContentEditable))
    e.stopPropagation();
},true);
ctx.controls.listenToKeyEvents(window); /* arrow keys pan on desktop */
ctx.controls.keyPanSpeed=18;
ctx.controls.minZoom=0.6;ctx.controls.maxZoom=3.6;
ctx.controls.minPolarAngle=0.6;ctx.controls.maxPolarAngle=1.24;
/* the room turns all the way round; walls between the viewer and the room
   disappear (loop.js) */
ctx.controls.minAzimuthAngle=-Infinity;ctx.controls.maxAzimuthAngle=Infinity;
ctx.controls.rotateSpeed=0.55;
ctx.controls.update();
/* focus camera rig: panorama angle is remembered when close-up is
   pressed and restored on the way back; cooking close-up glides to a
   side view (below) instead of showing her back. All camera moves
   are smooth tweens, never jump cuts. */
ctx.focusMode=false,ctx.camTween=null,ctx.camKey='pano',ctx.camUserHold=false,ctx.camGesturing=false,ctx.cookFaceK=0;
ctx.camFollowAct=null,ctx.camWasZoomed=false;
ctx.focusReturnAz=null,ctx.focusReturnPol=null,ctx.camCookFocus=false;
ctx.PANO_AZ=0.785,ctx.PANO_POL=0.968; /* default panorama spherical angle */
/* cooking: she faces the pot (west), spoon in her south-side paw.
   The close-up sits south-west of her, side-front of her face, and
   drops to about her eye height (polar 1.16 rad, ~24 degrees above
   horizontal instead of the panorama's ~35): at the old higher,
   pure-profile angle her hair hid her face. From here at least one
   eye and her blush show together with the raised hand, spoon and
   pot. The left wall would block this angle, so it (with its window
   and wall-mounted decor) is hidden only while the camera is on
   this side of the room; the panorama is unchanged. */
ctx.COOK_CAM_AZ=-0.85;
ctx.COOK_CAM_POL=1.16;
ctx.COOK_CAM_TARGET=new ctx.THREE.Vector3(-4.64,1.32,2.62);
ctx.COOK_SIDE=1; /* -1: she cooks at the back wall and is seen from her other side */
/* what has to fit in view: height of its middle, half width, half height */
ctx.CAM_FIT={y:1.42,halfW:7.62,halfH:6.05};

}

// Runs when the floor plan is known: puts the camera and the lamps where the
// room, the stove, the bed and the TV are.
export function installView(ctx) {
if(!ctx.plan)return;
var t=ctx.turnOf('kitchen');
ctx.COOK_CAM_TARGET.copy(ctx.at('kitchen',-4.64,1.32,2.62));
if(Math.abs(t)>0.1){ctx.COOK_SIDE=-1;ctx.COOK_CAM_AZ=Math.PI/2+0.85;}
/* everything that has to stay in the picture, seen from the panorama angle */
var x=ctx.RW/2+0.3,z=ctx.RD/2+0.3,h=ctx.WH+0.05,sp=Math.sin(ctx.PANO_POL),cp=Math.cos(ctx.PANO_POL);
var sa=Math.sin(ctx.PANO_AZ),ca=Math.cos(ctx.PANO_AZ),lo=[9,9],hi=[-9,-9],m=ctx.GROUND_MARGIN||0;
[[-x,h,-z],[x,h,-z],[-x,h,z],[x+m,-0.4,z+m],[-x,-0.4,z+m],[x+m,-0.4,-z]].forEach(function(p){
  var u=p[0]*ca-p[2]*sa,v=p[1]*sp-(p[0]*sa+p[2]*ca)*cp;
  lo=[Math.min(lo[0],u),Math.min(lo[1],v)];hi=[Math.max(hi[0],u),Math.max(hi[1],v)];
});
ctx.CAM_FIT={y:(lo[1]+hi[1])/2/sp,halfW:Math.max(-lo[0],hi[0])+0.35,halfH:(hi[1]-lo[1])/2+0.75};
ctx.CAM_TARGET.set(0,ctx.CAM_FIT.y,0);
ctx.camera.position.set(ctx.CAM_TARGET.x+24*sp*sa,ctx.CAM_TARGET.y+24*cp,24*sp*ca);
ctx.controls.target.copy(ctx.CAM_TARGET);
ctx.controls.update();
if(ctx.nightLampLight){
  ctx.nightLampLight.position.copy(ctx.at('bed',0.75,1.35,-3.55));
  ctx.tvLight.position.copy(ctx.at('living',1.55,1.3,3.3));
  ctx.floorLampLight.position.copy(ctx.at('lamp',5.15,1.75,-1.2));
}
}

// Responsive fit: the whole room stays in frame, never cropped.
export function installResize(ctx) {
/* ============ resize: fit whole room, no cropping ============ */
ctx.fitZoom=1;
ctx.resize=function resize(){
  var w=ctx.container.clientWidth,h=ctx.container.clientHeight;
  ctx.renderer.setSize(w,h);
  var aspect=w/h,halfH=Math.max(ctx.CAM_FIT.halfH,ctx.CAM_FIT.halfW/aspect),halfW=halfH*aspect;
  ctx.CAM_TARGET.y=ctx.CAM_FIT.y;
  if(!ctx.focusMode&&!ctx.camTween)ctx.controls.target.copy(ctx.CAM_TARGET);
  ctx.camera.left=-halfW;ctx.camera.right=halfW;ctx.camera.top=halfH;ctx.camera.bottom=-halfH;
  ctx.fitZoom=1;
  ctx.camera.updateProjectionMatrix();
};
window.addEventListener('resize',ctx.resize);ctx.resize();

}

