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
/* the floors she can walk on: the ground floor and, in some homes, a loft or a
   raised part, joined by stairs. A place is [x,z] or [x,z,height of its floor]. */
var deck=ctx.plan&&ctx.plan.deck;
ctx.rebuildNavigation=function rebuildNavigation(){ /* call this after moving furniture while the page is running */
  var stairs=deck?[{x1:deck.stairs.rect[0],z1:deck.stairs.rect[1],x2:deck.stairs.rect[2],z2:deck.stairs.rect[3]}]:[];
  ctx.floors=[floorNav(ctx,buildCollision(ctx,ctx.EXTRA_OBSTACLES.concat(stairs)),0)];
  if(deck)ctx.floors.push(floorNav(ctx,buildCollision(ctx,[],deck),deck.y));
  ctx.collision=ctx.floors[0].collision;
};
ctx.rebuildNavigation();
ctx.floorAt=function floorAt(y){return ctx.floors[deck&&(y||0)>deck.y/2?1:0];};
ctx.pointBlocked=function pointBlocked(x,z,y){return ctx.floorAt(y).blocked(x,z);};
/* free space around her torso; negative means it touches furniture */
ctx.clearanceAt=function clearanceAt(x,z,y){
  if(deck){ /* nothing to bump into on the stairs and their first and last step */
    var s=deck.stairs.rect;
    if((y>0.02&&y<deck.y-0.02)||(x>s[0]-0.6&&x<s[2]+0.6&&z>s[1]-0.6&&z<s[3]+0.6))return 1;
  }
  return ctx.floorAt(y).collision.distanceAt(x,z)-ctx.BODY_R;
};
/* the point itself when she fits there, otherwise the closest spot she fits */
ctx.nearestFree=function nearestFree(p){
  var f=ctx.floorAt(p[2]),q=f.nearestFree(p);
  return q&&[q[0],q[1],f.y];
};
/* The stairs as a slope that touches the front edge of every step. */
function climb(up){
  var s=deck.stairs,t=Math.hypot(s.top[0]-s.foot[0],s.top[1]-s.foot[1])/s.steps;
  var pts=evenSteps([[s.foot[0]-s.dir[0]*t,s.foot[1]-s.dir[1]*t],[s.top[0]-s.dir[0]*t,s.top[1]-s.dir[1]*t]]);
  pts=pts.map(function(p,i){return [p[0],p[1],deck.y*i/(pts.length-1)];});
  return up?pts:pts.reverse();
}
/* Route from one place to another, as a list of [x,z,height]. If a point is
   inside furniture she starts or stops at the closest spot where she fits.
   If every way is too narrow she takes the widest one and ctx.routeTight is
   true; with no way at all, ctx.routeBlocked is true. */
ctx.routeBlocked=false;ctx.routeTight=false;
ctx.findPath=function findPath(from,to){
  ctx.routeBlocked=ctx.routeTight=false;
  function on(f,a,b){
    var r=f.findPath(a,b);
    if(r.blocked)ctx.routeBlocked=true;
    if(r.tight)ctx.routeTight=true;
    return r.pts.map(function(p){return [p[0],p[1],f.y];});
  }
  var a=ctx.floorAt(from[2]),b=ctx.floorAt(to[2]),y=from[2]||0;
  if(deck&&y>0.02&&y<deck.y-0.02){
    /* she changed her mind on the stairs: finish them in the right direction */
    var up=b.y>0,rest=climb(up).filter(function(p){return up?p[2]>y+0.03:p[2]<y-0.03;});
    var land=up?deck.stairs.b:deck.stairs.a;
    return [[from[0],from[1],y]].concat(rest,on(b,land,to));
  }
  if(a===b)return on(a,from,to);
  return on(a,from,b.y>0?deck.stairs.a:deck.stairs.b).concat(climb(b.y>0),on(b,b.y>0?deck.stairs.b:deck.stairs.a,to));
};
}

/* Walking on one floor. */
function floorNav(ctx,col,y){
var out={y:y,collision:col};
/* smallest distance to furniture along a straight line */
function tightest(a,b){
  var d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(d/0.05)),m=Infinity;
  for(var i=0;i<=n;i++)
    m=Math.min(m,col.distanceAt(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n));
  return m;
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
    var t=(i+0.5)/n,c=col.distanceAt(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t);
    if(c<limit)return Infinity;
    s+=squeeze(c);
  }
  return s/n*d;
}

