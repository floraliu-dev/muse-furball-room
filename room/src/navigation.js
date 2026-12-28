// navigation.js -- part of Muse Furball Room (English template).
// Each install* function receives the shared context object (ctx)
// created in main.js; cross-module state lives on ctx so the modules
// can be read and edited independently.

// Finds walking routes that keep the doll out of the furniture.
//
// 1. collision.js measures the furniture, so moving, adding or removing
//    something in room.js needs no change here.
// 2. A* searches a 10 cm grid. Squeezing past furniture costs extra, so she
//    goes through the middle of a gap and takes the roomier way round when
//    it is not much longer.
// 3. The route is pulled straight, then its corners are rounded, and every
//    step is checked against the furniture again.
import { buildCollision } from './collision.js';

export function installNavigation(ctx) {
/* invisible keep-out areas, if you ever need one: {x1,z1,x2,z2} or {x,z,r} */
ctx.EXTRA_OBSTACLES=[];
/* BODY_R: her torso, never enters furniture. COMFORT_R: torso plus arms and
   fur; kept clear wherever the room is wide enough. Change both when you
   swap in a doll of another size. */
ctx.BODY_R=0.38;ctx.COMFORT_R=0.74;
ctx.collision=buildCollision(ctx,ctx.EXTRA_OBSTACLES);
/* call this after moving furniture while the page is running */
ctx.rebuildNavigation=function rebuildNavigation(){
  ctx.collision=buildCollision(ctx,ctx.EXTRA_OBSTACLES);
  buildGrid();
};
ctx.pointBlocked=function pointBlocked(x,z,pad){
  return ctx.collision.distanceAt(x,z)<ctx.BODY_R+(pad||0);
};
/* free space around her torso; negative means it touches furniture */
ctx.clearanceAt=function clearanceAt(x,z){
  return ctx.collision.distanceAt(x,z)-ctx.BODY_R;
};
/* smallest distance to furniture along a straight line */
function tightest(a,b){
  var d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(d/0.05)),m=Infinity;
  for(var i=0;i<=n;i++)
    m=Math.min(m,ctx.collision.distanceAt(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n));
  return m;
}
function length(pts){
  var l=0;
  for(var i=1;i<pts.length;i++)l+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
  return l;
}
/* the narrowest gap allowed right now, see findPath */
var limit=ctx.BODY_R;
/* cost of walking one unit here: 1 in the open, more when squeezed */
function squeeze(d){
  var k=Math.max(0,(ctx.COMFORT_R-d)/(ctx.COMFORT_R-ctx.BODY_R));
  return 1+2.5*k*k;
}
function lineCost(a,b){
  var d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(d/0.05)),s=0;
  for(var i=0;i<n;i++){
    var t=(i+0.5)/n,c=ctx.collision.distanceAt(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t);
    if(c<limit)return Infinity;
    s+=squeeze(c);
  }
  return s/n*d;
}

