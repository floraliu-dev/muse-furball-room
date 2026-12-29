// room.js -- part of Muse Furball Room (English template).
// Each install* function receives the shared context object (ctx)
// created in main.js; cross-module state lives on ctx so the modules
// can be read and edited independently. Installers run in the order
// main.js calls them, which matches the original single-file page.

import { drawWindowView } from './window-view.js';
import { installProps } from './props.js';
import { installLayout } from './layout.js';
import { buildShell, installPlan } from './shell.js';
import { furnish } from './furnish.js';

// Room shell, window with day/night views, curtains, string lights, plants.
export function installRoomShell(ctx) {
/* window view + frame: day and night views, drawn in
   window-view.js. The two planes crossfade with the time of day. */
ctx.windowTex=function windowTex(night){
  return ctx.canvasTex(1100,724,function(g,w,h){drawWindowView(g,w,h,night,ctx.style);});
};
ctx.winDayMat=new ctx.THREE.MeshBasicMaterial({map:ctx.windowTex(false)});
ctx.winNightMat=new ctx.THREE.MeshBasicMaterial({map:ctx.windowTex(true),
  transparent:true,opacity:0,depthWrite:false});
ctx.frameMat=ctx.std(0xf3e6cf,0.6);
/* string lights along both walls */
ctx.bulbMat=new ctx.THREE.MeshStandardMaterial({color:0xffe2b0,emissive:0xffc978,emissiveIntensity:0.35,roughness:0.4});
ctx.stringLights=function stringLights(points,parent){
  var curve=new ctx.THREE.CatmullRomCurve3(points);
  var wire=new ctx.THREE.Mesh(new ctx.THREE.TubeGeometry(curve,64,0.008,5),ctx.std(0x8a6a44,0.8));
  wire.castShadow=false;(parent||ctx.room).add(wire);
  for(var i=1;i<16;i++){
    var p=curve.getPoint(i/16);
    var b=ctx.sph(parent||ctx.room,0.035,ctx.bulbMat,p.x,p.y-0.045,p.z);
    b.castShadow=false;
  }
};
/* small plant helper */
ctx.plant=function plant(parent,x,y,z,s,potColor){
  var g=new ctx.THREE.Group();g.position.set(x,y,z);parent.add(g);
  ctx.cyl(g,0.11*s,0.085*s,0.17*s,ctx.std(potColor||0xf3e9d7,0.8),0,0.085*s,0);
  ctx.cyl(g,0.02*s,0.03*s,0.22*s,ctx.M.greenDark,0,0.26*s,0);
  ctx.sph(g,0.17*s,ctx.M.green,0,0.44*s,0,1,0.9,1);
  ctx.sph(g,0.13*s,ctx.M.greenDark,0.11*s,0.36*s,0.05*s);
  ctx.sph(g,0.12*s,ctx.M.green,-0.11*s,0.38*s,-0.04*s);
  ctx.sph(g,0.1*s,ctx.M.leaf,0.02*s,0.56*s,-0.03*s);
  return g;
};
ctx.hangingPlant=function hangingPlant(x,y,z,parent){
  var g=new ctx.THREE.Group();g.position.set(x,y,z);(parent||ctx.room).add(g);
  ctx.cyl(g,0.1,0.075,0.15,ctx.M.ceramic,0,0,0);
  for(var i=0;i<7;i++){
    var a=i/7*Math.PI*2,lx=Math.cos(a)*0.09,lz=Math.sin(a)*0.09;
    for(var j=0;j<5;j++)
      ctx.sph(g,0.045-j*0.004,j%2?ctx.M.green:ctx.M.greenDark,lx*(1+j*0.14),-0.1-j*0.13,lz*(1+j*0.14));
  }
  var rope=ctx.cyl(g,0.008,0.008,0.55,ctx.std(0xc9a876,0.9),0,0.34,0);rope.castShadow=false;
  return g;
};

/* a home with its own floor plan gets its walls from shell.js */
if(installPlan(ctx)){buildShell(ctx);return;}

/* ---- the original room ---- */
/* ============ room shell: wide rectangle, two walls ============ */
ctx.RW=11.6,ctx.RD=8.2,ctx.WH=3.7; /* x: -5.8..5.8, z: -4.1..4.1 */
ctx.floor=ctx.box(ctx.room,ctx.RW+0.5,0.3,ctx.RD+0.5,ctx.M.slab,0,-0.16,0);
ctx.floor.castShadow=false;
ctx.floorTop=ctx.box(ctx.room,ctx.RW,0.04,ctx.RD,ctx.M.floor,0,0.0,0);
ctx.floorTop.position.y=0.01;ctx.floorTop.castShadow=false;
/* back wall (z=-4.1) */
ctx.backWall=ctx.box(ctx.room,ctx.RW+0.36,ctx.WH,0.18,ctx.M.wall,0,ctx.WH/2,-4.19);
ctx.backWall.castShadow=false;
/* left wall (x=-5.8) with window opening z[-3.65,-0.35] y[1.0,3.25].
   Everything that belongs to this wall (segments, window, curtain,
   string lights, kitchen shelves/art) lives in leftWallGroup at the
   origin, so the cooking close-up -- shot from outside this wall --
   can hide the whole wall for that shot only and restore it after. */
ctx.leftWallGroup=new ctx.THREE.Group();ctx.room.add(ctx.leftWallGroup);
ctx.wallSeg=function wallSeg(w,h,d,x,y,z){var m=ctx.box(ctx.leftWallGroup,w,h,d,ctx.M.wall,x,y,z);m.castShadow=false;return m;};
ctx.wallSeg(0.18,ctx.WH,0.45,-5.89,ctx.WH/2,-3.875);           /* back of window */
ctx.wallSeg(0.18,ctx.WH,4.45,-5.89,ctx.WH/2,1.875);            /* front of window */
ctx.wallSeg(0.18,1.0,3.3,-5.89,0.5,-2.0);              /* below window */
ctx.wallSeg(0.18,0.45,3.3,-5.89,3.475,-2.0);           /* above window */
/* skirting */
ctx.box(ctx.room,ctx.RW,0.14,0.05,ctx.M.white,0,0.07,-4.07).castShadow=false;
ctx.box(ctx.leftWallGroup,0.05,0.14,ctx.RD,ctx.M.white,-5.77,0.07,0).castShadow=false;

ctx.winDay=new ctx.THREE.Mesh(new ctx.THREE.PlaneGeometry(3.5,2.3),ctx.winDayMat);
ctx.winDay.position.set(-6.16,2.04,-1.92);ctx.winDay.rotation.y=Math.PI/2;
ctx.leftWallGroup.add(ctx.winDay);
ctx.winNight=new ctx.THREE.Mesh(new ctx.THREE.PlaneGeometry(3.5,2.3),ctx.winNightMat);
ctx.winNight.position.set(-6.13,2.04,-1.92);ctx.winNight.rotation.y=Math.PI/2;
ctx.winNight.renderOrder=1;
ctx.leftWallGroup.add(ctx.winNight);
ctx.box(ctx.leftWallGroup,0.1,0.09,3.44,ctx.frameMat,-5.82,3.28,-2.0);
ctx.box(ctx.leftWallGroup,0.24,0.07,3.5,ctx.frameMat,-5.78,0.98,-2.0);
ctx.box(ctx.leftWallGroup,0.1,2.34,0.09,ctx.frameMat,-5.82,2.12,-3.68);
ctx.box(ctx.leftWallGroup,0.1,2.34,0.09,ctx.frameMat,-5.82,2.12,-0.32);
/* curtain beside window (back side) */
(function(){
  var geo=new ctx.THREE.PlaneGeometry(0.68,3.2,20,1);
  var pos=geo.attributes.position;
  for(var i=0;i<pos.count;i++)pos.setZ(i,Math.sin(pos.getX(i)*16)*0.055);
  geo.computeVertexNormals();
  var cur=new ctx.THREE.Mesh(geo,ctx.std(0xf6e8d2,0.95,{side:ctx.THREE.DoubleSide}));
  cur.position.set(-5.58,1.85,-3.92);cur.rotation.y=Math.PI/2;
  cur.castShadow=true;ctx.leftWallGroup.add(cur);
  var rod=ctx.cyl(ctx.leftWallGroup,0.025,0.025,3.9,ctx.M.woodDark,-5.66,3.42,-2.0);
  rod.rotation.x=Math.PI/2;
})();

ctx.stringLights([new ctx.THREE.Vector3(-5.72,3.05,3.9),new ctx.THREE.Vector3(-5.72,2.82,2.2),
  new ctx.THREE.Vector3(-5.72,3.02,0.6),new ctx.THREE.Vector3(-5.72,3.3,-0.5)],ctx.leftWallGroup);
ctx.stringLights([new ctx.THREE.Vector3(-5.5,3.45,-4.02),new ctx.THREE.Vector3(-3.9,3.22,-4.02),
  new ctx.THREE.Vector3(-2.4,3.42,-4.02),new ctx.THREE.Vector3(-1.2,3.3,-4.02)]);

}

