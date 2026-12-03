import * as THREE from 'three';
import { scene } from './scene.js';
import { state } from './state.js';
import { mat, createBurgerMesh, createCashStackMesh } from './models.js';

export const group = new THREE.Group();
group.position.set(2, 0, 2);
scene.add(group);

const skinMat = mat(state.appearance.skin), hairMat = mat(state.appearance.hair, .7);
const shirtMat = mat(state.appearance.shirt), pantsMat = mat(state.appearance.pants, .7);
const hatMat = mat('#ffffff', .4), apronMat = mat('#f97316');
const box = (w, h, d, m, x, y, z = 0) => {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  o.position.set(x, y, z); o.castShadow = true; group.add(o); return o;
};
box(.68, .85, .42, shirtMat, 0, .92);
const apron = box(.71, .58, .45, apronMat, 0, .78);
box(.56, .56, .56, skinMat, 0, 1.66);
box(.59, .22, .59, hairMat, 0, 1.9);
const legL = box(.24, .5, .28, pantsMat, -.17, .25), legR = box(.24, .5, .28, pantsMat, .17, .25);
const armL = box(.2, .65, .22, skinMat, -.46, .98), armR = box(.2, .65, .22, skinMat, .46, .98);

const hat = new THREE.Group();
const rim = new THREE.Mesh(new THREE.CylinderGeometry(.32, .34, .12, 14), hatMat); rim.position.y = 2.02;
const puff = new THREE.Mesh(new THREE.SphereGeometry(.34, 14, 10), hatMat); puff.scale.y = .7; puff.position.y = 2.22;
hat.add(rim, puff); group.add(hat);

// Burgerler ve para sırtta ayrı iki yığın (karışmasın diye)
const burgerAnchor = new THREE.Group(); burgerAnchor.position.set(0, 1.05, -.4);
const cashAnchor = new THREE.Group(); cashAnchor.position.set(0, 1.05, -.95);
group.add(burgerAnchor, cashAnchor);
const burgers = [], cash = [];

function layout() {
  burgers.forEach((b, i) => b.position.set(0, i * .24, 0));
  cash.forEach((c, i) => c.position.set(0, i * .18, 0));
  state.burgers = burgers.length; state.cash = cash.length;
}
export function addBurger() {
  if (burgers.length >= state.burgerCap) return false;
  const b = createBurgerMesh(); burgerAnchor.add(b); burgers.push(b); layout(); return true;
}
export function removeBurger() {
  const b = burgers.pop(); if (!b) return false;
  burgerAnchor.remove(b); layout(); return true;
}
export function addCash() {
  if (cash.length >= state.cashCap) return false;
  const c = createCashStackMesh(); cashAnchor.add(c); cash.push(c); layout(); return true;
}
export function removeCash() {
  const c = cash.pop(); if (!c) return false;
  cashAnchor.remove(c); layout(); return true;
}

export function applyAppearance() {
  const a = state.appearance;
  skinMat.color.set(a.skin); hairMat.color.set(a.hair); shirtMat.color.set(a.shirt); pantsMat.color.set(a.pants);
  hat.visible = a.hat; apron.visible = a.apron;
}

let walk = 0;
// wx, wz: dünya yönünde hareket (uzunluk <= 1)
export function update(dt, wx, wz) {
  const len = Math.hypot(wx, wz);
  if (len > .05) {
    group.position.x = THREE.MathUtils.clamp(group.position.x + wx * state.moveSpeed * dt, -10, 10);
    group.position.z = THREE.MathUtils.clamp(group.position.z + wz * state.moveSpeed * dt, -8, 8);
    let d = Math.atan2(wx, wz) - group.rotation.y;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    group.rotation.y += d * Math.min(1, dt * 14);
    walk += dt * 12;
  } else walk = 0;
  const s = len > .05 ? Math.sin(walk) * .6 : 0;
  legL.rotation.x = s; legR.rotation.x = -s; armL.rotation.x = -s; armR.rotation.x = s;
  burgerAnchor.rotation.z = len > .05 ? Math.sin(walk * .5) * .04 : 0;
}