var CELL=0.1,X0=-ctx.RW/2,Z0=-ctx.RD/2;
var NX=Math.round(ctx.RW/CELL),NZ=Math.round(ctx.RD/CELL),free,cost,room;
function center(i){return [X0+(i%NX+0.5)*CELL,Z0+(Math.floor(i/NX)+0.5)*CELL];}
function buildGrid(){
  free=new Uint8Array(NX*NZ);cost=new Float32Array(NX*NZ);room=new Float32Array(NX*NZ);
  for(var i=0;i<NX*NZ;i++){
    var c=center(i),d=ctx.collision.distanceAt(c[0],c[1]);
    room[i]=d;free[i]=d>=ctx.BODY_R+0.01?1:0;cost[i]=squeeze(d);
  }
}
buildGrid();
/* closest open cell to a point */
function nearestCell(p){
  var best=-1,bd=Infinity;
  for(var i=0;i<NX*NZ;i++)if(free[i]){
    var c=center(i),d=Math.hypot(c[0]-p[0],c[1]-p[1]);
    if(d<bd){bd=d;best=i;}
  }
  return best;
}
/* the point itself when she fits there, otherwise the closest spot she fits */
ctx.nearestFree=function nearestFree(p){
  if(!ctx.pointBlocked(p[0],p[1]))return [p[0],p[1]];
  var i=nearestCell(p);
  return i<0?null:center(i);
};
var DIRS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
function open(i){return room[i]>=limit+0.01;}
function search(s,g){
  var gs=new Float32Array(NX*NZ).fill(Infinity),from=new Int32Array(NX*NZ).fill(-1);
  var done=new Uint8Array(NX*NZ),heap=[],goal=center(g);
  function push(i,f){ /* binary heap of [cell, estimated total] */
    var k=heap.push([i,f])-1;
    while(k>0){
      var u=(k-1)>>1;if(heap[u][1]<=heap[k][1])break;
      var t=heap[u];heap[u]=heap[k];heap[k]=t;k=u;
    }
  }
  function pop(){
    var r=heap[0],e=heap.pop(),k=0;
    if(heap.length){
      heap[0]=e;
      for(;;){
        var l=2*k+1,m=k;
        if(l<heap.length&&heap[l][1]<heap[m][1])m=l;
        if(l+1<heap.length&&heap[l+1][1]<heap[m][1])m=l+1;
        if(m===k)break;
        var t=heap[m];heap[m]=heap[k];heap[k]=t;k=m;
      }
    }
    return r[0];
  }
  gs[s]=0;push(s,0);
  while(heap.length){
    var cur=pop();
    if(cur===g){
      var out=[];
      for(var c=g;c>=0;c=from[c])out.unshift(center(c));
      return out;
    }
    if(done[cur])continue;done[cur]=1;
    var cx=cur%NX,cz=Math.floor(cur/NX);
    for(var k=0;k<8;k++){
      var dx=DIRS[k][0],dz=DIRS[k][1],ix=cx+dx,iz=cz+dz;
      if(ix<0||iz<0||ix>=NX||iz>=NZ)continue;
      var ni=iz*NX+ix;
      if(!open(ni)||done[ni])continue;
      if(dx&&dz&&(!open(cz*NX+ix)||!open(iz*NX+cx)))continue; /* no corner cutting */
      var ng=gs[cur]+(dx&&dz?Math.SQRT2:1)*CELL*(cost[cur]+cost[ni])/2;
      if(ng<gs[ni]){
        gs[ni]=ng;from[ni]=cur;
        var p=center(ni);push(ni,ng+Math.hypot(p[0]-goal[0],p[1]-goal[1]));
      }
    }
  }
  return null;
}
/* cheapest chain of straight lines through the grid route */
function pullStraight(pts){
  var n=pts.length,best=new Array(n).fill(Infinity),prev=new Array(n).fill(0);
  best[0]=0;
  for(var j=1;j<n;j++)for(var i=j-1;i>=0;i--){
    if(best[i]===Infinity)continue;
    /* always allow the grid step itself, so the chain cannot break */
    var c=lineCost(pts[i],pts[j]);
    if(c===Infinity&&i===j-1)c=50*Math.hypot(pts[j][0]-pts[i][0],pts[j][1]-pts[i][1]);
    c+=best[i]+0.02; /* tiny price per corner keeps the route calm */
    if(c<best[j]){best[j]=c;prev[j]=i;}
  }
  var out=[];
  for(var k=n-1;k>0;k=prev[k])out.unshift(pts[k]);
  out.unshift(pts[0]);
  return out;
}
/* round one corner as wide as the furniture allows */
function roundCorners(pts){
  if(pts.length<3)return pts;
  var out=[pts[0]];
  for(var i=1;i<pts.length-1;i++){
    var a=pts[i-1],b=pts[i],c=pts[i+1];
    var la=Math.hypot(a[0]-b[0],a[1]-b[1]),lc=Math.hypot(c[0]-b[0],c[1]-b[1]);
    var keep=Math.min(tightest(a,b),tightest(b,c),ctx.COMFORT_R)-0.03;
    var arc=[b];
    for(var r=Math.min(0.7,la*0.48,lc*0.48);r>0.05;r*=0.7){
      var p=[b[0]+(a[0]-b[0])*r/la,b[1]+(a[1]-b[1])*r/la];
      var q=[b[0]+(c[0]-b[0])*r/lc,b[1]+(c[1]-b[1])*r/lc],curve=[],ok=true;
      for(var k=0;k<=6;k++){
        var t=k/6,u=1-t;
        curve.push([u*u*p[0]+2*u*t*b[0]+t*t*q[0],u*u*p[1]+2*u*t*b[1]+t*t*q[1]]);
        if(ctx.collision.distanceAt(curve[k][0],curve[k][1])<Math.max(keep,limit))ok=false;
      }
      if(ok){arc=curve;break;}
    }
    out=out.concat(arc);
  }
  out.push(pts[pts.length-1]);
  return out.filter(function(p,i){
    return !i||Math.hypot(p[0]-out[i-1][0],p[1]-out[i-1][1])>0.02;});
}
/* Even spacing. The walk follows a smooth curve through these points, and a
   long gap next to short ones would make that curve swing into furniture. */