// All furniture, built from three.js geometry (desk, kitchen, bed, sofa, TV…).
export function installFurniture(ctx) {
/* pieces that a layout (layout.js) may move or leave out */
ctx.parts={};
/* loose pieces of the original room; a room with its own floor plan (plan.js)
   gets other ones from decor.js instead */
ctx.wallBits=new ctx.THREE.Group();ctx.leftWallGroup.add(ctx.wallBits);
/* marks what was just built in a group under a name, so that restyle.js can
   replace exactly those parts */
ctx.marked={};
ctx.mark=function mark(name,group,skip){
  ctx.marked[name]=group.children.filter(function(o){
    return !o.userData.marked&&!(skip&&skip.indexOf(o)>=0);});
  ctx.marked[name].forEach(function(o){o.userData.marked=true;});
};
ctx.addPart=function addPart(name,o){(ctx.parts[name]=ctx.parts[name]||[]).push(o);return o;};
ctx.part=function part(name,zone){var g=new ctx.THREE.Group();ctx.zone(zone||'bits').add(g);return ctx.addPart(name,g);};
/* ============ desk zone (window side) ============ */
ctx.deskGroup=new ctx.THREE.Group();ctx.deskGroup.userData.act='work';ctx.zone('desk').add(ctx.deskGroup);
ctx.box(ctx.deskGroup,1.15,0.07,2.5,ctx.M.woodLight,-5.05,0.82,-2.0,0,0.02);
/* standing-desk lifting columns + feet + controller */
[-3.05,-0.95].forEach(function(z){
  ctx.box(ctx.deskGroup,0.14,0.78,0.16,ctx.M.white,-5.35,0.41,z);
  ctx.box(ctx.deskGroup,0.62,0.05,0.2,ctx.M.white,-5.2,0.03,z);
});
ctx.box(ctx.deskGroup,0.06,0.05,0.24,ctx.M.black,-4.52,0.76,-1.05);
ctx.mark('deskFrame',ctx.deskGroup);
/* laptop facing +x (toward chair) */
ctx.laptopScreenMat=new ctx.THREE.MeshStandardMaterial({color:0x2b3440,roughness:0.35,
  emissive:0xbfe0f5,emissiveIntensity:0.12,
  emissiveMap:ctx.canvasTex(256,176,function(g,w,h){
    var gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#eaf6ff');gr.addColorStop(1,'#d8ecd9');
    g.fillStyle=gr;g.fillRect(0,0,w,h);
    g.fillStyle='#e8893a';g.fillRect(0,0,w,30);
    g.fillStyle='rgba(91,64,48,.75)';
    for(var y=52;y<h-16;y+=22)g.fillRect(18,y,w-86-((y*7)%54),9);
    g.fillStyle='#e56b6b';g.beginPath();g.arc(w*0.74,h*0.6,12,0,7);g.fill();
  })});
(function(){
  var lap=new ctx.THREE.Group();lap.position.set(-4.95,0.86,-2.05);ctx.deskGroup.add(lap);
  ctx.box(lap,0.52,0.035,0.78,ctx.std(0xd8dce2,0.4,{metalness:0.5}),0,0.02,0,0,0.012);
  ctx.box(lap,0.34,0.012,0.6,ctx.std(0x3a3f47,0.6),0.02,0.045,0);
  var scr=new ctx.THREE.Group();scr.position.set(-0.26,0.04,0);scr.rotation.z=0.32;lap.add(scr);
  ctx.box(scr,0.035,0.56,0.78,ctx.std(0x2b2f36,0.45),0,0.28,0,0,0.012);
  var disp=new ctx.THREE.Mesh(new ctx.THREE.PlaneGeometry(0.7,0.48),ctx.laptopScreenMat);
  disp.position.set(0.02,0.28,0);disp.rotation.y=Math.PI/2;scr.add(disp);
})();
ctx.mark('laptop',ctx.deskGroup);
/* desk props: lamp, mug, notebook, plant, pen cup */
(function(){
  ctx.cyl(ctx.deskGroup,0.11,0.13,0.04,ctx.M.white,-5.42,0.88,-3.12);
  var arm=ctx.cyl(ctx.deskGroup,0.022,0.022,0.52,ctx.M.white,-5.34,1.12,-3.12);
  arm.rotation.z=-0.5;
  var shade=ctx.cyl(ctx.deskGroup,0.07,0.12,0.17,ctx.std(0xfff3da,0.6,{emissive:0xffd9a0,emissiveIntensity:0.25}),-5.18,1.32,-3.12);
  shade.rotation.z=0.7;
  ctx.cyl(ctx.deskGroup,0.055,0.05,0.11,ctx.M.ceramic,-4.82,0.91,-2.85);
  ctx.box(ctx.deskGroup,0.42,0.025,0.56,ctx.M.white,-4.85,0.87,-1.35,0.25);
  ctx.box(ctx.deskGroup,0.36,0.012,0.5,ctx.std(0xf3e3c8,0.9),-4.85,0.885,-1.35,0.25);
  ctx.plant(ctx.deskGroup,-5.35,0.86,-1.05,0.8);
  ctx.cyl(ctx.deskGroup,0.05,0.045,0.12,ctx.M.black,-5.42,0.92,-1.62);
})();
ctx.mark('deskThings',ctx.deskGroup);
/* office chair (wide seat, armrests clear of Mao) */
ctx.chairGroup=new ctx.THREE.Group();ctx.chairGroup.position.set(-3.85,0,-2.05);
ctx.chairGroup.userData.act='work';ctx.zone('desk').add(ctx.chairGroup);
ctx.box(ctx.chairGroup,0.82,0.13,0.92,ctx.M.boucle,0,0.47,0,0,0.05);
ctx.chairBack=ctx.box(ctx.chairGroup,0.14,0.95,0.85,ctx.M.boucle,0.44,0.98,0,0,0.06);
ctx.chairBack.rotation.z=-0.1;
ctx.box(ctx.chairGroup,0.1,0.5,0.72,ctx.M.knit,0.52,1.08,0,0,0.04).rotation.z=-0.1;
[-0.82,0.82].forEach(function(z){ /* wide enough to clear her body */
  ctx.box(ctx.chairGroup,0.62,0.07,0.11,ctx.M.boucle,-0.02,0.68,z,0,0.03);
  ctx.box(ctx.chairGroup,0.07,0.2,0.07,ctx.M.darkMetal,0.22,0.56,z);
});
ctx.cyl(ctx.chairGroup,0.045,0.045,0.42,ctx.M.darkMetal,0.05,0.22,0);
for(ctx.ci=0;ctx.ci<5;ctx.ci++){
  ctx.ca=ctx.ci/5*Math.PI*2;
  ctx.leg=ctx.box(ctx.chairGroup,0.42,0.045,0.07,ctx.M.darkMetal,0.05+Math.cos(ctx.ca)*0.2,0.06,Math.sin(ctx.ca)*0.2,-ctx.ca);
  ctx.sph(ctx.chairGroup,0.05,ctx.M.black,0.05+Math.cos(ctx.ca)*0.4,0.05,Math.sin(ctx.ca)*0.4);
}

ctx.mark('chair',ctx.chairGroup);

/* ============ kitchen (left wall, front) ============ */
ctx.kitchenGroup=new ctx.THREE.Group();ctx.kitchenGroup.userData.act='cook';ctx.zone('kitchen').add(ctx.kitchenGroup);
ctx.box(ctx.kitchenGroup,1.1,0.86,3.3,ctx.M.woodLight,-5.15,0.45,2.35);
ctx.box(ctx.kitchenGroup,1.18,0.07,3.38,ctx.M.counter,-5.13,0.915,2.35,0,0.015);
ctx.mark('kitchenBase',ctx.kitchenGroup);
for(ctx.ki=0;ctx.ki<4;ctx.ki++)
  ctx.box(ctx.kitchenGroup,0.03,0.68,0.7,ctx.M.wood,-4.585,0.44,1.12+ctx.ki*0.82);
ctx.mark('kitchenDoors',ctx.kitchenGroup);
/* mini fridge at far end */
ctx.box(ctx.kitchenGroup,0.92,0.8,0.62,ctx.std(0xeef1f4,0.4),-5.18,0.42,3.72,0,0.03);
ctx.box(ctx.kitchenGroup,0.04,0.3,0.05,ctx.M.metal,-4.7,0.55,3.5);
ctx.mark('fridge',ctx.kitchenGroup);
/* sink + faucet */
ctx.box(ctx.kitchenGroup,0.66,0.05,0.8,ctx.M.metal,-5.12,0.94,1.45);
ctx.box(ctx.kitchenGroup,0.56,0.16,0.68,ctx.std(0x9aa2ab,0.35,{metalness:0.7}),-5.12,0.87,1.45);
ctx.cyl(ctx.kitchenGroup,0.035,0.045,0.3,ctx.M.metal,-5.52,1.1,1.45);
ctx.faucetArm=ctx.cyl(ctx.kitchenGroup,0.028,0.028,0.42,ctx.M.metal,-5.34,1.24,1.45);
ctx.faucetArm.rotation.z=Math.PI/2;
ctx.cyl(ctx.kitchenGroup,0.026,0.026,0.14,ctx.M.metal,-5.15,1.18,1.45);
/* low step stool: lifts her (POSES.cook.rootY) so she can stir over the rim */
ctx.box(ctx.kitchenGroup,0.70,0.05,0.90,ctx.M.woodLight,-4.19,0.225,2.72);
[-1,1].forEach(function(s){
  ctx.box(ctx.kitchenGroup,0.62,0.17,0.07,ctx.M.wood,-4.19,0.115,2.72+s*0.36);
});
/* stove + noodle pot with greens */
ctx.box(ctx.kitchenGroup,0.78,0.03,0.78,ctx.M.black,-5.12,0.96,2.55);
ctx.cyl(ctx.kitchenGroup,0.27,0.24,0.05,ctx.M.darkMetal,-5.12,0.985,2.55);
ctx.potGroup=new ctx.THREE.Group();ctx.potGroup.position.set(-5.12,1.0,2.55);ctx.kitchenGroup.add(ctx.potGroup);
ctx.cyl(ctx.potGroup,0.26,0.23,0.24,ctx.M.metal,0,0.12,0,32);
ctx.soup=ctx.cyl(ctx.potGroup,0.235,0.235,0.02,ctx.std(0xf2d492,0.35),0,0.235,0,32);
ctx.soup.castShadow=false;
for(ctx.gi=0;ctx.gi<9;ctx.gi++){
  ctx.ga=ctx.gi*2.4,ctx.gr2=0.06+(ctx.gi%3)*0.055;
  ctx.sph(ctx.potGroup,0.045,ctx.gi%2?ctx.M.green:ctx.M.leaf,Math.cos(ctx.ga)*ctx.gr2,0.25,Math.sin(ctx.ga)*ctx.gr2,1,0.45,1);
}
[-0.3,0.3].forEach(function(x){
  var hdl=new ctx.THREE.Mesh(new ctx.THREE.TorusGeometry(0.07,0.018,10,20),ctx.M.darkMetal);
  hdl.position.set(x,0.16,0);hdl.rotation.y=Math.PI/2;
  hdl.castShadow=true;ctx.potGroup.add(hdl);
});
/* kettle, bowls, chopping board with greens */
(function(){
  ctx.cyl(ctx.kitchenGroup,0.11,0.13,0.24,ctx.M.ceramic,-5.35,1.07,1.98);
  ctx.sph(ctx.kitchenGroup,0.05,ctx.M.black,-5.35,1.22,1.98);
  ctx.cyl(ctx.kitchenGroup,0.11,0.07,0.07,ctx.M.ceramic,-4.82,0.99,2.05);
  ctx.sph(ctx.kitchenGroup,0.085,ctx.M.green,-4.82,1.03,2.05,1,0.4,1);
  ctx.box(ctx.kitchenGroup,0.55,0.035,0.72,ctx.M.wood,-5.05,0.97,3.32,0.12,0.01);
  for(var i=0;i<7;i++){
    var stalk=ctx.cyl(ctx.kitchenGroup,0.016,0.02,0.42,i%2?ctx.M.green:ctx.M.leaf,
      -5.12+(i%3)*0.07,1.01,3.2+((i/3)|0)*0.13);
    stalk.rotation.z=Math.PI/2;stalk.rotation.y=0.25;
  }
  ctx.cyl(ctx.kitchenGroup,0.1,0.065,0.07,ctx.M.ceramic,-4.78,0.99,3.05);
  ctx.plant(ctx.kitchenGroup,-5.45,0.95,0.92,0.85,0xe8d9bd);
})();
/* wall shelves + picture + hanging plant on left wall */
(function(){
  /* hangs above the counter; hidden together with its wall in the cooking close-up */
  var kw=ctx.kitchenWall=new ctx.THREE.Group();ctx.zone('kitchen').add(kw);
  [2.05,2.5].forEach(function(y){
    ctx.box(kw,0.34,0.05,1.15,ctx.M.wood,-5.6,y,1.55);
  });
  for(var i=0;i<3;i++)ctx.cyl(kw,0.13,0.13,0.025,ctx.M.ceramic,-5.6,2.56+i*0.03,1.25);
  ctx.cyl(kw,0.07,0.06,0.13,ctx.M.ceramic,-5.6,2.6,1.72);
  ctx.cyl(kw,0.06,0.05,0.1,ctx.M.ceramic,-5.6,2.15,1.35);
  ctx.cyl(kw,0.07,0.06,0.14,ctx.std(0xd9b98c,0.8),-5.6,2.17,1.68);
  ctx.hangingPlant(-5.55,2.35,2.35,kw);
  ctx.hangingPlant(-5.55,2.7,-0.62,ctx.wallBits);
  ctx.mark('kitchenShelf',kw);
  var artTex=ctx.canvasTex(200,260,function(g,w,h){
    g.fillStyle='#f8efdd';g.fillRect(0,0,w,h);
    g.fillStyle='#e3cda4';g.beginPath();g.arc(w*0.5,h*0.62,w*0.34,Math.PI,0);g.fill();
    g.fillStyle='#a9bf9b';g.beginPath();g.arc(w*0.62,h*0.66,w*0.24,Math.PI,0);g.fill();
    g.fillStyle='#e8a56b';g.beginPath();g.arc(w*0.38,h*0.34,26,0,7);g.fill();
  });
  ctx.box(ctx.wallBits,0.06,0.95,0.75,ctx.M.wood,-5.76,2.45,0.35);
  var art=new ctx.THREE.Mesh(new ctx.THREE.PlaneGeometry(0.63,0.83),
    new ctx.THREE.MeshStandardMaterial({map:artTex,roughness:0.9}));
  art.position.set(-5.72,2.45,0.35);art.rotation.y=Math.PI/2;ctx.wallBits.add(art);
  /* cutting boards leaning */
  ctx.box(kw,0.04,0.52,0.34,ctx.M.wood,-5.68,1.2,0.95).rotation.z=0.12;
})();

/* ============ bookshelf partitioning bed ============ */
ctx.shelfGroup=new ctx.THREE.Group();ctx.shelfGroup.position.set(-3.55,0,-3.82);ctx.zone('shelf').add(ctx.shelfGroup);
ctx.box(ctx.shelfGroup,0.07,3.0,0.5,ctx.M.wood,-0.92,1.5,0);
ctx.box(ctx.shelfGroup,0.07,3.0,0.5,ctx.M.wood,0.92,1.5,0);
ctx.box(ctx.shelfGroup,1.9,0.07,0.5,ctx.M.wood,0,2.98,0);
ctx.box(ctx.shelfGroup,1.9,0.09,0.5,ctx.M.wood,0,0.06,0);
ctx.box(ctx.shelfGroup,1.84,2.95,0.04,ctx.M.woodLight,0,1.5,-0.23);
ctx.bookColors=[0xa9bf9b,0xe3cda4,0xd9a08a,0x9db8c4,0xe8dcc0,0xb5a6c9,0x8fae94,0xf0dfc2];
ctx.seed=7;ctx.rnd=function rnd(){ctx.seed=(ctx.seed*16807)%2147483647;return ctx.seed/2147483647;};
[0.62,1.22,1.82,2.42].forEach(function(y,si){
  ctx.box(ctx.shelfGroup,1.78,0.055,0.46,ctx.M.wood,0,y-0.28,0);
  var x=-0.82;
  while(x<0.72){
    if(ctx.rnd()<0.16){x+=0.16;continue;}
    var bw=0.045+ctx.rnd()*0.05,bh=0.34+ctx.rnd()*0.14;
    var bk=ctx.box(ctx.shelfGroup,bw,bh,0.3,ctx.std(ctx.bookColors[(ctx.rnd()*8)|0],0.9),x+bw/2,y-0.25+bh/2,0.02);
    if(ctx.rnd()<0.12)bk.rotation.z=0.1;
    x+=bw+0.012;
  }
  if(si===2){ctx.plant(ctx.shelfGroup,0.68,y-0.25,0.05,0.75);}
  if(si===1){
    ctx.sph(ctx.shelfGroup,0.11,ctx.std(0xf0dfc2,0.95),0.66,y-0.1,0.05,1,1.05,0.9);
    ctx.sph(ctx.shelfGroup,0.045,ctx.std(0xf0dfc2,0.95),0.58,y+0.02,0.05);
    ctx.sph(ctx.shelfGroup,0.045,ctx.std(0xf0dfc2,0.95),0.74,y+0.02,0.05);
  }
});
ctx.hangingPlant(-4.62,2.95,-3.7,ctx.zone('bits'));

ctx.marked.shelf=[ctx.shelfGroup];
/* ============ bed + nightstand ============ */
ctx.bedGroup=new ctx.THREE.Group();ctx.bedGroup.userData.act='sleep';ctx.zone('bed').add(ctx.bedGroup);
ctx.box(ctx.bedGroup,1.85,0.3,3.15,ctx.M.wood,-0.35,0.22,-2.25,0,0.03);
ctx.box(ctx.bedGroup,1.85,0.95,0.12,ctx.M.wood,-0.35,0.72,-3.86,0,0.03);
ctx.mark('bedFrame',ctx.bedGroup);
ctx.box(ctx.bedGroup,1.72,0.3,3.0,ctx.M.white,-0.35,0.5,-2.22,0,0.09);
ctx.duvet=ctx.box(ctx.bedGroup,1.78,0.16,2.3,ctx.std(0xfdf3e0,1),-0.35,0.6,-1.95,0,0.08);
ctx.box(ctx.bedGroup,1.8,0.1,0.7,ctx.M.knit,-0.35,0.66,-0.95,0,0.04);
ctx.marked.throw=[ctx.bedGroup.children[ctx.bedGroup.children.length-1]];
ctx.box(ctx.bedGroup,0.95,0.2,0.58,ctx.M.white,-0.35,0.72,-3.42,0,0.09).rotation.x=-0.18;
/* bear cushion */
(function(){
  var bear=new ctx.THREE.Group();bear.position.set(-1.02,0.8,-3.5);bear.rotation.x=-0.35;ctx.bedGroup.add(bear);ctx.marked.toys=[bear];
  ctx.sph(bear,0.24,ctx.std(0xf3e2c2,1),0,0,0,1,0.92,0.55);
  ctx.sph(bear,0.09,ctx.std(0xf3e2c2,1),-0.17,0.19,0);
  ctx.sph(bear,0.09,ctx.std(0xf3e2c2,1),0.17,0.19,0);
  ctx.sph(bear,0.028,ctx.M.black,-0.08,0.03,0.12);
  ctx.sph(bear,0.028,ctx.M.black,0.08,0.03,0.12);
  ctx.sph(bear,0.035,ctx.std(0xc98a6b,0.8),0,-0.05,0.13,1.2,0.8,0.6);
})();
(function(){
  var ns=new ctx.THREE.Group();ns.position.set(1.15,0,-3.68);ctx.zone('bed').add(ns);
  ctx.box(ns,0.72,0.09,0.55,ctx.M.woodLight,0,0.56,0,0,0.02);
  ctx.box(ns,0.64,0.2,0.48,ctx.M.wood,0,0.42,0);
  [[-0.3,-0.2],[0.3,-0.2],[-0.3,0.2],[0.3,0.2]].forEach(function(p){
    ctx.box(ns,0.06,0.34,0.06,ctx.M.wood,p[0],0.17,p[1]);
  });
  ctx.cyl(ns,0.09,0.11,0.04,ctx.M.woodDark,-0.12,0.63,0);
  ctx.cyl(ns,0.02,0.02,0.24,ctx.M.woodDark,-0.12,0.76,0);
  ctx.cyl(ns,0.1,0.14,0.17,ctx.std(0xfff0d4,0.7,{emissive:0xffd9a0,emissiveIntensity:0.3}),-0.12,0.94,0);
  ctx.cyl(ns,0.09,0.09,0.035,ctx.M.white,0.18,0.63,0.08).rotation.x=Math.PI/2.3;
  ctx.box(ns,0.3,0.045,0.22,ctx.std(0xa9bf9b,0.9),0.16,0.63,-0.12,0.3);
})();

/* ============ sofa + rug + coffee table ============ */
ctx.sofaGroup=new ctx.THREE.Group();ctx.sofaGroup.position.set(1.55,0,0.95);
ctx.sofaGroup.userData.act='tv';ctx.zone('living').add(ctx.sofaGroup);
ctx.box(ctx.sofaGroup,3.2,0.42,1.25,ctx.M.boucle,0,0.3,0,0,0.1);
ctx.box(ctx.sofaGroup,3.2,0.78,0.34,ctx.M.boucle,0,0.78,-0.46,0,0.12);
ctx.box(ctx.sofaGroup,0.36,0.62,1.25,ctx.M.boucle,-1.44,0.58,0,0,0.12);
ctx.box(ctx.sofaGroup,0.36,0.62,1.25,ctx.M.boucle,1.44,0.58,0,0,0.12);
ctx.mark('sofaBody',ctx.sofaGroup);
ctx.box(ctx.sofaGroup,1.32,0.2,0.92,ctx.M.boucle,-0.7,0.5,0.1,0,0.08);
ctx.box(ctx.sofaGroup,1.32,0.2,0.92,ctx.M.boucle,0.7,0.5,0.1,0,0.08);
ctx.mark('sofaSeat',ctx.sofaGroup);
[[-1.45,-0.5],[1.45,-0.5],[-1.45,0.5],[1.45,0.5]].forEach(function(p){
  ctx.cyl(ctx.sofaGroup,0.04,0.03,0.12,ctx.M.woodDark,p[0],0.06,p[1]);
});
ctx.mark('sofaLegs',ctx.sofaGroup);
ctx.cushion1=ctx.box(ctx.sofaGroup,0.62,0.62,0.18,ctx.M.sage,-1.05,0.82,-0.28,0.15,0.09);
ctx.cushion1.rotation.x=-0.22;
(function(){
  var bear=new ctx.THREE.Group();bear.position.set(0.95,0.8,-0.3);bear.rotation.x=-0.25;ctx.sofaGroup.add(bear);ctx.marked.toys.push(bear);
  ctx.sph(bear,0.27,ctx.std(0xf3e2c2,1),0,0,0,1,0.92,0.5);
  ctx.sph(bear,0.1,ctx.std(0xf3e2c2,1),-0.19,0.21,0);
  ctx.sph(bear,0.1,ctx.std(0xf3e2c2,1),0.19,0.21,0);
  ctx.sph(bear,0.03,ctx.M.black,-0.09,0.03,0.13);
  ctx.sph(bear,0.03,ctx.M.black,0.09,0.03,0.13);
  ctx.sph(bear,0.04,ctx.std(0xc98a6b,0.8),0,-0.06,0.14,1.2,0.8,0.6);
})();
ctx.box(ctx.sofaGroup,0.66,0.14,1.05,ctx.M.knit,1.48,0.62,0.22,0.1,0.05);
ctx.box(ctx.sofaGroup,0.66,0.55,0.12,ctx.M.knit,1.48,0.36,0.68,0.1,0.05);

ctx.rug=new ctx.THREE.Mesh(new ctx.THREE.CircleGeometry(1,48),
  ctx.M.rug);
ctx.rug.rotation.x=-Math.PI/2;ctx.rug.scale.set(3.55,1.8,1);
ctx.rug.position.set(1.55,0.035,2.3);ctx.rug.receiveShadow=true;ctx.zone('living').add(ctx.rug);

ctx.tableGroup=new ctx.THREE.Group();ctx.tableGroup.position.set(1.65,0,3.02);ctx.zone('living').add(ctx.tableGroup);
ctx.cyl(ctx.tableGroup,0.42,0.42,0.055,ctx.M.woodLight,0,0.44,0,36);
[[-0.4,-0.28],[0.4,-0.28],[-0.4,0.28],[0.4,0.28]].forEach(function(p){
  var l=ctx.cyl(ctx.tableGroup,0.028,0.022,0.44,ctx.M.wood,p[0],0.22,p[1]);
  l.rotation.z=p[0]>0?-0.1:0.1;
});
ctx.cyl(ctx.tableGroup,0.075,0.06,0.09,ctx.M.ceramic,-0.22,0.52,-0.1);
ctx.cyl(ctx.tableGroup,0.11,0.11,0.018,ctx.M.ceramic,-0.22,0.48,-0.1);
ctx.box(ctx.tableGroup,0.44,0.03,0.32,ctx.M.white,0.12,0.49,0.12,-0.4);
ctx.plant(ctx.tableGroup,0.3,0.47,-0.22,0.7);

ctx.mark('table',ctx.tableGroup);
/* floor lamp + corner plant + side stool */
(function(){
  var lamp=new ctx.THREE.Group();lamp.position.set(5.15,0,-1.2);ctx.zone('lamp').add(lamp);
  for(var i=0;i<3;i++){
    var a=i/3*Math.PI*2+0.5;
    var leg=ctx.cyl(lamp,0.025,0.025,1.5,ctx.M.wood,Math.cos(a)*0.17,0.72,Math.sin(a)*0.17);
    leg.rotation.z=Math.cos(a)*0.24;leg.rotation.x=-Math.sin(a)*0.24;
  }
  ctx.cyl(lamp,0.3,0.38,0.48,ctx.std(0xfff0d4,0.75,{emissive:0xffd9a0,emissiveIntensity:0.35,side:ctx.THREE.DoubleSide}),0,1.72,0,32);
  ctx.mark('lamp',ctx.zone('lamp'));
  ctx.plant(ctx.zone('bits'),5.32,0,-2.62,2.1,0xe8d9bd);
  ctx.cyl(ctx.zone('bits'),0.34,0.3,0.5,ctx.M.woodLight,4.75,0.25,-1.55,28);
  ctx.box(ctx.zone('bits'),0.42,0.06,0.32,ctx.std(0xd9a08a,0.9),4.75,0.53,-1.55,0.3);
  ctx.box(ctx.zone('bits'),0.38,0.05,0.28,ctx.std(0xa9bf9b,0.9),4.75,0.585,-1.55,-0.15);
  ctx.plant(ctx.zone('bits'),5.45,0,1.5,1.25,0xf3e9d7);
})();

/* right-side reading corner + back-wall decor (fills wide room) */
(function(){
  var pouf=ctx.part('pouf');
  ctx.cyl(pouf,0.52,0.56,0.24,ctx.M.knit,4.8,0.12,2.3,32);
  ctx.cyl(pouf,0.46,0.5,0.14,ctx.M.boucle,4.8,0.3,2.3,32);
  ctx.box(pouf,0.4,0.05,0.3,ctx.std(0x9db8c4,0.9),4.75,0.4,2.25,0.4);
  ctx.cyl(ctx.zone('bits'),0.3,0.26,0.55,ctx.M.woodLight,5.32,0.28,-0.28,28);
  ctx.plant(ctx.zone('bits'),5.32,0.56,-0.28,0.95);
  ctx.plant(ctx.zone('bits'),5.38,0,3.02,1.35,0xe8d9bd);
  /* wall clock + frames on back wall */
  var clockFace=ctx.cyl(ctx.zone('bits'),0.34,0.34,0.05,ctx.M.white,3.6,2.75,-4.04,36);
  clockFace.rotation.x=Math.PI/2;
  var rim=new ctx.THREE.Mesh(new ctx.THREE.TorusGeometry(0.34,0.028,10,40),ctx.M.woodDark);
  rim.position.set(3.6,2.75,-4.0);ctx.zone('bits').add(rim);
  ctx.box(ctx.zone('bits'),0.035,0.24,0.02,ctx.M.black,3.6,2.85,-3.99).rotation.z=-0.6;
  ctx.box(ctx.zone('bits'),0.03,0.17,0.02,ctx.M.black,3.68,2.72,-3.99).rotation.z=1.2;
  [[2.45,2.5,0.62,0.8,0xa9bf9b],[4.75,2.35,0.55,0.7,0xe3cda4]].forEach(function(f){
    ctx.box(ctx.zone('bits'),f[2]+0.08,f[3]+0.08,0.05,ctx.M.wood,f[0],f[1],-4.06);
    var inner=new ctx.THREE.Mesh(new ctx.THREE.PlaneGeometry(f[2],f[3]),
      new ctx.THREE.MeshStandardMaterial({color:f[4],roughness:0.95}));
    inner.position.set(f[0],f[1],-4.03);ctx.zone('bits').add(inner);
    var hill=new ctx.THREE.Mesh(new ctx.THREE.CircleGeometry(f[2]*0.3,24),
      new ctx.THREE.MeshStandardMaterial({color:0xfff6e2,roughness:0.95}));
    hill.position.set(f[0]-f[2]*0.12,f[1]+f[3]*0.16,-4.02);ctx.zone('bits').add(hill);
  });
  ctx.box(ctx.zone('bits'),1.5,0.06,0.3,ctx.M.wood,4.55,1.72,-3.92);
  ctx.plant(ctx.zone('bits'),4.1,1.75,-3.92,0.8);
  ctx.box(ctx.zone('bits'),0.3,0.42,0.2,ctx.std(0xd9a08a,0.9),4.85,1.96,-3.92,0.1);
  ctx.box(ctx.zone('bits'),0.26,0.36,0.18,ctx.std(0xa9bf9b,0.9),5.12,1.93,-3.92,-0.08);
})();

/* front-right bench + storage basket */
(function(){
  var bench=ctx.part('bench');
  ctx.box(bench,1.9,0.12,0.52,ctx.M.woodLight,4.35,0.42,3.62,0,0.03);
  ctx.box(bench,1.7,0.3,0.42,ctx.M.boucle,4.35,0.58,3.62,0,0.06);
  [[3.55,3.45],[5.15,3.45],[3.55,3.8],[5.15,3.8]].forEach(function(p){
    ctx.box(bench,0.07,0.38,0.07,ctx.M.woodDark,p[0],0.19,p[1]);
  });
  ctx.box(bench,0.44,0.06,0.32,ctx.std(0xa9bf9b,0.9),3.85,0.76,3.62,0.25);
  ctx.box(bench,0.4,0.05,0.3,ctx.std(0xd9a08a,0.9),3.85,0.815,3.62,-0.1);
  ctx.cyl(ctx.zone('bits'),0.3,0.25,0.42,ctx.std(0xd9b98c,0.95),2.62,0.21,-3.1,24);
  ctx.sph(ctx.zone('bits'),0.26,ctx.M.knit,2.62,0.46,-3.1,1,0.62,1);
  ctx.cyl(ctx.zone('bits'),0.11,0.11,0.85,ctx.M.sage,5.35,0.44,2.5,20).rotation.z=0.16;
})();

/* runner rug + floor cushions for density */
(function(){
  var runner=new ctx.THREE.Mesh(new ctx.THREE.CircleGeometry(1,44),
    ctx.M.rug);
  runner.rotation.x=-Math.PI/2;runner.rotation.z=0.62;
  runner.scale.set(1.85,0.85,1);runner.position.set(-2.3,0.032,0.8);
  runner.receiveShadow=true;ctx.zone('bits').add(runner);
  /* kept out of the way: between sofa and bench it blocked the walk to the armchair */
  ctx.cyl(ctx.zone('bits'),0.4,0.44,0.17,ctx.M.sage,4.1,0.09,-2.95,28);
  ctx.cyl(ctx.zone('bits'),0.36,0.4,0.15,ctx.std(0xe8c9a8,1),-4.15,0.08,3.72,28);
})();

/* ============ density fill: reading chair, back-wall storage, dining set ============ */
(function(){
  /* contact shadows under main furniture */
  ctx.contactShadow(1.55,1.0,3.9,1.9,0.3,ctx.zone('living'));
  ctx.contactShadow(-0.35,-2.25,2.5,3.8,0.3,ctx.zone('bed'));
  ctx.contactShadow(-5.1,2.35,1.9,4.0,0.26,ctx.zone('kitchen'));
  ctx.contactShadow(-5.0,-2.0,1.9,3.1,0.24,ctx.zone('desk'));
  ctx.contactShadow(1.55,3.62,3.5,1.25,0.3,ctx.zone('living'));
  ctx.addPart('chairShadow',ctx.contactShadow(4.62,0.52,1.7,1.7,0.3,ctx.zone('read')));
  ctx.contactShadow(3.68,-3.8,4.2,1.2,0.28,ctx.zone('cab'));
  ctx.addPart('dining',ctx.contactShadow(-1.75,3.4,2.2,1.7,0.28,ctx.zone('dining')));
  ctx.contactShadow(-3.55,-3.8,2.5,1.1,0.26,ctx.zone('shelf'));
  ctx.contactShadow(1.65,2.9,1.3,1.3,0.24,ctx.zone('living'));
  /* reading armchair (the small side sofa used for reading),
     right side angled toward the room, sized so Mao fits between the
     arms: seat top y=0.58, inner width 1.0 */
  var chair=new ctx.THREE.Group();chair.position.set(4.62,0,0.52);chair.rotation.y=-0.28;
  ctx.readChair=chair;
  chair.userData.act='read';ctx.zone('read').add(chair);
  ctx.box(chair,1.5,0.4,1.05,ctx.M.boucle,0,0.3,0,0,0.1);
  ctx.box(chair,1.5,0.9,0.32,ctx.M.boucle,0,0.82,-0.42,0,0.12);
  ctx.box(chair,0.26,0.6,1.05,ctx.M.boucle,-0.63,0.58,0,0,0.11);
  ctx.box(chair,0.26,0.6,1.05,ctx.M.boucle,0.63,0.58,0,0,0.11);
  ctx.box(chair,1.02,0.18,0.78,ctx.M.boucle,0,0.49,0.06,0,0.08);
  ctx.mark('armBody',chair);
  var cp=ctx.box(chair,0.6,0.55,0.16,ctx.std(0xe3cda4,1),-0.14,0.86,-0.24,0.12,0.08);
  cp.rotation.x=-0.22;
  ctx.box(chair,0.55,0.1,0.7,ctx.M.knit,0.42,0.6,0.18,-0.08,0.05);
  [[-0.6,-0.4],[0.6,-0.4],[-0.6,0.4],[0.6,0.4]].forEach(function(p){
    ctx.cyl(chair,0.04,0.032,0.12,ctx.M.woodDark,p[0],0.06,p[1]);
  });
  ctx.marked.armBody=ctx.marked.armBody.concat(chair.children.slice(-4)); /* and its feet */
  /* side table beside armchair with book + mug */
  var sideTable=ctx.part('sideTable','read');
  ctx.cyl(sideTable,0.3,0.3,0.045,ctx.M.woodLight,3.78,0.56,-0.28,28);
  ctx.cyl(sideTable,0.035,0.05,0.54,ctx.M.woodDark,3.78,0.28,-0.28);
  ctx.box(sideTable,0.36,0.05,0.27,ctx.std(0xa9bf9b,0.9),3.72,0.61,-0.3,0.35);
  ctx.cyl(sideTable,0.05,0.045,0.1,ctx.M.ceramic,3.92,0.64,-0.16);
  /* long low storage cabinet along back wall (right of nightstand) */
  var cab=new ctx.THREE.Group();cab.position.set(3.68,0,-3.83);ctx.zone('cab').add(cab);
  ctx.box(cab,3.55,0.56,0.48,ctx.M.woodLight,0,0.34,0,0,0.02);
  ctx.box(cab,3.62,0.05,0.53,ctx.M.wood,0,0.645,0,0,0.015);
  for(var di=0;di<4;di++){
    ctx.box(cab,0.78,0.4,0.03,ctx.M.wood,-1.32+di*0.88,0.34,0.25);
    ctx.sph(cab,0.028,ctx.M.woodDark,-1.32+di*0.88+0.3,0.34,0.28);
  }
  [[-1.68,-0.16],[1.68,-0.16],[-1.68,0.16],[1.68,0.16]].forEach(function(p){
    ctx.box(cab,0.07,0.1,0.07,ctx.M.woodDark,p[0],0.05,p[1]);
  });
  ctx.box(cab,1.15,0.13,0.44,ctx.M.boucle,-1.05,0.735,0,0,0.05);
  ctx.box(cab,0.42,0.42,0.14,ctx.M.sage,-1.42,0.95,-0.12,0.1,0.07).rotation.x=-0.18;
  ctx.plant(cab,0.15,0.67,0,0.9);
  ctx.box(cab,0.44,0.06,0.32,ctx.std(0xd9a08a,0.9),0.78,0.7,0,0.2);
  ctx.box(cab,0.4,0.05,0.29,ctx.std(0x9db8c4,0.9),0.78,0.755,0,-0.12);
  ctx.cyl(cab,0.2,0.17,0.3,ctx.std(0xd9b98c,0.95),1.42,0.82,0,22);
  ctx.sph(cab,0.17,ctx.M.knit,1.42,0.99,0,1,0.6,1);
  ctx.marked.cab=[cab];
  /* round dining table + two chairs, kitchen front; shifted east
     toward the room centre (+0.75,+0.08) so the west chair back
     clears Mao's back by ~0.74 (half her body width) while cooking */
  var dining=ctx.part('dining','dining');
  var dine=new ctx.THREE.Group();dine.position.set(-1.75,0,3.4);dining.add(dine);
  ctx.cyl(dine,0.62,0.62,0.055,ctx.M.woodLight,0,0.74,0,36);
  ctx.cyl(dine,0.05,0.07,0.7,ctx.M.woodDark,0,0.37,0);
  ctx.cyl(dine,0.3,0.34,0.045,ctx.M.woodDark,0,0.03,0,28);
  ctx.cyl(dine,0.09,0.06,0.2,ctx.M.ceramic,0.05,0.88,-0.08);
  ctx.sph(dine,0.11,ctx.M.green,0.05,1.06,-0.08,1,0.85,1);
  ctx.sph(dine,0.07,ctx.std(0xe8a56b,0.9),-0.03,1.12,-0.02);
  ctx.sph(dine,0.065,ctx.std(0xf2c4c4,0.9),0.13,1.1,-0.14);
  ctx.cyl(dine,0.14,0.09,0.06,ctx.M.ceramic,-0.28,0.8,0.18);
  ctx.sph(dine,0.07,ctx.std(0xe8893a,0.8),-0.32,0.86,0.15);
  ctx.sph(dine,0.07,ctx.std(0xa9bf9b,0.8),-0.22,0.86,0.22);
  ctx.cyl(dine,0.055,0.05,0.1,ctx.M.ceramic,0.34,0.82,0.22);
  ctx.box(dine,0.4,0.035,0.3,ctx.M.white,0.3,0.79,-0.28,-0.3);
  function dineChair(x,z,ry){
    var c=new ctx.THREE.Group();c.position.set(x,0,z);c.rotation.y=ry;dining.add(c);
    ctx.box(c,0.52,0.09,0.5,ctx.M.boucle,0,0.46,0,0,0.04);
    ctx.box(c,0.52,0.62,0.1,ctx.M.woodLight,0,0.82,-0.24,0,0.04).rotation.x=-0.08;
    [[-0.21,-0.19],[0.21,-0.19],[-0.21,0.19],[0.21,0.19]].forEach(function(p){
      ctx.cyl(c,0.028,0.024,0.44,ctx.M.woodDark,p[0],0.22,p[1]);
    });
  }
  dineChair(-2.73,3.5,Math.PI/2+0.25);
  dineChair(-0.77,3.5,-Math.PI/2-0.2);
  ctx.marked.dining=[dining];
  /* kitchen runner rug in front of counter */
  var kRug=new ctx.THREE.Mesh(new ctx.THREE.CircleGeometry(1,40),
    ctx.M.rug);
  kRug.rotation.x=-Math.PI/2;kRug.scale.set(0.62,1.75,1);
  kRug.position.set(-4.42,0.033,2.38);kRug.receiveShadow=true;ctx.zone('kitchen').add(kRug);
  /* side table + basket at sofa left end */
  ctx.cyl(ctx.zone('living'),0.32,0.32,0.045,ctx.M.woodLight,-0.52,0.58,0.72,28);
  ctx.cyl(ctx.zone('living'),0.04,0.055,0.56,ctx.M.woodDark,-0.52,0.29,0.72);
  ctx.cyl(ctx.zone('living'),0.05,0.045,0.1,ctx.M.ceramic,-0.62,0.66,0.64);
  ctx.box(ctx.zone('living'),0.34,0.045,0.26,ctx.std(0xb5a6c9,0.9),-0.42,0.625,0.82,0.4);
  ctx.cyl(ctx.zone('bits'),0.27,0.22,0.38,ctx.std(0xd9b98c,0.95),-3.45,0.19,3.72,22);
  ctx.sph(ctx.zone('bits'),0.23,ctx.M.knit,-3.45,0.41,3.72,1,0.62,1);
  ctx.sph(ctx.zone('bits'),0.11,ctx.std(0xe8a56b,1),-3.57,0.5,3.64);
  ctx.sph(ctx.zone('bits'),0.1,ctx.M.sage,-3.32,0.5,3.8);
  /* desk chair rug + corner plant by window */
  var dRug=new ctx.THREE.Mesh(new ctx.THREE.CircleGeometry(1,40),
    ctx.M.rug);
  dRug.rotation.x=-Math.PI/2;dRug.scale.set(1.05,1.35,1);
  dRug.position.set(-4.15,0.031,-2.05);dRug.receiveShadow=true;ctx.zone('desk').add(dRug);
  ctx.plant(ctx.zone('bits'),-5.05,0,-3.72,1.05,0xe8d9bd);
  /* low book stack + cushion near bookshelf front */
  ctx.box(ctx.zone('bits'),0.46,0.07,0.34,ctx.std(0xa9bf9b,0.9),-3.3,0.045,-2.95,0.25);
  ctx.box(ctx.zone('bits'),0.42,0.06,0.31,ctx.std(0xe3cda4,0.9),-3.3,0.11,-2.95,-0.1);
  ctx.box(ctx.zone('bits'),0.38,0.055,0.28,ctx.std(0xd9a08a,0.9),-3.3,0.168,-2.95,0.35);
})();

/* ============ TV: real 3D object, screen faces sofa (-z), back to camera ============ */
ctx.tvGroup=new ctx.THREE.Group();ctx.tvGroup.position.set(1.55,0,3.68);
ctx.tvGroup.userData.act='tv';ctx.zone('living').add(ctx.tvGroup);
/* cabinet */
ctx.box(ctx.tvGroup,2.8,0.42,0.55,ctx.M.woodLight,0,0.29,0,0,0.025);
ctx.box(ctx.tvGroup,2.86,0.05,0.6,ctx.M.wood,0,0.525,0,0,0.015);
ctx.box(ctx.tvGroup,0.95,0.26,0.03,ctx.M.wood,-0.82,0.3,-0.285);
ctx.box(ctx.tvGroup,0.95,0.26,0.03,ctx.M.wood,0.82,0.3,-0.285);
ctx.box(ctx.tvGroup,0.6,0.1,0.03,ctx.M.black,0,0.36,-0.285);
[[-1.3,-0.2],[1.3,-0.2],[-1.3,0.2],[1.3,0.2]].forEach(function(p){
  ctx.box(ctx.tvGroup,0.07,0.1,0.07,ctx.M.woodDark,p[0],0.05,p[1]);
});
ctx.plant(ctx.tvGroup,-1.18,0.55,-0.05,0.75);
ctx.cyl(ctx.tvGroup,0.07,0.1,0.2,ctx.M.ceramic,1.2,0.65,0.02);
ctx.box(ctx.tvGroup,0.34,0.04,0.26,ctx.std(0xe3cda4,0.9),1.2,0.57,0.02,0.2);
ctx.mark('tvStand',ctx.tvGroup);
/* panel with thickness */
ctx.tvPanel=new ctx.THREE.Group();ctx.tvPanel.position.set(0,1.22,-0.02);ctx.tvGroup.add(ctx.tvPanel);
ctx.tvBackMat=ctx.std(0x4b515a,0.55);
ctx.box(ctx.tvPanel,1.98,1.14,0.07,ctx.tvBackMat,0,0,0,0,0.02);
/* gently bulged lower back housing */
ctx.box(ctx.tvPanel,1.5,0.62,0.05,ctx.std(0x434a53,0.6),0,-0.18,0.055,0,0.03);
/* fine vent slots on upper back */
ctx.ventMat=ctx.std(0x22262c,0.8);
for(ctx.vi=0;ctx.vi<9;ctx.vi++)
  ctx.box(ctx.tvPanel,1.15,0.016,0.012,ctx.ventMat,0,0.42-ctx.vi*0.045,0.04).castShadow=false;
/* small spec label, subtle */
ctx.box(ctx.tvPanel,0.3,0.19,0.008,ctx.std(0xd8d5cc,0.85),-0.62,-0.28,0.085).castShadow=false;
/* screen on sofa side */
ctx.tvScreenTex=ctx.canvasTex(512,288,function(g,w,h){
  var gr=g.createLinearGradient(0,0,0,h);
  gr.addColorStop(0,'#a8d8f0');gr.addColorStop(0.55,'#d8ecd9');gr.addColorStop(1,'#8fbf8a');
  g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.fillStyle='#fff3c4';g.beginPath();g.arc(w*0.8,h*0.24,34,0,7);g.fill();
  g.fillStyle='#7fae8e';
  g.beginPath();g.moveTo(0,h);g.quadraticCurveTo(w*0.3,h*0.45,w*0.58,h);g.fill();
  g.fillStyle='#5f9e6e';
  g.beginPath();g.moveTo(w*0.4,h);g.quadraticCurveTo(w*0.72,h*0.5,w,h);g.fill();
  g.fillStyle='#fffaf0';
  g.beginPath();g.ellipse(w*0.24,h*0.22,52,17,0,0,7);g.fill();
  g.beginPath();g.ellipse(w*0.55,h*0.15,40,13,0,0,7);g.fill();
});
ctx.tvScreenMat=new ctx.THREE.MeshStandardMaterial({color:0x14181d,roughness:0.28,
  emissive:0xffffff,emissiveMap:ctx.tvScreenTex,emissiveIntensity:0.04});
ctx.tvScreen=new ctx.THREE.Mesh(new ctx.THREE.PlaneGeometry(1.88,1.04),ctx.tvScreenMat);
ctx.tvScreen.position.set(0,0,-0.038);ctx.tvScreen.rotation.y=Math.PI;ctx.tvPanel.add(ctx.tvScreen);
/* central neck + wide foot resting on cabinet */
ctx.box(ctx.tvGroup,0.16,0.24,0.09,ctx.M.darkMetal,0,0.62,0.03);
ctx.box(ctx.tvGroup,0.72,0.045,0.34,ctx.M.darkMetal,0,0.575,0.0,0,0.015);
ctx.marked.tvStand=ctx.marked.tvStand.concat(ctx.tvGroup.children.slice(-2));
/* cable: drops straight behind panel into cabinet back, no diagonal across top */
(function(){
  var pts=[new ctx.THREE.Vector3(1.72,1.0,3.7),new ctx.THREE.Vector3(1.74,0.8,3.78),
    new ctx.THREE.Vector3(1.75,0.62,3.82),new ctx.THREE.Vector3(1.75,0.53,3.83)];
  var cable=new ctx.THREE.Mesh(new ctx.THREE.TubeGeometry(new ctx.THREE.CatmullRomCurve3(pts),32,0.016,6),
    ctx.std(0x26282c,0.7));
  cable.castShadow=false;ctx.zone('living').add(cable);ctx.marked.cable=[cable];
})();

/* a home of its own: other furniture, at other places */
if(ctx.plan){furnish(ctx);return;}
/* the back wall of the original room and what hangs on it, as one group that
   can be hidden when the room is seen from behind */
ctx.backWallGroup=new ctx.THREE.Group();ctx.room.add(ctx.backWallGroup);
ctx.room.updateMatrixWorld(true);
ctx.room.children.concat(ctx.zone('bits').children).forEach(function(o){
  if(o===ctx.floor||o===ctx.backWallGroup||o===ctx.leftWallGroup||(o.userData&&o.userData.zone))return;
  var b=new ctx.THREE.Box3().setFromObject(o);
  if(b.isEmpty()||b.max.z>-ctx.RD/2+0.75)return;
  if(o===ctx.backWall||b.min.y>1.4||(b.max.y<0.3&&b.max.x-b.min.x>8))ctx.backWallGroup.attach(o);
});

/* the personal touches picked in the style settings */
installProps(ctx);
installLayout(ctx);
}

// Steam over the pot, Zzz sprites and rain/snow outside the window.
export function installParticles(ctx) {
ctx.P_COUNT=320,ctx.pGeo=new ctx.THREE.BufferGeometry(),ctx.pPos=new Float32Array(ctx.P_COUNT*3),ctx.pSeed=[];
for(ctx.pi=0;ctx.pi<ctx.P_COUNT;ctx.pi++)ctx.pSeed.push({z:Math.random(),y:Math.random(),s:0.5+Math.random()});
ctx.pGeo.setAttribute('position',new ctx.THREE.BufferAttribute(ctx.pPos,3));
ctx.rainTex=ctx.canvasTex(32,96,function(g){
  var gr=g.createLinearGradient(0,0,0,96);
  gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(0.5,'rgba(255,255,255,.95)');
  gr.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=gr;g.fillRect(13,0,6,96);
});
ctx.pMat=new ctx.THREE.PointsMaterial({map:ctx.glowTex,color:0xffffff,size:7,sizeAttenuation:false,
  transparent:true,opacity:0,depthWrite:false});
ctx.winParticles=new ctx.THREE.Points(ctx.pGeo,ctx.pMat);ctx.zone('window').add(ctx.winParticles);

}

