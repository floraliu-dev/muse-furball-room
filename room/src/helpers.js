// helpers.js -- part of Muse Furball Room (English template).
// Each install* function receives the shared context object (ctx)
// created in main.js; cross-module state lives on ctx so the modules
// can be read and edited independently. Installers run in the order
// main.js calls them, which matches the original single-file page.

import { applyColors } from './style.js';
import { installZones } from './zones.js';

// Canvas textures, materials and small geometry helpers shared by the room.
export function installHelpers(ctx) {
/* ============ helpers ============ */
ctx.canvasTex=function canvasTex(w,h,draw,rx,ry){
  var c=document.createElement('canvas');c.width=w;c.height=h;
  draw(c.getContext('2d'),w,h);
  var t=new ctx.THREE.CanvasTexture(c);
  t.colorSpace=ctx.THREE.SRGBColorSpace;t.anisotropy=4;
  if(rx){t.wrapS=t.wrapT=ctx.THREE.RepeatWrapping;t.repeat.set(rx,ry||rx);}
  return t;
};
ctx.texLoaded=0;
ctx.fileTex=function fileTex(url,rx,ry){
  var t=new ctx.THREE.TextureLoader().load(url,function(){ctx.texLoaded++;});
  t.colorSpace=ctx.THREE.SRGBColorSpace;t.anisotropy=4;
  if(rx){t.wrapS=t.wrapT=ctx.THREE.RepeatWrapping;t.repeat.set(rx,ry||rx);}
  return t;
};
ctx.std=function std(color,rough,extra){
  var m=new ctx.THREE.MeshStandardMaterial({color:color,roughness:rough==null?0.85:rough,metalness:0});
  if(extra)for(var k in extra){if(k==='emissive')m.emissive.setHex(extra[k]);else m[k]=extra[k];}
  return m;
};
ctx.room=new ctx.THREE.Group();ctx.scene.add(ctx.room);
installZones(ctx);
ctx.add=function add(parent,mesh,x,y,z,ry){
  mesh.position.set(x||0,y||0,z||0);
  if(ry)mesh.rotation.y=ry;
  mesh.castShadow=true;mesh.receiveShadow=true;
  parent.add(mesh);return mesh;
};
ctx.box=function box(parent,w,h,d,mat,x,y,z,ry,r){
  if(!r&&Math.min(w,h,d)>0.08&&Math.max(w,h,d)<3.7)r=Math.min(0.028,Math.min(w,h,d)*0.22);
  var geo=r?new ctx.THREE.RoundedBoxGeometry(w,h,d,2,r):new ctx.THREE.BoxGeometry(w,h,d);
  return ctx.add(parent,new ctx.THREE.Mesh(geo,mat),x,y,z,ry);
};
ctx.cyl=function cyl(parent,rt,rb,h,mat,x,y,z,seg){
  return ctx.add(parent,new ctx.THREE.Mesh(new ctx.THREE.CylinderGeometry(rt,rb,h,seg||18),mat),x,y,z);
};
ctx.sph=function sph(parent,r,mat,x,y,z,sx,sy,sz){
  var m=ctx.add(parent,new ctx.THREE.Mesh(new ctx.THREE.SphereGeometry(r,28,22),mat),x,y,z);
  m.scale.set(sx||1,sy||1,sz||1);return m;
};
ctx.capsule=function capsule(parent,r,len,mat,x,y,z){
  return ctx.add(parent,new ctx.THREE.Mesh(new ctx.THREE.CapsuleGeometry(r,len,5,14),mat),x,y,z);
};

/* procedural textures */
ctx.floorTex=ctx.canvasTex(512,512,function(g,w,h){
  g.fillStyle='#e6b982';g.fillRect(0,0,w,h);
  for(var i=0;i<6;i++){
    var y=i*h/6,sh=240+((i*37)%12)-6;
    g.fillStyle='rgb('+sh+','+(sh-38)+','+(sh-88)+')';
    g.fillRect(0,y,w,h/6-2);
    g.strokeStyle='rgba(160,105,55,.32)';g.lineWidth=2;
    g.beginPath();g.moveTo(0,y+h/6-2);g.lineTo(w,y+h/6-2);g.stroke();
    var jx=(i*197)%w;
    g.beginPath();g.moveTo(jx,y);g.lineTo(jx,y+h/6-2);g.stroke();
    g.strokeStyle='rgba(180,125,70,.18)';g.lineWidth=1.4;
    for(var j=0;j<7;j++){
      var gy=y+8+((i*53+j*29)%(h/6-16));
      g.beginPath();g.moveTo(0,gy);
      g.bezierCurveTo(w*0.3,gy+3,w*0.6,gy-3,w,gy+2);g.stroke();
    }
  }
},3.2,2.3);
ctx.knitTex=ctx.canvasTex(256,256,function(g,w,h){
  g.fillStyle='#f0dfc2';g.fillRect(0,0,w,h);
  g.strokeStyle='rgba(196,158,105,.7)';g.lineWidth=5;g.lineCap='round';
  for(var y=10;y<h;y+=24)for(var x=6;x<w;x+=24){
    g.beginPath();g.moveTo(x,y);g.lineTo(x+10,y+13);g.lineTo(x+20,y);g.stroke();
  }
},2,2);
ctx.rugTex=ctx.canvasTex(256,256,function(g,w,h){
  g.fillStyle='#f3e7d2';g.fillRect(0,0,w,h);
  for(var i=0;i<5200;i++){
    g.fillStyle='rgba('+(205+Math.random()*40|0)+','+(178+Math.random()*34|0)+','+(138+Math.random()*30|0)+',.55)';
    g.fillRect(Math.random()*w,Math.random()*h,2.4,2.4);
  }
},3,3);
ctx.boucleTex=ctx.canvasTex(256,256,function(g,w,h){
  g.fillStyle='#f6ecdb';g.fillRect(0,0,w,h);
  for(var i=0;i<3400;i++){
    g.strokeStyle='rgba('+(214+Math.random()*34|0)+','+(192+Math.random()*30|0)+','+(158+Math.random()*28|0)+',.8)';
    g.lineWidth=1.6;
    g.beginPath();g.arc(Math.random()*w,Math.random()*h,2.6,0,5);g.stroke();
  }
},2,2);
/* soft contact-shadow blob texture (grounds furniture on the floor) */
ctx.blobTex=ctx.canvasTex(128,128,function(g){
  var gr=g.createRadialGradient(64,64,4,64,64,62);
  gr.addColorStop(0,'rgba(90,58,30,0.85)');gr.addColorStop(0.65,'rgba(90,58,30,0.38)');
  gr.addColorStop(1,'rgba(90,58,30,0)');
  g.fillStyle=gr;g.fillRect(0,0,128,128);
});
ctx.contactShadow=function contactShadow(x,z,sx,sz,opacity,parent){
  var m=new ctx.THREE.Mesh(new ctx.THREE.PlaneGeometry(1,1),
    new ctx.THREE.MeshBasicMaterial({map:ctx.blobTex,transparent:true,opacity:opacity||0.32,depthWrite:false}));
  m.rotation.x=-Math.PI/2;m.scale.set(sx,sz,1);m.position.set(x,0.042,z);
  m.renderOrder=1;(parent||ctx.room).add(m);return m;
};

ctx.M={
  wall:ctx.std(0xf7ead2,0.96),wallSide:ctx.std(0xefdcbc,0.96),
  floor:new ctx.THREE.MeshStandardMaterial({map:ctx.floorTex,roughness:0.7}),
  slab:ctx.std(0xe4bd86,0.8),
  wood:ctx.std(0xdfb47e,0.66),woodLight:ctx.std(0xecc894,0.66),woodDark:ctx.std(0xc99a5f,0.7),
  white:ctx.std(0xfffaf0,0.9),cream:ctx.std(0xf8ecd6,0.95),
  boucle:new ctx.THREE.MeshStandardMaterial({map:ctx.boucleTex,roughness:1}),
  knit:new ctx.THREE.MeshStandardMaterial({map:ctx.knitTex,roughness:1}),
  sage:ctx.std(0xa9bf9b,0.95),leaf:ctx.std(0xa9bf9b,0.95),blanket:ctx.std(0xa9bf9b,1),
  rug:new ctx.THREE.MeshStandardMaterial({map:ctx.rugTex,roughness:1}),
  green:ctx.std(0x5f9e57,0.9),greenDark:ctx.std(0x3f7d43,0.9),
  metal:ctx.std(0xc9ced4,0.32,{metalness:0.78}),darkMetal:ctx.std(0x3c4148,0.45,{metalness:0.5}),
  black:ctx.std(0x23262b,0.55),ceramic:ctx.std(0xffffff,0.32),
  counter:ctx.std(0xf3e3c8,0.5)
};
applyColors(ctx);

}