function evenSteps(pts){
  if(pts.length<3)return pts;
  var out=[pts[0]];
  for(var i=1;i<pts.length;i++){
    var a=pts[i-1],b=pts[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/0.15);
    for(var k=1;k<=n;k++)out.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);
  }
  return out;
}
/* Route from one floor point to another, as a list of [x,z]. If a point is
   inside furniture she starts or stops at the closest spot where she fits.
   If every way is too narrow she takes the widest one and ctx.routeTight is
   true; with no way at all, ctx.routeBlocked is true. */
ctx.routeBlocked=false;ctx.routeTight=false;
ctx.findPath=function findPath(from,to){
  ctx.routeBlocked=ctx.routeTight=false;
  var a=ctx.nearestFree(from)||from,b=ctx.nearestFree(to)||to,pts;
  if(tightest(a,b)>=ctx.COMFORT_R)pts=[a,b];
  else{
    var s=nearestCell(a),g=nearestCell(b),cells=null;
    for(limit=ctx.BODY_R;s>=0&&g>=0&&!cells&&limit>0.04;limit-=0.05){
      cells=search(s,g);
      if(cells){
        ctx.routeTight=limit<ctx.BODY_R;
        pts=roundCorners(pullStraight([a].concat(cells,[b])));
      }
    }
    limit=ctx.BODY_R;
    if(!cells){ctx.routeBlocked=true;return [from,to];}
  }
  if(Math.hypot(a[0]-from[0],a[1]-from[1])>0.02)pts.unshift([from[0],from[1]]);
  return pts.length>1?evenSteps(pts):[from,b];
};
ctx.pathLength=length;
}

// Runs after the activities are defined. Moves each activity along with its
// furniture and makes sure every place she walks to is open floor.
export function installSafeSpots(ctx) {
/* where each seat stood when ACT and ENTRY were measured. Move or turn the
   seat in room.js and the matching activity follows by itself. */
[['tv',ctx.sofaGroup,1.55,0.95,0],['read',ctx.readChair,4.62,0.52,-0.28],
 ['work',ctx.chairGroup,-3.85,-2.05,0]].forEach(function(s){
  var name=s[0],seat=s[1];
  if(!seat||!ctx.ACT[name])return;
  var turn=seat.rotation.y-s[4],co=Math.cos(turn),si=Math.sin(turn);
  function follow(p){
    var x=p[0]-s[2],z=p[1]-s[3];
    return [seat.position.x+x*co+z*si,seat.position.z-x*si+z*co];
  }
  if(!turn&&seat.position.x===s[2]&&seat.position.z===s[3])return;
  ctx.ACT[name].pos=follow(ctx.ACT[name].pos);
  ctx.ACT[name].heading+=turn;
  ctx.ENTRY[name]=follow(ctx.ENTRY[name]);
});
ctx.navWarnings=[];
[['bed',ctx.bedGroup],['kitchen',ctx.kitchenGroup]].forEach(function(g){
  if(g[1].position.lengthSq()>0||g[1].rotation.y)
    ctx.navWarnings.push('The '+g[0]+' was moved, but its blanket, steam, camera and activity spot do not follow.');
});
Object.keys(ctx.ENTRY).forEach(function(name){
  var p=ctx.ENTRY[name],q=ctx.nearestFree(p);
  if(!q){ctx.navWarnings.push('No open floor left for '+name+'.');return;}
  var d=Math.hypot(p[0]-q[0],p[1]-q[1]);
  if(d>0.6)ctx.navWarnings.push('Furniture blocks the way to '+name+'; she now stops '+d.toFixed(1)+' away.');
  ctx.ENTRY[name]=q;
});
Object.keys(ctx.ENTRY).forEach(function(name){
  ctx.findPath(ctx.ENTRY.home,ctx.ENTRY[name]);
  if(ctx.routeBlocked)ctx.navWarnings.push('There is no way to walk to '+name+'.');
  else if(ctx.routeTight)ctx.navWarnings.push('The way to '+name+' is narrower than she is. Leave a gap of at least '+(ctx.BODY_R*2).toFixed(1)+'.');
});
/* stroll only to spots with room to turn around, and that she can reach */
ctx.WANDER=ctx.WANDER.filter(function(p){
  if(ctx.collision.distanceAt(p[0],p[1])<0.5)return false;
  ctx.findPath(ctx.ENTRY.home,p);
  return !ctx.routeBlocked&&!ctx.routeTight;
});
/* "home" has no furniture, so she stands exactly where she can fit */
ctx.ACT.home.pos=ctx.ENTRY.home.slice();
ctx.navWarnings.forEach(function(w){console.warn('[room] '+w);});
}
