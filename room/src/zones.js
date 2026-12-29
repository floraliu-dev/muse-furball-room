// zones.js -- part of Muse Furball Room.
// The furniture is grouped into zones: bed, living (sofa and TV), desk,
// kitchen, read, dining, shelf, cab, lamp, window. A zone is built where it
// stands in the original room and can then be moved, turned and lifted onto
// another floor as one piece. Everything that belongs to it (where she sits,
// steam, blanket, light, close-up camera) is written in the zone's own
// coordinates and goes along through ctx.at(), ctx.spot() and ctx.turnOf().

export function installZones(ctx) {
  ctx.zones = {};
  ctx.zone = (name) => {
    if (!ctx.zones[name]) {
      ctx.zones[name] = new ctx.THREE.Group();
      ctx.zones[name].userData.zone = name;
      ctx.room.add(ctx.zones[name]);
    }
    return ctx.zones[name];
  };
  // moves a zone: a point p of the original room ends up at turn(p) + (x, y, z)
  ctx.placeZone = (name, { x = 0, y = 0, z = 0, turn = 0 }) => {
    const g = ctx.zone(name);
    g.position.set(x, y, z); g.rotation.y = turn;
    g.updateMatrixWorld(true);
  };
  // where a point of the original room is now
  ctx.at = (name, x, y, z) => {
    const g = ctx.zone(name);
    g.updateMatrixWorld();
    return new ctx.THREE.Vector3(x, y, z).applyMatrix4(g.matrixWorld);
  };
  // the same for a floor spot [x, z]; the third number is the floor's height
  ctx.spot = (name, p) => { const v = ctx.at(name, p[0], 0, p[1]); return [v.x, v.z, v.y]; };
  ctx.turnOf = (name) => ctx.zone(name).rotation.y;
}
