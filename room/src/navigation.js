// navigation.js -- part of Muse Furball Room (English template).
// Each install* function receives the shared context object (ctx)
// created in main.js; cross-module state lives on ctx so the modules
// can be read and edited independently. Installers run in the order
// main.js calls them, which matches the original single-file page.

// Walkway graph, obstacle map and A* pathfinding with line-of-sight smoothing.
export function installNavigation(ctx) {
/* ============ activities, wide walkway graph, poses ============ */
/* walkway nodes keep ~0.55 clearance from furniture (body radius ~0.47):
   cookA clear of dining table, tvA/readA clear of coffee table (moved
   west), deskA clear of chair armrest, no cw-mid shortcut past sofa corner */
ctx.NODES={
  home:[-1.55,1.55],cw:[-2.35,0.3],cn:[-2.35,-1.7],deskA:[-3.85,-0.82],
  bedA:[-2.0,-1.85],cookA:[-3.35,2.3],cook:[-3.36,2.62],
  mid:[0.0,2.3],tvA:[0.95,2.05],readA:[2.8,2.0]
};
ctx.EDGES=[['home','cw'],['home','mid'],['home','cookA'],['cw','cn'],['cw','deskA'],
  ['cn','bedA'],['cn','deskA'],['cookA','cook'],['mid','tvA'],['tvA','readA']];
ctx.ADJ={};Object.keys(ctx.NODES).forEach(function(k){ctx.ADJ[k]=[];});
ctx.EDGES.forEach(function(e){
  var d=Math.hypot(ctx.NODES[e[0]][0]-ctx.NODES[e[1]][0],ctx.NODES[e[0]][1]-ctx.NODES[e[1]][1]);
  ctx.ADJ[e[0]].push([e[1],d]);ctx.ADJ[e[1]].push([e[0],d]);
});
ctx.route=function route(from,to){
  if(from===to)return [from];
  var dist={},prev={},seen={},cur;
  Object.keys(ctx.NODES).forEach(function(k){dist[k]=Infinity;});
  dist[from]=0;
  while(true){
    cur=null;var best=Infinity;
    for(var k in dist)if(!seen[k]&&dist[k]<best){best=dist[k];cur=k;}
    if(!cur||cur===to)break;
    seen[cur]=true;
    ctx.ADJ[cur].forEach(function(e){
      var nd=dist[cur]+e[1];
      if(nd<dist[e[0]]){dist[e[0]]=nd;prev[e[0]]=cur;}
    });
  }
  var path=[to];
  while(path[0]!==from){if(!prev[path[0]])return [from,to];path.unshift(prev[path[0]]);}
  return path;
};

/* Grid A* over the room: furniture AABBs/circles inflated by Mao's body
   radius, 8-direction moves without corner cutting, then line-of-sight
   string-pulling so she walks the natural straight line whenever clear. */
ctx.OBSTACLES=[
  {x1:-5.8,z1:-3.3,x2:-4.45,z2:-0.7},   /* desk */
  {x1:-4.32,z1:-2.58,x2:-3.32,z2:-1.52},/* desk chair */
  {x1:-4.52,z1:-4.12,x2:-2.58,z2:-3.52},/* bookshelf */
  {x1:-1.3,z1:-3.94,x2:0.6,z2:-0.66},   /* bed */
  {x1:0.76,z1:-3.98,x2:1.54,z2:-3.36},  /* nightstand */
  {x1:1.86,z1:-4.1,x2:5.5,z2:-3.55},    /* back cabinet */
  {x1:-5.82,z1:0.62,x2:-4.54,z2:4.08},  /* kitchen counter */
  {x1:-4.54,z1:2.27,x2:-3.84,z2:3.17},  /* cooking step stool */
  {x:-1.75,z:3.4,r:0.62},               /* dining table (shifted east) */
  {x1:-3.03,z1:3.2,x2:-2.43,z2:3.8},    /* dining chair W */
  {x1:-1.07,z1:3.2,x2:-0.47,z2:3.8},    /* dining chair E */
  {x1:-0.08,z1:0.3,x2:3.18,z2:1.6},     /* sofa */
  {x:1.65,z:3.02,r:0.42},               /* coffee table */
  {x1:0.12,z1:3.36,x2:2.98,z2:3.98},    /* TV cabinet */
  {x:-0.52,z:0.72,r:0.32},              /* side table */
  {x:-3.45,z:3.72,r:0.3},               /* basket (front-left corner) */
  {x1:3.85,z1:-0.35,x2:5.45,z2:1.4},   /* reading chair */
  {x:3.78,z:-0.28,r:0.32},              /* armchair side table */
  {x1:3.36,z1:3.32,x2:5.34,z2:3.92},    /* bench */
  {x:4.8,z:2.3,r:0.56},                 /* pouf */
  {x:5.15,z:-1.2,r:0.42},               /* floor lamp */
  {x:-3.3,z:-2.95,r:0.34}               /* book stack */
];
/* body-core radius for pathfinding. 0.52 sealed every gap around the
   sofa/coffee table/reading chair, so A* failed and the fallback route
   walked her west to the rug edge and back (a visible detour). 0.38 is
   her torso core; rugs are not obstacles and the round coffee table
   only blocks its own disc plus this clearance. Measured: tv->read
   8.31 (ratio 2.40, turn 205deg, fallback) -> 3.26 (1.02, 39deg). */
ctx.BODY_R=0.38;
ctx.pointBlocked=function pointBlocked(x,z,pad){
  var r=ctx.BODY_R+(pad||0);
  if(x<-5.42||x>5.42||z<-3.72||z>3.72)return true;
  for(var i=0;i<ctx.OBSTACLES.length;i++){
    var o=ctx.OBSTACLES[i];
    if(o.r!==undefined){
      if(Math.hypot(x-o.x,z-o.z)<o.r+r)return true;
    }else if(x>o.x1-r&&x<o.x2+r&&z>o.z1-r&&z<o.z2+r)return true;
  }
  return false;
};
ctx.clearanceAt=function clearanceAt(x,z){
  var best=9;
  for(var i=0;i<ctx.OBSTACLES.length;i++){
    var o=ctx.OBSTACLES[i],d;
    if(o.r!==undefined)d=Math.hypot(x-o.x,z-o.z)-o.r;
    else{
      var dx=Math.max(o.x1-x,0,x-o.x2),dz=Math.max(o.z1-z,0,z-o.z2);
      d=(dx||dz)?Math.hypot(dx,dz):-Math.min(x-o.x1,o.x2-x,z-o.z1,o.z2-z);
    }
    if(d<best)best=d;
  }
  return best-ctx.BODY_R;
};
ctx.losClear=function losClear(a,b){
  var d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(2,Math.ceil(d/0.09));
  for(var i=1;i<n;i++){
    var t=i/n;
    if(ctx.pointBlocked(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,0.035))return false;
  }
  return true;
};
ctx.GRID={cell:0.15,x0:-5.4,z0:-3.72,nx:73,nz:50,blocked:null};
(function(){
  ctx.GRID.blocked=new Uint8Array(ctx.GRID.nx*ctx.GRID.nz);
  for(var iz=0;iz<ctx.GRID.nz;iz++)for(var ix=0;ix<ctx.GRID.nx;ix++)
    ctx.GRID.blocked[iz*ctx.GRID.nx+ix]=ctx.pointBlocked(
      ctx.GRID.x0+(ix+0.5)*ctx.GRID.cell,ctx.GRID.z0+(iz+0.5)*ctx.GRID.cell,0.02)?1:0;
})();
ctx.findPath=function findPath(from,to){
  if(ctx.losClear(from,to))return [from,to];
  var cell=ctx.GRID.cell,x0=ctx.GRID.x0,z0=ctx.GRID.z0,nx=ctx.GRID.nx,nz=ctx.GRID.nz;
  function idx(ix,iz){return iz*nx+ix;}
  function center(ix,iz){return [x0+(ix+0.5)*cell,z0+(iz+0.5)*cell];}
  function cellFree(ix,iz){
    return ix>=0&&iz>=0&&ix<nx&&iz<nz&&!ctx.GRID.blocked[iz*nx+ix];
  }
  function nearest(p){
    var sx=Math.max(0,Math.min(nx-1,Math.floor((p[0]-x0)/cell)));
    var sz=Math.max(0,Math.min(nz-1,Math.floor((p[1]-z0)/cell)));
    if(cellFree(sx,sz))return [sx,sz];
    var seen={},queue=[[sx,sz]];seen[sz*nx+sx]=1;
    while(queue.length){
      var cur=queue.shift();
      var dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
      for(var di=0;di<8;di++){
        var ix=cur[0]+dirs[di][0],iz=cur[1]+dirs[di][1];
        if(ix<0||iz<0||ix>=nx||iz>=nz||seen[iz*nx+ix])continue;
        if(cellFree(ix,iz))return [ix,iz];
        seen[iz*nx+ix]=1;queue.push([ix,iz]);
      }
    }
    return null;
  }
  var s=nearest(from),g=nearest(to);
  if(!s||!g)return [from,[-1.55,1.55],[0.0,2.35],to];
  var open=[s],came={},gs={},fs={},closed={};
  gs[idx(s[0],s[1])]=0;
  function heur(ix,iz){return Math.hypot(ix-g[0],iz-g[1])*cell;}
  fs[idx(s[0],s[1])]=heur(s[0],s[1]);
  var dirs=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
  var found=false,guard=0;
  while(open.length&&guard++<6000){
    var bi=0;
    for(var i=1;i<open.length;i++)
      if((fs[idx(open[i][0],open[i][1])]||1e9)<(fs[idx(open[bi][0],open[bi][1])]||1e9))bi=i;
    var cur=open.splice(bi,1)[0],ci=idx(cur[0],cur[1]);
    if(cur[0]===g[0]&&cur[1]===g[1]){found=true;break;}
    if(closed[ci])continue;closed[ci]=true;
    for(var di=0;di<dirs.length;di++){
      var ix=cur[0]+dirs[di][0],iz=cur[1]+dirs[di][1];
      if(ix<0||iz<0||ix>=nx||iz>=nz)continue;
      if(!cellFree(ix,iz))continue;
      if(dirs[di][2]>1){ /* no corner cutting */
        if(!cellFree(cur[0]+dirs[di][0],cur[1])||
           !cellFree(cur[0],cur[1]+dirs[di][1]))continue;
      }
      var ni=idx(ix,iz),ng=(gs[ci]||0)+dirs[di][2]*cell;
      if(ng<(gs[ni]===undefined?1e9:gs[ni])){
        gs[ni]=ng;fs[ni]=ng+heur(ix,iz);came[ni]=cur;open.push([ix,iz]);
      }
    }
  }
  if(!found)return [from,[-1.55,1.55],[0.0,2.35],to];
  var cells=[g],k=idx(g[0],g[1]);
  while(came[k]){cells.unshift(came[k]);k=idx(came[k][0],came[k][1]);}
  var pts=[from];
  cells.forEach(function(c){pts.push(center(c[0],c[1]));});
  pts.push(to);
  /* string pulling: keep only waypoints that bend the line */
  var smooth=[pts[0]],anchor=0;
  for(var j=2;j<pts.length;j++){
    if(!ctx.losClear(pts[anchor],pts[j])){smooth.push(pts[j-1]);anchor=j-1;}
  }
  smooth.push(pts[pts.length-1]);
  return smooth.filter(function(pt,i){
    return i===0||i===smooth.length-1||
      Math.hypot(pt[0]-smooth[i-1][0],pt[1]-smooth[i-1][1])>0.06;});
};

}

