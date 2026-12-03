import * as THREE from 'three';
export const mat = (color, roughness = 0.6, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
const M = { bun: mat('#d97706', .5), meat: mat('#5c2c16', .8), cheese: mat('#facc15', .4), lettuce: mat('#22c55e'), bill: mat('#16a34a', .5), band: mat('#f8fafc', .4) };
const mesh = (geo, m, y, shadow = false) => { const o = new THREE.Mesh(geo, m); o.position.y = y; o.castShadow = shadow; return o; };

export function createBurgerMesh() {
  const g = new THREE.Group();
  const top = mesh(new THREE.SphereGeometry(.33, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.bun, .24, true);
  top.scale.y = .55;
  g.add(
    mesh(new THREE.CylinderGeometry(.32, .34, .11, 14), M.bun, .055, true),
    mesh(new THREE.CylinderGeometry(.31, .31, .08, 14), M.meat, .14, true),
    mesh(new THREE.BoxGeometry(.56, .03, .56), M.cheese, .19),
    mesh(new THREE.CylinderGeometry(.33, .33, .05, 14), M.lettuce, .225),
    top
  );
  return g;
}

export function createCashStackMesh() {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) g.add(mesh(new THREE.BoxGeometry(.46, .06, .26), M.bill, .03 + i * .065, true));
  g.add(mesh(new THREE.BoxGeometry(.08, .21, .27), M.band, .1));
  return g;
}
