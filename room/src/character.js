// character.js -- part of Muse Furball Room (English template).
// Each install* function receives the shared context object (ctx)
// created in main.js; cross-module state lives on ctx so the modules
// can be read and edited independently. Installers run in the order
// main.js calls them, which matches the original single-file page.

// The doll: scale, six-bone skeleton and procedural skin weights.
export function installCharacterCore(ctx) {
/* ============ Mao: A-case true-3D doll ============
   Same character as the approved A sample: embedded GLB (base64 +
   GLTFLoader.parse), texture extracted as data: URI and loaded with a
   plain Image into a hand-built THREE.Texture (no relative paths, no
   blob: URLs), six-bone skeleton, face rigid to the head bone, 20 fur
   shells sharing the skeleton. One doll for every activity; no flat
   pose images anywhere. Scale MAO_S measured against the furniture:
   sofa seat top y=0.60, cushion depth 0.92, inner width between arms
   2.52, arm top 0.89, back top 1.17; bed top 0.68, 1.85 x 3.15.
   Model is 0.982 high / 0.855 wide / 0.597 deep, so at MAO_S she
   stands 1.65 high, 1.44 wide (+fur), 1.00 deep: big like the target
   image, still fits between the sofa arms and on the bed. */
ctx.MAO_S=1.68;
ctx.mao=new ctx.THREE.Group();ctx.scene.add(ctx.mao);
ctx.maoRoot=null,ctx.bones=null,ctx.furLayers=[],ctx.bookGroup=null,ctx.maoLoaded=false;
ctx.spoonGroup=null,ctx.spoonHandle=null,ctx.eyelids=null,ctx.blanketGroup=null;
ctx.blanketFlat=1,ctx.spoonInfo=null; /* blanket starts folded flat at the foot */
ctx.bookK=0,ctx.spoonK=0,ctx.sleepK=0,ctx.sleepStage=0;
ctx.BED_EDGE=[-0.98,-2.42]; /* sit on the bed edge before lying down */
ctx.maoShadow=new ctx.THREE.Mesh(new ctx.THREE.PlaneGeometry(1,1),
  new ctx.THREE.MeshBasicMaterial({map:ctx.blobTex,transparent:true,opacity:0.3,depthWrite:false}));
ctx.maoShadow.rotation.x=-Math.PI/2;ctx.maoShadow.scale.set(1.6,1.15,1);
ctx.maoShadow.renderOrder=2;ctx.scene.add(ctx.maoShadow);

/* bones: body(hips) head armL(+x) armR(-x) legL(+x) legR(-x);
   bind positions in model space (feet y=-0.50, head top y=0.48, face +Z) */
ctx.BONE_POS={body:[0,-0.16,0],head:[0,0.14,0],armL:[0.29,0.0,0],armR:[-0.29,0.0,0],
              legL:[0.12,-0.32,0],legR:[-0.12,-0.32,0]};
ctx.BONE_PARENT={body:null,head:'body',armL:'body',armR:'body',legL:'body',legR:'body'};
ctx.BONE_ORDER=['body','head','armL','armR','legL','legR'];
ctx.boneRel=function boneRel(n){var par=ctx.BONE_PARENT[n]||n;
  return [ctx.BONE_POS[n][0]-ctx.BONE_POS[par][0],
          ctx.BONE_POS[n][1]-ctx.BONE_POS[par][1],
          ctx.BONE_POS[n][2]-ctx.BONE_POS[par][2]];};
ctx.clamp01=function clamp01(v){return Math.min(1,Math.max(0,v));};
ctx.sstep=function sstep(a,b,v){var t=ctx.clamp01((v-a)/(b-a));return t*t*(3-2*t);};
/* procedural smooth skin weights; face (_fur==0, front, upper) is 100%
   head bone, rigid, never deforms (same as the approved sample) */
ctx.computeWeights=function computeWeights(geo){
  var pos=geo.attributes.position,fur=geo.attributes._fur;
  var n=pos.count,idx=new Uint16Array(n*4),wgt=new Float32Array(n*4);
  for(var i=0;i<n;i++){
    var x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),f=fur?fur.getX(i):1;
    var w=[1,0,0,0,0,0];
    if(f<0.05&&y>-0.05&&z>0.08){
      w=[0,1,0,0,0,0];
    }else{
      w[1]=ctx.sstep(0.02,0.20,y)*(1-0.55*ctx.sstep(0.24,0.36,Math.abs(x)));
      var aw=ctx.sstep(0.23,0.35,Math.abs(x))*(1-ctx.sstep(-0.02,0.09,y))*0.96;
      if(x>=0)w[2]=aw;else w[3]=aw;
      /* leg bones carry only legs/feet: transition y -0.40..-0.355
         is 4.6% of model height (was -0.42..-0.27, 15%); everything
         above the belly edge follows the body bone, fur shells share
         this same geometry and weights */
      var legW=(1-ctx.sstep(-0.40,-0.355,y))*0.97;
      var side=ctx.sstep(-0.035,0.035,x);
      w[4]=legW*side;w[5]=legW*(1-side);
      w[0]=Math.max(0,1-w[1]-w[2]-w[3]-w[4]-w[5]);
    }
    var pairs=w.map(function(v,k){return [v,k];})
      .sort(function(a,b){return b[0]-a[0];}).slice(0,4);
    var sum=pairs.reduce(function(s,p){return s+p[0];},0)||1;
    pairs.forEach(function(p,k){idx[i*4+k]=p[1];wgt[i*4+k]=p[0]/sum;});
  }
  geo.setAttribute('skinIndex',new ctx.THREE.Uint16BufferAttribute(idx,4));
  geo.setAttribute('skinWeight',new ctx.THREE.Float32BufferAttribute(wgt,4));
};
/* fur shells: maoqiu-fur.js shader, SkinnedMesh sharing the skeleton,
   displacement at begin_vertex (before skinning) */
}