var CELL=0.1,X0=col.x0,Z0=col.z0;
var NX=Math.floor(col.nx*col.cell/CELL),NZ=Math.floor(col.nz*col.cell/CELL),free,cost,room;
function center(i){return [X0+(i%NX+0.5)*CELL,Z0+(Math.floor(i/NX)+0.5)*CELL];}
function buildGrid(){
  free=new Uint8Array(NX*NZ);cost=new Float32Array(NX*NZ);room=new Float32Array(NX*NZ);
  for(var i=0;i<NX*NZ;i++){
    var c=center(i),d=col.distanceAt(c[0],c[1]);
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
out.blocked=function(x,z){return col.distanceAt(x,z)<ctx.BODY_R;};
out.nearestFree=function(p){
  if(!out.blocked(p[0],p[1]))return [p[0],p[1]];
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
        if(col.distanceAt(curve[k][0],curve[k][1])<Math.max(keep,limit))ok=false;
      }
      if(ok){arc=curve;break;}
    }
    out=out.concat(arc);
  }
  out.push(pts[pts.length-1]);
  return out.filter(function(p,i){
    return !i||Math.hypot(p[0]-out[i-1][0],p[1]-out[i-1][1])>0.02;});
}
out.findPath=function(from,to){
  var a=out.nearestFree(from)||from,b=out.nearestFree(to)||to,pts,tight=false;
  if(tightest(a,b)>=ctx.COMFORT_R)pts=[a,b];
  else{
    var s=nearestCell(a),g=nearestCell(b),cells=null;
    for(limit=ctx.BODY_R;s>=0&&g>=0&&!cells&&limit>0.04;limit-=0.05){
      cells=search(s,g);
      if(cells){
        tight=limit<ctx.BODY_R;
        pts=roundCorners(pullStraight([a].concat(cells,[b])));
      }
    }
    limit=ctx.BODY_R;
    if(!cells)return {pts:[from,to],blocked:true};
  }
  if(Math.hypot(a[0]-from[0],a[1]-from[1])>0.02)pts.unshift([from[0],from[1]]);
  return {pts:pts.length>1?evenSteps(pts):[from,b],tight:tight};
};
/* open spots spread over the floor, for strolling */
out.openSpots=function(count,need){
  var spots=[];
  while(spots.length<count){
    var best=-1,bv=0;
    for(var i=0;i<NX*NZ;i++)if(room[i]>=need){
      var c=center(i),m=3;
      spots.forEach(function(p){m=Math.min(m,Math.hypot(p[0]-c[0],p[1]-c[1]));});
      var v=Math.min(m,2.2)+Math.min(room[i],1)*0.8;
      if(m>1.1&&v>bv){bv=v;best=i;}
    }
    if(best<0)break;
    spots.push(center(best).concat(y));
  }
  return spots;
};
return out;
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
/* and then along with their zone, when the home has its own floor plan */
Object.keys(ctx.ZONE_OF).forEach(function(name){
  var z=ctx.ZONE_OF[name];
  ctx.ACT[name].pos=ctx.spot(z,ctx.ACT[name].pos);
  ctx.ACT[name].heading=ctx.normAng(ctx.ACT[name].heading+ctx.turnOf(z));
  ctx.ENTRY[name]=ctx.spot(z,ctx.ENTRY[name]);
});
if(ctx.plan)ctx.ENTRY.home=ctx.plan.home.concat(0);
ctx.navWarnings=[];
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
if(ctx.plan)ctx.WANDER=ctx.floors.reduce(function(all,f,i){return all.concat(f.openSpots(i?2:7,0.6));},[]);
ctx.WANDER=ctx.WANDER.filter(function(p){
  if(ctx.floorAt(p[2]).collision.distanceAt(p[0],p[1])<0.5)return false;
  ctx.findPath(ctx.ENTRY.home,p);
  return !ctx.routeBlocked&&!ctx.routeTight;
});
/* "home" has no furniture, so she stands exactly where she can fit */
ctx.ACT.home.pos=ctx.ENTRY.home.slice();
ctx.navWarnings.forEach(function(w){console.warn('[room] '+w);});
}