// Gait constants, book / spoon / eyelid props and the cloth blanket.
export function installCharacterProps(ctx) {
ctx.WALK_T=0.52/1.5,ctx.LEG_A=0.44,ctx.HIP_TO_FOOT=0.18;
ctx.WALK_VMAX=2*ctx.HIP_TO_FOOT*Math.sin(ctx.LEG_A)/(ctx.WALK_T/2)*ctx.MAO_S; /* room units/s */
ctx.tri=function tri(p){return (2/Math.PI)*Math.asin(0.92*Math.sin(2*Math.PI*p));};

/* book prop, attached to the body bone so it follows her hands/body.
   Open book: two panels hinged at the spine, outer edges angled back
   toward her paws (hand tips reach about x=+-0.24, z=0.22 in model
   space), pages facing her, decorated covers facing the room. It
   rests against her belly fur instead of floating in front of it. */
ctx.buildBook=function buildBook(){
  ctx.bookGroup=new ctx.THREE.Group();
  function coverTex(motif){
    return ctx.canvasTex(160,208,function(g,w,h){
      g.fillStyle='#8fae94';g.fillRect(0,0,w,h);
      g.strokeStyle='rgba(255,250,240,.85)';g.lineWidth=4;
      g.strokeRect(12,12,w-24,h-24);
      if(motif){
        g.fillStyle='#fff3d6';
        g.beginPath();g.arc(w/2,78,30,0,Math.PI*2);g.fill();
        g.fillStyle='#8fae94';
        g.beginPath();g.arc(w/2+14,68,26,0,Math.PI*2);g.fill();
        g.fillStyle='rgba(255,250,240,.9)';
        g.fillRect(w/2-34,132,68,7);g.fillRect(w/2-24,150,48,7);
      }
    });
  }
  function pageTex(){
    return ctx.canvasTex(160,208,function(g,w,h){
      g.fillStyle='#fffaf0';g.fillRect(0,0,w,h);
      g.fillStyle='#e8893a';g.fillRect(20,22,56,10);
      g.fillStyle='rgba(138,111,92,.8)';
      for(var y=54;y<h-26;y+=20)g.fillRect(20,y,w-40,6);
    });
  }
  [-1,1].forEach(function(s){
    var panel=new ctx.THREE.Group();
    panel.rotation.y=s*0.25; /* outer edge back toward the paw */
    ctx.bookGroup.add(panel);
    ctx.box(panel,0.235,0.30,0.018,ctx.std(0x7d9c84,0.85),s*0.1175,0,0.004,0,0.006);
    var cover=new ctx.THREE.Mesh(new ctx.THREE.PlaneGeometry(0.225,0.29),
      new ctx.THREE.MeshStandardMaterial({map:coverTex(s>0),roughness:0.85}));
    cover.position.set(s*0.1175,0,0.0145);panel.add(cover);
    ctx.box(panel,0.22,0.285,0.014,ctx.std(0xfff6e6,0.95),s*0.11,0,-0.008,0,0.004);
    var pages=new ctx.THREE.Mesh(new ctx.THREE.PlaneGeometry(0.21,0.275),
      new ctx.THREE.MeshStandardMaterial({map:pageTex(),roughness:0.95}));
    pages.position.set(s*0.108,0,-0.016);pages.rotation.y=Math.PI;
    panel.add(pages);
  });
  var spine=ctx.cyl(ctx.bookGroup,0.013,0.013,0.30,ctx.std(0x6d8a72,0.85),0,0,0.01);
  spine.castShadow=false;
  /* model-space centre (0,-0.03,0.285): in front of the belly, top
     edge below her chin, side edges where her paws land */
  ctx.bookGroup.position.set(0,0.13,0.285);
  ctx.bookGroup.rotation.x=0.22;
  ctx.bookGroup.visible=false;
  ctx.bones.body.add(ctx.bookGroup);
};

/* ladle spoon in her camera-side paw, attached to the arm bone so it
   follows the stirring motion; no flat backdrop, just the 3D prop */
ctx.buildSpoon=function buildSpoon(){
  /* world-space ladle: bowl stays in the pot circling slowly, the
     handle points diagonally up to her paw (aimed every frame) */
  ctx.spoonGroup=new ctx.THREE.Group();
  /* short handle (was 1.05, its end stopped by her face): 0.68 long,
     tilted outward to her raised paw; the frame loop stretches it the
     last few cm so the end lands exactly in her palm, never longer
     than the bowl-to-paw distance and never near her face */
  ctx.spoonHandle=ctx.cyl(ctx.spoonGroup,0.034,0.038,0.68,ctx.std(0x8a5a2e,0.6),0,0.34,0);
  ctx.spoonHandle.castShadow=false;
  var bowl=ctx.sph(ctx.spoonGroup,0.11,ctx.std(0xf2e6c8,0.5),0,0,0,1,0.42,1.4);
  bowl.castShadow=false;
  ctx.spoonGroup.visible=false;
  ctx.scene.add(ctx.spoonGroup);
};
/* closed eyes for sleeping: a soft skin-toned lid with a dark lash
   arc over each painted eye. The two eyes are not symmetric on the
   model, so each has its own centre, face normal and skin colour,
   all measured from the mesh and texture in head-bone space. Swap
   these values when you swap the character. The texture is untouched. */
ctx.EYES=[
  {pos:[-0.0801,0.0946,0.2261],normal:[-0.473,-0.073,0.878],skin:0xf7cfac},
  {pos:[0.1084,0.0983,0.2055],normal:[0.662,0.008,0.749],skin:0xdcb48c}
];
ctx.buildEyelids=function buildEyelids(){
  ctx.eyelids=new ctx.THREE.Group();
  var lashMat=ctx.std(0x7a5a40,0.8);lashMat.transparent=true;
  ctx.eyelids.userData.mats=[lashMat];
  ctx.EYES.forEach(function(e){
    /* the group faces along the skin normal, so the lid hugs the face
       and covers the eye from every camera angle */
    var g=new ctx.THREE.Group(),n=new ctx.THREE.Vector3().fromArray(e.normal);
    g.position.fromArray(e.pos);
    g.rotation.set(-Math.asin(n.y),Math.atan2(n.x,n.z),0,'YXZ');
    var lidMat=ctx.std(e.skin,0.95);lidMat.transparent=true;
    ctx.eyelids.userData.mats.push(lidMat);
    var lid=ctx.sph(g,0.029,lidMat,0,0,0,1,1,0.3);
    lid.castShadow=false;
    var lash=new ctx.THREE.Mesh(new ctx.THREE.TorusGeometry(0.021,0.0028,8,24,Math.PI*0.85),
      lashMat);
    lash.position.set(0,0.004,0.0075);
    lash.rotation.z=Math.PI+Math.PI*0.075;
    lash.castShadow=false;g.add(lash);
    ctx.eyelids.add(g);
  });
  ctx.eyelids.visible=false;
  ctx.bones.head.add(ctx.eyelids);
};
/* Green blanket: a 40x40 sheet whose every vertex is recomputed
   each frame from Mao's body as it is right now -- never a stored
   sleeping shape rotated/scaled as a shell (that arched hollow over
   the bed on waking, one corner poking past the mattress).
   Height rule for every grid point:
     y <= max(current body surface, bed surface) + BLANKET_THICK
   The body surface is the top of an ellipsoid fitted to her torso
   in the body bone's current world frame, so as she sits up the
   sheet slides down her body (its head edge travels toward the
   foot, pooling over her legs) and wherever her body has left,
   that part of the sheet is already resting on the mattress.
   Points past the bed edge drape down the bed side instead of
   sticking out. Lying down reverses it: the sheet is pulled up
   over her as she reclines. Folded, it rests flat at the foot.
   The ellipsoid dome is naturally rounded (no tent peak), and a
   smooth cap near the head keeps the top edge below her face
   while still covering her whole body, belly included. */
ctx.BLANKET_THICK=0.05,ctx.blanketInfo=null,ctx.blanketFoldCur=null;
ctx.buildBlanket=function buildBlanket(){
  ctx.blanketGroup=new ctx.THREE.Group();
  var sageKnit=new ctx.THREE.MeshStandardMaterial({map:ctx.knitTex,color:ctx.M.blanket.color,
    roughness:1,side:ctx.THREE.DoubleSide});
  ctx.blanketGroup.userData.mat=sageKnit;
  var NX=40,NZ=40;
  ctx.blanketGroup.userData.NX=NX;ctx.blanketGroup.userData.NZ=NZ;
  var posArr=new Float32Array((NX+1)*(NZ+1)*3);
  var uvArr=[],idxArr=[];
  for(var j=0;j<=NZ;j++)for(var i=0;i<=NX;i++)uvArr.push(i/NX*3,j/NZ*3);
  for(var j3=0;j3<NZ;j3++)for(var i3=0;i3<NX;i3++){
    var a=j3*(NX+1)+i3,b=a+1,c=a+NX+1,d=c+1;
    idxArr.push(a,c,b,b,c,d);
  }
  var geo=new ctx.THREE.BufferGeometry();
  geo.setAttribute('position',new ctx.THREE.BufferAttribute(posArr,3));
  geo.setAttribute('uv',new ctx.THREE.Float32BufferAttribute(uvArr,2));
  geo.setIndex(idxArr);
  var sheet=new ctx.THREE.Mesh(geo,sageKnit);
  sheet.castShadow=true;sheet.receiveShadow=true;sheet.frustumCulled=false;
  ctx.blanketGroup.add(sheet);
  ctx.blanketGroup.userData.sheet=sheet;
  ctx.zone('bed').add(ctx.blanketGroup); /* moves along with the bed */
};
/* bed surface height at (x,z): duvet / foot throw / mattress tops;
   outside the mattress the surface falls away down the bed side,
   so a blanket point past the edge drapes instead of hovering */
ctx.bedTopY=function bedTopY(x,z){
  var top=-9;
  if(x>=-1.24&&x<=0.54&&z>=-3.10&&z<=-0.80)top=Math.max(top,0.68); /* duvet */
  if(x>=-1.25&&x<=0.55&&z>=-1.30&&z<=-0.60)top=Math.max(top,0.71); /* foot throw */
  if(x>=-1.21&&x<=0.51&&z>=-3.72&&z<=-0.72)top=Math.max(top,0.65); /* mattress */
  if(top>-9)return top;
  var dx=Math.max(-1.21-x,0,x-0.51),dz=Math.max(-3.72-z,0,z+0.72);
  return Math.max(0.06,0.65-2.4*Math.hypot(dx,dz));
};
ctx.updateBlanket=function updateBlanket(dt){
  if(!ctx.blanketGroup||!ctx.bones)return;
  var NX=ctx.blanketGroup.userData.NX,NZ=ctx.blanketGroup.userData.NZ;
  var sheet=ctx.blanketGroup.userData.sheet;
  /* how lying-down she is right now drives cover <-> folded: the
     sheet follows her torso, not a timer */
  var lyingK=ctx.sstep(0.30,1.30,-ctx.poseCur.bodyRX);
  /* the sheet follows her torso with a little cloth lag, so on
     waking it slides down her body and pools over her legs before
     settling at the foot, instead of snapping there as she sits */
  var foldTarget=1-lyingK;
  if(ctx.blanketFoldCur===null)ctx.blanketFoldCur=foldTarget;
  ctx.blanketFoldCur+=(foldTarget-ctx.blanketFoldCur)*Math.min(1,(dt||0.016)*2.0);
  if(Math.abs(foldTarget-ctx.blanketFoldCur)<0.001)ctx.blanketFoldCur=foldTarget;
  var foldK=ctx.blanketFoldCur;
  ctx.blanketFlat=foldK;
  /* current torso ellipsoid from the body bone's world frame.
     Centre model (0,-0.20,0); radii model (0.50,0.56,0.31) --
     wide and long enough that the dome slopes down to the mattress
     at the sheet edges and covers her feet, belly top y~1.52. */
  ctx.mao.updateMatrixWorld(true);
  var toBed=ctx.zone('bed').matrixWorld.clone().invert();
  var C=ctx.bones.body.localToWorld(new ctx.THREE.Vector3(0,-0.04,0)).applyMatrix4(toBed);
  var me=ctx.bones.body.matrixWorld.elements;
  var axes=[],radii=[0.50*ctx.MAO_S,0.56*ctx.MAO_S,0.31*ctx.MAO_S];
  for(var ai=0;ai<3;ai++){
    var ax=new ctx.THREE.Vector3(me[ai*4],me[ai*4+1],me[ai*4+2]).transformDirection(toBed);
    axes.push(ax);
  }
  /* quadratic coefficients for ellipsoid top at a given (x,z) */
  var qa=0;
  for(var qi=0;qi<3;qi++)qa+=Math.pow(axes[qi].y/radii[qi],2);
  var hs=[],sup=[],bod=[],capd=[],xs=[],zs=[];
  var maxExcess=-9,peakY=-9;
  for(var iz=0;iz<=NZ;iz++){
    hs.push([]);sup.push([]);bod.push([]);capd.push([]);xs.push([]);zs.push([]);
    var v=iz/NZ;
    var coverZ=-3.04+1.74*v,foldZ=-1.42+0.64*v;
    var z=coverZ+(foldZ-coverZ)*foldK;
    for(var ix=0;ix<=NX;ix++){
      var u=ix/NX;
      var coverX=-1.20+1.70*u,foldX=-1.13+1.56*u;
      var x=coverX+(foldX-coverX)*foldK;
      xs[iz].push(x);zs[iz].push(z);
      /* body surface top at (x,z), or -9 where her body is not */
      var qb=0,qc=-1;
      for(var ei=0;ei<3;ei++){
        var alpha=(x-C.x)*axes[ei].x-C.y*axes[ei].y+(z-C.z)*axes[ei].z;
        qb+=2*alpha*axes[ei].y/(radii[ei]*radii[ei]);
        qc+=alpha*alpha/(radii[ei]*radii[ei]);
      }
      var disc=qb*qb-4*qa*qc;
      var bodyTop=disc>=0?(-qb+Math.sqrt(disc))/(2*qa):-9;
      var bed=ctx.bedTopY(x,z);
      var support=Math.max(bodyTop,bed);
      /* folded layers add a gentle rounded stack, still inside the
         thickness budget; the covering sheet hugs the body */
      var foldBump=0.025*foldK*Math.pow(Math.sin(Math.PI*u),0.8)*
        Math.pow(Math.sin(Math.PI*v),0.8);
      var y=Math.max(bodyTop+ctx.BLANKET_THICK,bed+0.025+foldBump);
      /* head-end cap: top edge tucks below her face, smoothly */
      var capped=false;
      if(lyingK>0.001){
        var capY=1.58-0.44*(1-ctx.sstep(-3.02,-2.60,z));
        var capBlend=capY+(1-lyingK)*0.35;
        if(y>capBlend){y=capBlend;capped=true;}
      }
      hs[iz].push(y);sup[iz].push(support);bod[iz].push(bodyTop);
      capd[iz].push(capped);
    }
  }
  /* one light smoothing pass for a soft cloth read, then clamp back
     inside the height rule so no point can hover above its support;
     uncapped points over her body keep enough clearance for fur */
  /* as she sits up the sheet must slide down to her lap, not climb
     her upright torso: cap its height by how folded it is (the
     torso simply emerges through it, like a real blanket) */
  var blanketCapY=1.60-0.55*foldK;
  var pos=sheet.geometry.attributes.position;
  for(var j2=0;j2<=NZ;j2++)for(var i2=0;i2<=NX;i2++){
    var y0=hs[j2][i2],sum=0,cnt=0;
    if(i2>0){sum+=hs[j2][i2-1];cnt++;}
    if(i2<NX){sum+=hs[j2][i2+1];cnt++;}
    if(j2>0){sum+=hs[j2-1][i2];cnt++;}
    if(j2<NZ){sum+=hs[j2+1][i2];cnt++;}
    var y=y0+0.22*(sum/cnt-y0);
    y=Math.min(y,sup[j2][i2]+ctx.BLANKET_THICK);
    if(!capd[j2][i2]&&bod[j2][i2]>-9)
      y=Math.max(y,Math.min(bod[j2][i2]+0.04,sup[j2][i2]+ctx.BLANKET_THICK));
    y=Math.max(y,ctx.bedTopY(xs[j2][i2],zs[j2][i2])+0.02);
    y=Math.min(y,blanketCapY);
    var excess=y-sup[j2][i2];
    if(excess>maxExcess)maxExcess=excess;
    if(y>peakY)peakY=y;
    var idx=j2*(NX+1)+i2;
    pos.setXYZ(idx,xs[j2][i2],y,zs[j2][i2]);
  }
  pos.needsUpdate=true;
  sheet.geometry.computeVertexNormals();
  ctx.blanketInfo={foldK:Math.round(foldK*1000)/1000,
    lyingK:Math.round(lyingK*1000)/1000,
    maxExcess:Math.round(maxExcess*10000)/10000,thick:ctx.BLANKET_THICK,
    peakY:Math.round(peakY*1000)/1000,
    topEdgeZ:Math.round(zs[0][NX>>1]*1000)/1000};
};

ctx.maoLoadFailed=false,ctx.maoTexReady=false,ctx.maoPending=null;
}

// Loads the GLB doll, extracts its texture as a data: URI, builds the rig.
export function installCharacterLoad(ctx) {
ctx.failMaoLoad=function failMaoLoad(msg){
  if(ctx.maoLoadFailed)return;ctx.maoLoadFailed=true;
  var ld=document.getElementById('loading');
  if(ld){ld.classList.remove('hide');ld.textContent=msg;}
  ctx.errBox.style.display='block';ctx.errBox.textContent=msg;
};
ctx.maoLoadTimer=setTimeout(function(){
  if(!ctx.maoLoaded)ctx.failMaoLoad('The doll took too long to load. Please refresh the page.');
},25000);
ctx.onMaoModel=function onMaoModel(gltf,texture){
  clearTimeout(ctx.maoLoadTimer);
  var src=null;gltf.scene.traverse(function(o){if(o.isMesh)src=o;});
  if(!src){ctx.failMaoLoad('Model failed to load: doll mesh not found.');return;}
  var geo=src.geometry,mat=src.material;
  mat.map=texture;mat.needsUpdate=true; /* before fur clones: every shell shares it */
  ctx.computeWeights(geo);
  ctx.bones={};
  ctx.BONE_ORDER.forEach(function(n){var b=new ctx.THREE.Bone();b.name=n;ctx.bones[n]=b;});
  ctx.BONE_ORDER.forEach(function(n){
    var par=ctx.BONE_PARENT[n];
    if(par){var r=ctx.boneRel(n);ctx.bones[n].position.set(r[0],r[1],r[2]);ctx.bones[par].add(ctx.bones[n]);}
    else ctx.bones[n].position.set(ctx.BONE_POS[n][0],ctx.BONE_POS[n][1],ctx.BONE_POS[n][2]);
  });
  ctx.maoRoot=new ctx.THREE.Group();
  ctx.maoRoot.scale.setScalar(ctx.MAO_S);
  ctx.maoRoot.position.y=0.4995*ctx.MAO_S; /* feet rest on mao origin (floor) */
  ctx.mao.add(ctx.maoRoot);ctx.maoRoot.add(ctx.bones.body);
  ctx.maoRoot.updateMatrixWorld(true);
  var skeleton=new ctx.THREE.Skeleton(ctx.BONE_ORDER.map(function(n){return ctx.bones[n];}));
  var body=new ctx.THREE.SkinnedMesh(geo,mat);
  body.castShadow=true;body.frustumCulled=false;
  ctx.maoRoot.add(body);body.bind(skeleton);
  var N=ctx.SOFTWARE_GL?10:20; /* 10 = floor, software GL only; real GPUs get 20 */
  for(var i=1;i<=N;i++){
    var fm=new ctx.THREE.SkinnedMesh(geo,ctx.furMaterial(mat,i/N,0.022));
    fm.frustumCulled=false;fm.raycast=function(){};
    ctx.maoRoot.add(fm);fm.bind(skeleton);
    ctx.furLayers.push(fm);
  }
  ctx.buildBook();ctx.buildSpoon();ctx.buildEyelids();ctx.buildBlanket();
  ctx.maoLoaded=true;
    /* for a room's own changes, see #my-changes in index.html */
    setTimeout(function(){window.dispatchEvent(new CustomEvent('furball-room-ready',{detail:ctx}));},0);
  window.__maoqiu={root:ctx.maoRoot,bones:ctx.bones,furLayers:ctx.furLayers,
    scale:ctx.MAO_S,WALK_T:ctx.WALK_T,WALK_VMAX:ctx.WALK_VMAX,tex:window.__texInfo||null};
  document.getElementById('loading').classList.add('hide');
  ctx.renderer.shadowMap.needsUpdate=true;
};
ctx.bytesToB64=function bytesToB64(bytes){
  var out='',CH=0x8000;
  for(var i=0;i<bytes.length;i+=CH)
    out+=String.fromCharCode.apply(null,bytes.subarray(i,Math.min(i+CH,bytes.length)));
  return btoa(out);
};
/* Split the GLB: pull the embedded JPEG out as a data: URI and rebuild
   the GLB with texture references removed, so GLTFLoader.parse can
   never trigger a blob: image load (some embedded page environments
   block blob: images, which once produced an all-white doll). The doll
   is only shown once model AND texture are ready; failure shows an
   error instead of a white model. */
ctx.prepareModel=function prepareModel(bytes){
  var dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  if(dv.getUint32(0,true)!==0x46546C67)throw new Error('Invalid model format');
  var jsonLen=dv.getUint32(12,true);
  var json=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+jsonLen)));
  var binStart=20+jsonLen,binLen=dv.getUint32(binStart,true),binData=binStart+8;
  var img=json.images&&json.images[0];
  if(!img||img.bufferView===undefined)throw new Error('No texture found in the model');
  var bv=json.bufferViews[img.bufferView];
  var texOff=binData+(bv.byteOffset||0);
  var texBytes=bytes.subarray(texOff,texOff+bv.byteLength);
  var mime=img.mimeType||'image/jpeg';
  var texDataUri='data:'+mime+';base64,'+ctx.bytesToB64(texBytes);
  delete json.images;delete json.textures;delete json.samplers;
  (json.materials||[]).forEach(function(m){
    if(m.pbrMetallicRoughness){
      delete m.pbrMetallicRoughness.baseColorTexture;
      delete m.pbrMetallicRoughness.metallicRoughnessTexture;
    }
    delete m.normalTexture;delete m.occlusionTexture;delete m.emissiveTexture;
  });
  var newJson=new TextEncoder().encode(JSON.stringify(json));
  var pad=(4-(newJson.length%4))%4,jsonChunkLen=newJson.length+pad;
  var total=12+8+jsonChunkLen+8+binLen;
  var out=new Uint8Array(total),odv=new DataView(out.buffer);
  odv.setUint32(0,0x46546C67,true);odv.setUint32(4,2,true);odv.setUint32(8,total,true);
  odv.setUint32(12,jsonChunkLen,true);odv.setUint32(16,0x4E4F534A,true);
  out.set(newJson,20);
  for(var i=0;i<pad;i++)out[20+newJson.length+i]=0x20;
  out.set(bytes.subarray(binStart,binStart+8+binLen),20+jsonChunkLen);
  return {glb:out.buffer,texDataUri:texDataUri,texBytes:texBytes.length,mime:mime};
};
ctx.maybeStartMao=function maybeStartMao(){
  if(ctx.maoLoadFailed||!ctx.maoTexReady||!ctx.maoPending||!ctx.maoPending.gltf)return;
  var p=ctx.maoPending;ctx.maoPending=null;
  ctx.onMaoModel(p.gltf,p.texture);
};
/* The doll GLB is a plain file (public/assets/maoqiu-3d.glb, passed
   in as ctx.dollUrl). To use your own doll, replace that file -- see
   README "Swap the doll" for the expected model format. */
ctx.loadDollBytes=function loadDollBytes(){
  /* the single-file build embeds the doll as base64 text */
  var embedded=document.getElementById('doll-glb');
  if(embedded)return Promise.resolve(
    Uint8Array.from(atob(embedded.textContent),function(ch){return ch.charCodeAt(0);}));
  return fetch(ctx.dollUrl).then(function(r){
    if(!r.ok)throw new Error('HTTP '+r.status+' for '+ctx.dollUrl);
    return r.arrayBuffer();
  });
};
ctx.loadDollBytes().then(function(buf){
  var prep=ctx.prepareModel(new Uint8Array(buf));
  var imgEl=new Image();
  imgEl.onload=function(){
    var tex=new ctx.THREE.Texture(imgEl);
    tex.flipY=false;
    tex.colorSpace=ctx.THREE.SRGBColorSpace;
    tex.magFilter=ctx.THREE.LinearFilter;
    tex.minFilter=ctx.THREE.LinearMipmapLinearFilter;
    tex.anisotropy=Math.min(8,ctx.renderer.capabilities.getMaxAnisotropy());
    tex.needsUpdate=true;
    window.__texInfo={source:'data:',mime:prep.mime,bytes:prep.texBytes,
      width:imgEl.naturalWidth,height:imgEl.naturalHeight};
    ctx.maoPending=ctx.maoPending||{};ctx.maoPending.texture=tex;
    ctx.maoTexReady=true;ctx.maybeStartMao();
  };
  imgEl.onerror=function(){ctx.failMaoLoad('The doll texture failed to load. Please refresh the page.');};
  imgEl.src=prep.texDataUri;
  new ctx.THREE.GLTFLoader().parse(prep.glb,'',function(gltf){
    ctx.maoPending=ctx.maoPending||{};ctx.maoPending.gltf=gltf;ctx.maybeStartMao();
  },function(e){
    ctx.failMaoLoad('Model failed to load: '+(e&&e.message?e.message:e));
  });
}).catch(function(e){
  ctx.failMaoLoad('Model failed to load: '+(e&&e.message?e.message:e));
});

/* steam over pot */
ctx.glowTex=ctx.canvasTex(128,128,function(g){
  var gr=g.createRadialGradient(64,64,3,64,64,62);
  gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(0.4,'rgba(255,255,255,.4)');
  gr.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=gr;g.fillRect(0,0,128,128);
});
ctx.steamSprites=[];
for(ctx.si=0;ctx.si<10;ctx.si++){
  ctx.sm=new ctx.THREE.SpriteMaterial({map:ctx.glowTex,color:0xffffff,transparent:true,opacity:0,depthWrite:false});
  ctx.sp=new ctx.THREE.Sprite(ctx.sm);ctx.sp.userData.phase=ctx.si/10;ctx.scene.add(ctx.sp);ctx.steamSprites.push(ctx.sp);
}
/* Zzz */
ctx.zzzTex=ctx.canvasTex(160,160,function(g){
  g.fillStyle='#7a6aa8';g.font='700 96px system-ui,sans-serif';
  g.textAlign='center';g.textBaseline='middle';g.fillText('Z',80,86);
});
ctx.zzzSprites=[];
for(ctx.zi=0;ctx.zi<3;ctx.zi++){
  ctx.zm=new ctx.THREE.SpriteMaterial({map:ctx.zzzTex,transparent:true,opacity:0,depthWrite:false});
  ctx.zs=new ctx.THREE.Sprite(ctx.zm);ctx.zs.userData.phase=ctx.zi/3;ctx.scene.add(ctx.zs);ctx.zzzSprites.push(ctx.zs);
}
/* rain / snow outside window */
}

